"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ShoppingBag, LogOut, ChevronDown, Settings2, Star,
  Package, Heart, User, Shield, Loader2, CheckCircle2, MapPin
} from "lucide-react";
import { computeTier, TIER_NAMES } from "@/lib/member-profile";
import { PAID_STATUSES, statusText } from "@/lib/shop-admin";
import { logoutMember, toggleWishlist, updateMemberProfile } from "@/app/actions/member-actions";
import { useCart } from "@/components/cart-provider";
import { VoucherTicket } from "@/components/voucher-ticket";
import { takenOff, type NewVoucher } from "@/lib/vouchers";

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isPublicProfile: boolean;
  operativeName: string;
  createdAt: string;
}

interface OrderItemData {
  id: string;
  artifactId: string;
  artifactName: string;
  price: number;
  quantity: number;
}

interface OrderData {
  id: string;
  orderNumber: string;
  total: number;
  subtotal: number;
  shipping: number;
  status: string;
  /** Collected from the shop, not posted */
  pickup: boolean;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItemData[];
}

interface ArtifactData {
  id: string;
  deploymentId: string;
  name: string;
  category: string;
  price: string;
  /** The usual price while a special one is on, or "" */
  was: string;
  status: string;
  imageUrls: string;
  series: string;
}

interface WishlistItemData {
  id: string;
  artifactId: string;
  createdAt: string;
  artifact: ArtifactData;
}

interface Props {
  /** The shop keeps them off the public page */
  hidden: boolean;
  /** The ones that can still be used */
  vouchers: (NewVoucher & { id: string; /** An order with it is waiting for its payment */ paying: boolean })[];
  /** What reaching each level gives, if anything */
  gifts: Record<string, string>;
  user: UserData;
  orders: OrderData[];
  wishlist: WishlistItemData[];
  firstTab: Tab;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_NAMES: Record<string, string> = {
  AVAILABLE: "In stock", LIMITED: "In stock", "PRE-ORDER": "Pre-order", "SOLD OUT": "Sold",
};

function getFirstImage(imageUrls: string): string {
  const first = imageUrls.split("\n").map(u => u.trim()).find(Boolean);
  return first || "/logo.png";
}

function fmt(amount: number): string {
  return `RM ${amount.toFixed(2)}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

type Tab = "profile" | "orders" | "watchlist";

export function MemberDashboard({ hidden, vouchers, gifts, user, orders, wishlist: initialWishlist, firstTab }: Props) {
  const router = useRouter();
  const { cart, takeHome } = useCart();
  const [tab, setTab] = useState<Tab>(firstTab);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [wishlist, setWishlist] = useState(initialWishlist);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileForm, setProfileForm] = useState({
    phone: user.phone ?? "",
    address: user.address ?? "",
    city: user.city ?? "",
    state: user.state ?? "",
    zip: user.zip ?? "",
    country: user.country ?? "MALAYSIA",
    isPublicProfile: user.isPublicProfile ?? false,
    operativeName: user.operativeName ?? "",
  });

  const tier = computeTier(orders.filter(o => PAID_STATUSES.includes(o.status)));
  const memberId = `V6-M-${user.id.replace(/-/g, "").substring(0, 8).toUpperCase()}`;

  const nextTierData = React.useMemo(() => {
    const completed = orders.filter(o => PAID_STATUSES.includes(o.status));
    const spend = completed.reduce((s, o) => s + o.total, 0);
    const count = completed.length;
    
    if (tier === "DIRECTOR") return { label: "", progress: 100, requirement: "" };
    
    let targetSpend = 150;
    let targetCount = 3;
    let nextLabel = "OPERATIVE";
    
    if (tier === "OPERATIVE" || (count >= 3 && tier === "AGENT")) {
      targetSpend = 800;
      targetCount = 10;
      nextLabel = "DIRECTOR";
    } else if (tier === "RECRUIT") {
      targetSpend = 1;
      targetCount = 1;
      nextLabel = "AGENT";
    }

    const spendProgress = Math.min((spend / targetSpend) * 100, 100);
    const countProgress = Math.min((count / targetCount) * 100, 100);
    const totalProgress = Math.max(spendProgress, countProgress);

    return {
      label: nextLabel,
      progress: totalProgress,
      requirement: totalProgress >= 100 ? "Ready" : `RM ${targetSpend} or ${targetCount} orders`
    };
  }, [orders, tier]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutMember();
    router.push("/");
    router.refresh();
  };

  const handleRemoveWishlist = async (artifactId: string, itemId: string) => {
    setRemovingId(itemId);
    await toggleWishlist(artifactId);
    setWishlist(w => w.filter(i => i.id !== itemId));
    setRemovingId(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    await updateMemberProfile(profileForm);
    setSavingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const TABS: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "profile",   label: "Profile", icon: <User size={13} /> },
    { id: "orders",    label: "Orders", icon: <Package size={13} />, count: orders.length },
    { id: "watchlist", label: "Watching", icon: <Heart size={13} />, count: wishlist.length },
  ];

  return (
    <div className="space-y-6 md:space-y-10">

      {/* ── Hero clearance banner ── */}
      <div className="relative bg-foreground/[0.02] border border-foreground/10 rounded p-6 md:p-10 overflow-hidden">

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-6 justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-v6-accent/10 border border-v6-accent/20">
               <span className="text-sm font-bold v6-accent-text">Your vault</span>
            </div>
            <h1 className="text-6xl md:text-8xl leading-[.92]">{user.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <span className={`text-sm font-bold px-4 py-1.5 rounded border border-foreground/30`}>
                <Shield size={10} className="inline mr-2" />{TIER_NAMES[tier]}
              </span>
              <span className="text-sm text-foreground/85 px-3 py-1.5 border border-foreground/10 rounded bg-background/50">
                Member {memberId}
              </span>
            </div>

            {/* Clearance Progress Bar */}
            <div className="mt-8 space-y-3 max-w-md">
               <div className="flex justify-between items-end">
                  <div className="space-y-0.5">
                     <p className="text-sm font-bold opacity-85">Next level</p>
                     <p className="text-sm font-bold">{TIER_NAMES[nextTierData.label] ?? "You’re at the top"}</p>
                  </div>
                  <span className="text-sm text-v6-accent font-bold">{nextTierData.progress.toFixed(0)}%</span>
               </div>
               <div className="h-1.5 w-full bg-foreground/5 rounded-full overflow-hidden border border-foreground/5 relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${nextTierData.progress}%` }}
                    transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-y-0 left-0 bg-v6-accent"
                  />
               </div>
               <p className="text-sm font-bold opacity-85">{tier === "RECRUIT" ? "Place your first order to get there" : nextTierData.requirement}</p>
               {gifts[nextTierData.label] && <p className="text-sm">{TIER_NAMES[nextTierData.label]} members get {gifts[nextTierData.label]}, once.</p>}
            </div>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-6 py-3 rounded border border-foreground/10 bg-background/50 text-foreground/85 hover:text-red-400 hover:border-red-400/30 hover:bg-red-400/5 transition-all text-sm font-bold self-start sm:self-auto group"
          >
            {loggingOut ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} className="group-hover:-translate-x-1 transition-transform" />}
            Log out
          </button>
        </div>
      </div>

      {vouchers.length > 0 && (
        <section aria-labelledby="vouchers">
          <h2 id="vouchers" className="display" style={{ fontSize: 36, lineHeight: 1 }}>{vouchers.length === 1 ? "Your voucher" : "Your vouchers"}</h2>
          <p style={{ margin: "8px 0 18px" }}>Press “Use it” in your cart{vouchers.some((v) => v.amount !== null) && <>, or show {vouchers.length === 1 ? "it" : "one with money off"} at our <Link href="/visit" className="text-link">shop in Cheras</Link></>}.</p>
          <div className="tickets">
            {vouchers.map((v) => <VoucherTicket key={v.id} voucher={v}>{v.paying && <p><b>Waiting for your payment</b></p>}</VoucherTicket>)}
          </div>
        </section>
      )}

      {/* ── Tab bar ── */}
      <div className="flex gap-4 md:gap-8 border-b border-foreground/5 pb-0 overflow-x-auto scrollbar-hide">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); }}
            className={`flex items-center gap-2.5 px-2 py-4 text-sm font-bold border-b-2 transition-all -mb-px whitespace-nowrap ${
              tab === t.id
                ? "border-v6-accent text-v6-accent"
                : "border-transparent text-foreground/85 hover:text-foreground/85"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
            {t.count !== undefined && t.count > 0 && (
              <span className={`text-sm px-2 py-0.5 rounded font-bold ${tab === t.id ? "bg-v6-accent text-background" : "bg-foreground/5"}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* ─── PROFILE ─────────────────────────────────────────────────── */}
          {tab === "profile" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Identity card */}
              <div className="lg:col-span-1 bg-foreground/[0.02] border border-foreground/10 rounded p-8 space-y-8 relative overflow-hidden group">
                <div className="text-sm font-bold opacity-85 flex items-center gap-2">
                  <Star size={10} className="v6-accent-text" /><span>About you</span>
                </div>
                <div className="space-y-6">
                  {[
                    { label: "Name", value: user.name },
                    { label: "Email", value: user.email, mono: true },
                    { label: "Joined", value: new Date(user.createdAt).toLocaleDateString("en-MY", { year: "numeric", month: "long", day: "numeric" }) },
                  ].map(row => (
                    <div key={row.label} className="space-y-1">
                      <span className="text-sm text-foreground/85 block">{row.label}</span>
                      <span className={`text-base font-bold ${row.mono ? "opacity-85" : ""}`}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-6 border-t border-foreground/5 space-y-1">
                  <div className="text-sm opacity-85">Orders paid</div>
                  <div className="text-3xl font-bold">
                    {orders.filter(o => PAID_STATUSES.includes(o.status)).length}
                    <span className="text-sm opacity-85 ml-3">
                      / {fmt(orders.filter(o => PAID_STATUSES.includes(o.status)).reduce((s, o) => s + o.total, 0))} in all
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Privacy + Address */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Privacy & PDPA Compliance Section */}
                <div className="bg-foreground/[0.02] border border-foreground/10 rounded p-8 space-y-6 relative overflow-hidden group">
                  <div className="text-sm font-bold opacity-85 flex items-center gap-2">
                    <Shield size={10} className="v6-accent-text" /><span>Privacy</span>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-background/50 border border-foreground/10 rounded">
                      <div className="space-y-1">
                        <p className="text-sm font-bold">Show me on the members page</p>
                        <p className="text-sm opacity-85 leading-relaxed max-w-[300px]">Anyone who visits can see your profile and what you’ve ordered.</p>
                        {hidden && <p className="text-sm font-bold leading-relaxed max-w-[300px]">We’ve taken your profile off that page for now. Please message us if you’d like to know why.</p>}
                      </div>
                      <button 
                        type="button"
                        role="switch"
                        aria-checked={profileForm.isPublicProfile}
                        aria-label="Show me on the members page"
                        onClick={() => setProfileForm(f => ({ ...f, isPublicProfile: !f.isPublicProfile }))}
                        className={`w-12 h-6 rounded-full transition-all relative ${profileForm.isPublicProfile ? "bg-v6-accent" : "bg-foreground/10"}`}
                      >
                        <motion.div 
                          animate={{ x: profileForm.isPublicProfile ? 24 : 4 }}
                          className="absolute top-1 left-0 w-4 h-4 bg-background rounded-full" 
                        />
                      </button>
                    </div>

                    <AnimatePresence>
                      {profileForm.isPublicProfile && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2 overflow-hidden"
                        >
                          <label className="text-sm font-bold opacity-85 ml-1">Name to show</label>
                          <input
                            type="text"
                            value={profileForm.operativeName}
                            onChange={e => setProfileForm(f => ({ ...f, operativeName: e.target.value }))}
                            placeholder="e.g. Mimi"
                            className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                          />
                          <p className="text-sm opacity-85 mt-2 ml-1">This is shown instead of your real name.</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Address + contact form */}
                <div className="bg-foreground/[0.02] border border-foreground/10 rounded p-8 space-y-8 relative overflow-hidden group">
                  <div className="text-sm font-bold opacity-85 flex items-center gap-2">
                    <MapPin size={10} className="v6-accent-text" /><span>Delivery details</span>
                  </div>
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-85 ml-1">Phone</label>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                          placeholder="+60 12-345 6789"
                          className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-85 ml-1">Street address</label>
                        <input
                          type="text"
                          value={profileForm.address}
                          onChange={e => setProfileForm(f => ({ ...f, address: e.target.value }))}
                          placeholder="No. 1, Jalan Example"
                          className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-85 ml-1">City</label>
                        <input
                          type="text"
                          value={profileForm.city}
                          onChange={e => setProfileForm(f => ({ ...f, city: e.target.value }))}
                          placeholder="Kuala Lumpur"
                          className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-85 ml-1">Postcode</label>
                        <input
                          type="text"
                          value={profileForm.zip}
                          onChange={e => setProfileForm(f => ({ ...f, zip: e.target.value }))}
                          placeholder="50000"
                          className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-85 ml-1">State</label>
                        <input
                          type="text"
                          value={profileForm.state}
                          onChange={e => setProfileForm(f => ({ ...f, state: e.target.value }))}
                          placeholder="Selangor"
                          className="w-full bg-background/50 border border-foreground/50 rounded px-5 py-4 text-base font-bold focus:outline-none focus:border-v6-accent transition-all placeholder:opacity-60"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="w-full h-14 bg-foreground text-background hover:bg-v6-accent hover:text-background rounded font-bold text-sm transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {savingProfile ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : profileSaved ? (
                        <><CheckCircle2 size={16} /><span>Saved</span></>
                      ) : (
                        <><Settings2 size={16} /><span>Save my details</span></>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ─── ORDERS ──────────────────────────────────────────────────── */}
          {tab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-32 bg-foreground/[0.01] border border-dashed border-foreground/10 rounded space-y-4">
                  <Package size={40} className="mx-auto opacity-85" />
                  <p className="text-sm opacity-85">No orders yet. Orders you place while signed in show up here.</p>
                  <Link href="/collection" className="inline-block px-8 py-3 bg-v6-accent/10 border border-v6-accent/20 rounded text-sm font-bold text-v6-accent hover:bg-v6-accent hover:text-background transition-all mt-4">
                    Visit the cabinet
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {orders.map(order => (
                    <div key={order.id} className="bg-foreground/[0.02] border border-foreground/10 rounded overflow-hidden group relative">
                      <button
                        onClick={() => { setExpandedOrder(expandedOrder === order.id ? null : order.id); }}
                        className="w-full p-6 md:p-8 flex items-center justify-between hover:bg-foreground/[0.02] transition-colors relative z-10"
                      >
                        <div className="flex items-center gap-6 min-w-0">
                          <div className="hidden sm:flex w-12 h-12 rounded bg-foreground/5 items-center justify-center border border-foreground/5">
                             <Package size={18} className="opacity-85" />
                          </div>
                          <div className="text-left space-y-1">
                             <span className="text-sm font-bold opacity-85 block">Order</span>
                             <span className="font-bold text-base md:text-base">{order.orderNumber}</span>
                          </div>
                          <span className={`text-sm font-bold px-3 py-1 rounded border flex-shrink-0 border-foreground/30`}>
                            {statusText(order.status, order.pickup)}
                          </span>
                        </div>
                        <div className="flex items-center gap-6 flex-shrink-0">
                          <div className="text-right hidden sm:block">
                             <span className="text-sm font-bold opacity-85 block">Total</span>
                             <span className="font-bold text-lg">{fmt(order.total)}</span>
                          </div>
                          <div className="w-10 h-10 rounded bg-foreground/5 flex items-center justify-center group-hover:bg-v6-accent/10 transition-colors">
                            <ChevronDown
                              size={18}
                              className={`opacity-85 transition-transform duration-500 ${expandedOrder === order.id ? "rotate-180 text-v6-accent" : ""}`}
                            />
                          </div>
                        </div>
                      </button>

                      <AnimatePresence>
                        {expandedOrder === order.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden relative z-10"
                          >
                            <div className="px-8 pb-8 space-y-6">
                              <div className="bg-background/50 border border-foreground/5 rounded p-6 space-y-4">
                                {order.items.map(item => (
                                  <div key={item.id} className="flex justify-between items-center group/item">
                                    <div className="flex flex-col">
                                       <span className="text-sm font-bold opacity-85">Item</span>
                                       <span className="font-bold text-base group-hover/item:text-v6-accent transition-colors">{item.artifactName} <span className="opacity-85 ml-2">× {item.quantity}</span></span>
                                    </div>
                                    <span className="font-bold text-base">{fmt(item.price * item.quantity)}</span>
                                  </div>
                                ))}
                                {takenOff(order) > 0 && <div className="flex justify-between"><span>Voucher</span><span className="font-bold">−{fmt(takenOff(order))}</span></div>}
                              </div>
                              
                              <div className="flex flex-col sm:flex-row sm:justify-between items-center gap-4 pt-4 border-t border-foreground/5">
                                <div className="flex items-center gap-4">
                                   <div className="text-left">
                                      <span className="text-sm font-bold opacity-85 block">Ordered</span>
                                      <span className="text-sm font-bold">{new Date(order.createdAt).toLocaleDateString("en-MY", { year: "numeric", month: "short", day: "numeric" })}</span>
                                   </div>
                                   {order.trackingNumber && (
                                     <div className="text-left">
                                       <span className="text-sm font-bold opacity-85 block">Tracking number</span>
                                       <span className="text-sm font-bold break-all">{order.trackingNumber}</span>
                                     </div>
                                   )}
                                </div>
                                <Link 
                                  href={order.pickup ? "/visit" : `/tracking?id=${order.trackingNumber ?? order.orderNumber}`}
                                  className="w-full sm:w-auto px-8 py-3 bg-v6-accent text-background rounded text-sm font-bold transition-all text-center"
                                >
                                  {order.pickup ? "Where to collect it" : "Track my order"}
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ─── WATCHLIST ───────────────────────────────────────────────── */}
          {tab === "watchlist" && (
            <div>
              {wishlist.length === 0 ? (
                <div className="text-center py-32 bg-foreground/[0.01] border border-dashed border-foreground/10 rounded space-y-4">
                  <Heart size={40} className="mx-auto opacity-85" />
                  <p className="text-sm opacity-85">You’re not watching anyone yet</p>
                  <Link href="/collection" className="inline-block px-8 py-3 bg-v6-accent/10 border border-v6-accent/20 rounded text-sm font-bold text-v6-accent hover:bg-v6-accent hover:text-background transition-all mt-4">
                    Visit the cabinet
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {wishlist.map(item => (
                    <div key={item.id} className="bg-foreground/[0.02] border border-foreground/10 rounded overflow-hidden group relative">
                      <div className="aspect-square bg-foreground/5 relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getFirstImage(item.artifact.imageUrls)}
                          alt={item.artifact.name}
                          className="w-full h-full object-contain mix-blend-lighten p-6 transition-transform duration-700"
                        />
                        <div className={`absolute top-4 right-4 text-sm font-bold px-2 py-1 rounded border border-foreground/30`}>
                          {STATUS_NAMES[item.artifact.status] ?? item.artifact.status}
                        </div>
                      </div>
                      <div className="p-5 space-y-4 relative z-10 bg-background/20">
                        <div className="space-y-1">
                          <p className="text-sm opacity-85">{item.artifact.deploymentId}</p>
                          <p className="text-sm font-bold leading-tight truncate group-hover:text-v6-accent transition-colors">{item.artifact.name}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-base font-bold">{item.artifact.was && <><s className="font-normal opacity-85"><span className="sr-only">Usual price </span>{item.artifact.was}</s> </>}{item.artifact.price}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            disabled={item.artifact.status === "SOLD OUT"}
                            onClick={() => {
                              takeHome({
                                id: item.artifact.id,
                                deploymentId: item.artifact.deploymentId,
                                name: item.artifact.name,
                                price: item.artifact.price,
                              });
                            }}
                            className="flex-1 h-10 bg-v6-accent text-background rounded text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-20 disabled:grayscale"
                          >
                            <ShoppingBag size={12} />
                            <span>{cart.some((i) => i.id === item.artifact.id) ? "In your cart" : "Add to cart"}</span>
                          </button>
                          <button
                            disabled={removingId === item.id}
                            onClick={() => handleRemoveWishlist(item.artifactId, item.id)}
                            className="w-10 h-10 flex items-center justify-center rounded border border-foreground/10 text-foreground/85 hover:text-red-400 hover:border-red-400/30 hover:bg-red-400/5 transition-all"
                            title="Stop watching"
                          >
                            {removingId === item.id ? <Loader2 size={12} className="animate-spin" /> : <span className="text-sm font-bold">✕</span>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
