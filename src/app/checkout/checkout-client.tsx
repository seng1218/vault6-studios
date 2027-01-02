"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { useCurrency } from "@/components/currency-provider";
import { useCart, type CartItem } from "@/components/cart-provider";
import { COUNTRIES, findCountry } from "@/lib/dhl";
import { cents, findRegion, parcelFor, PARCELS, parsePrice, PICKUP, REGIONS, shippingFor, showCents, type DeliveryPrices } from "@/lib/pricing";
import { VoucherTicket } from "@/components/voucher-ticket";
import { voucherUse, type NewVoucher } from "@/lib/vouchers";
import { pageOf, type Figure } from "@/lib/figures";
import { ADDRESS_LINE, KEEP_DAYS, MAPS } from "@/lib/store";

const REGION_NAMES: Record<string, string> = {
  "PENINSULAR MALAYSIA": "Peninsular Malaysia",
  "EAST MALAYSIA (SABAH/SARAWAK)": "Sabah and Sarawak",
  "SINGAPORE (FLAT-RATE SECURE)": "Singapore",
};
const ON_SHELF = 4;
const ABROAD = REGIONS.find((r) => r.country === "INTERNATIONAL")!;

type Form = Record<"name" | "email" | "phone" | "address" | "zip" | "city", string>;
const FIELDS: { key: keyof Form; label: string; type?: string; autoComplete: string; flex: string }[] = [
  { key: "name", label: "Full name", autoComplete: "name", flex: "1 1 100%" },
  { key: "email", label: "Email", type: "email", autoComplete: "email", flex: "1 1 240px" },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", flex: "1 1 190px" },
  { key: "address", label: "Street address", autoComplete: "street-address", flex: "1 1 100%" },
  { key: "zip", label: "Postcode", autoComplete: "postal-code", flex: "1 1 120px" },
  { key: "city", label: "City", autoComplete: "address-level2", flex: "2 1 160px" },
];

export interface InitialMember {
  name: string;
  email: string;
  phone: string;
  address: string;
  zip: string;
  city: string;
  state: string;
}

export function CheckoutClient({
  figures,
  prices,
  dhl,
  hours,
  from,
  overseas,
  initialMember = null,
  vouchers,
  gift,
}: {
  figures: Figure[];
  prices: DeliveryPrices;
  /** How far our overseas prices are from DHL’s card, in percent */
  dhl: number;
  /** When the shop is open, in words */
  hours: { weekday: string; weekend: string; away: string | null };
  /** The country this visit comes from */
  from: string;
  overseas: boolean;
  initialMember?: InitialMember | null;
  vouchers: (NewVoucher & { id: string })[];
  /** What a new member gets, for someone without an account. Or "" */
  gift: string;
}) {
  const { rates } = useCurrency();
  const { cart, loaded, removeFromCart, updateQuantity, updatePrice, totalItems, totalPrice } = useCart();
  const [form, setForm] = useState<Form>({
    name: initialMember?.name ?? "",
    email: initialMember?.email ?? "",
    phone: initialMember?.phone ?? "",
    address: initialMember?.address ?? "",
    zip: initialMember?.zip ?? "",
    city: initialMember?.city ?? "",
  });
  const allowedRegions = REGIONS.filter((r) => overseas || r.country === "MALAYSIA");
  const savedRegion = initialMember?.state ? allowedRegions.find((r) => r.label === initialMember.state) : undefined;
  // One of our own delivery areas, or the code of a country DHL takes the parcel to
  const [place, setPlace] = useState<string>(() => {
    if (savedRegion || !overseas) return savedRegion?.label ?? REGIONS[0].label;
    return findCountry(from)?.code ?? REGIONS.find((r) => r.country === "SINGAPORE" && from === "SG")?.label ?? REGIONS[0].label;
  });
  const [pickup, setPickup] = useState(false);
  const [voucherId, setVoucherId] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Where a figure stood when she was put back, so her light can stay on
  const [emptySpots, setEmptySpots] = useState<number[]>([]);

  const country = pickup ? undefined : findCountry(place);
  const region = pickup ? PICKUP : country ? ABROAD : findRegion(place) ?? REGIONS[0];
  const listing = (item: CartItem) => figures.find((f) => f.id === item.id);
  const sizes = cart.map((item) => ({ bts: listing(item)?.bts ?? null, cm: listing(item)?.cm ?? null, quantity: item.quantity }));
  const delivery = shippingFor(region, totalPrice, sizes, prices, country && { country, change: dhl });
  // Vouchers only work on payments in ringgit for now
  const inMalaysia = region.country === "MALAYSIA";
  const lines = cart.map((item) => ({ price: parsePrice(item.price), quantity: item.quantity, special: Boolean(listing(item)?.tag?.was) }));
  const tickets = inMalaysia ? vouchers.map((v) => ({ ...v, use: voucherUse(v, lines, delivery) })) : [];
  const chosen = tickets.find((v) => v.id === voucherId), off = chosen && "off" in chosen.use ? chosen.use.off : 0;
  const total = Math.round((totalPrice + delivery - off) * 100) / 100;
  const { currency } = region;
  const money = (n: number) => showCents(cents(n, currency, rates), currency);
  // Added up from the same rounded prices as the payment page
  const lineCents = (item: CartItem) => cents(parsePrice(item.price), currency, rates) * item.quantity;
  const itemsCents = cart.reduce((sum, item) => sum + lineCents(item), 0);
  const charge = itemsCents + cents(delivery, currency, rates) - cents(off, currency, rates);
  const toPay = showCents(charge, currency);
  const left = region.freeFrom - totalPrice;
  const freeProgress = Number.isFinite(region.freeFrom) ? Math.min(100, Math.round((totalPrice / region.freeFrom) * 100)) : 0;
  const one = totalItems === 1;

  // Anime figures are "she" in this shop. BTS items are things.
  const toys = cart.some((item) => listing(item)?.bts), it = one && toys ? "it" : one ? "her" : "them", they = { it: "it", her: "she", them: "they" }[it];
  const preorder = pickup && cart.some((item) => listing(item)?.preorder);
  const problem = (item: CartItem) => {
    if (figures.length === 0) return null; // the shop could not be read just now; the server checks again before payment
    const f = listing(item);
    if (!f) return "She’s no longer in the shop. Put her back to carry on.";
    if (f.sold) return f.bts ? "It’s just been sold. Put it back to carry on." : "She’s just been sold. Put her back to carry on.";
    if (item.quantity > f.stock) return `We only have ${f.stock}.`;
    if (f.price !== item.price) return `${f.bts ? "Its" : "Her"} price is now ${money(parsePrice(f.price))}.`;
    return null;
  };
  const blocked = cart.some(problem);

  const shelf: (CartItem | null)[] = [...cart];
  [...emptySpots].reverse().forEach((at) => shelf.splice(at, 0, null));

  const putBack = (item: CartItem) => {
    setEmptySpots((spots) => [...spots, cart.findIndex((i) => i.id === item.id)]);
    removeFromCart(item.id);
    setError(null);
  };

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paying || blocked) return;
    setPaying(true);
    setError(null);
    try {
      const res = await fetch(inMalaysia ? "/api/checkout/my" : "/api/checkout/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerEmail: form.email,
          customerPhone: form.phone,
          state: region.label,
          ...(!pickup && { address: form.address, city: form.city, zip: form.zip, country: country?.code }),
          // The server works out the price itself; this only lets it spot an outdated cart
          total,
          charge,
          ...(off > 0 && { voucherId }),
          items: cart.map((i) => ({ artifactId: i.deploymentId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.paymentUrl) throw new Error(data.error ?? "Could not start the payment. Please try again.");
      // So the thank-you page can say “collect” instead of “courier”
      try {
        if (pickup && data.orderNumber) localStorage.setItem("v6_collect", data.orderNumber);
      } catch { /* the page then thanks them without it */ }
      // The cart is cleared on /payment/return once the payment has gone through
      window.location.assign(data.paymentUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setPaying(false);
    }
  };

  if (!loaded) return <main className="shop"><Header /><div className="fill" style={{ minHeight: 600 }} /><Footer /></main>;

  if (cart.length === 0) {
    return (
      <main className="shop">
        <Header />
        <section className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
          <h1 className="display big-title">Nobody’s coming home yet</h1>
          <p style={{ margin: "20px 0" }}>{emptySpots.length > 0 ? "You’ve put everyone back." : "Your cart is empty."}</p>
          <Link href="/collection" className="btn">Visit the cabinet</Link>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="shop">
      <Header />
      <form onSubmit={pay} className="gutter fill" style={{ paddingTop: 30, paddingBottom: 64, display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "40px 64px" }}>
        <div style={{ flex: "1.3 1 330px", minWidth: 0 }}>
          <h1 className="display big-title" style={{ marginBottom: 34 }}>Taking {it} home</h1>
          <h2 className="display" style={{ fontSize: 36, lineHeight: 1, marginBottom: 18 }}>How will {they} get home?</h2>
          <fieldset className="choices" style={{ marginBottom: 40 }}>
            <legend className="sr-only">Delivery or pickup</legend>
            <label>
              <input type="radio" name="how" checked={!pickup} onChange={() => { setPickup(false); setError(null); }} />
              <span><strong>Send {it} to me</strong>By courier, to your door</span>
            </label>
            <label>
              <input type="radio" name="how" checked={pickup} onChange={() => { setPickup(true); setError(null); }} />
              <span><strong>I’ll collect {it}</strong>Free, from our shop in Cheras</span>
            </label>
          </fieldset>
          <h2 className="display" style={{ fontSize: 36, lineHeight: 1, marginBottom: initialMember ? 8 : 18 }}>{pickup ? `Who’s collecting ${it}?` : `Where should we send ${it}?`}</h2>
          {initialMember && <p style={{ marginBottom: 18, fontSize: 15, opacity: 0.85 }}>Filled in from your account — {pickup ? "change anything you need to." : "edit anything if it needs to go elsewhere."}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 16px" }}>
            {(pickup ? FIELDS.slice(0, 3) : FIELDS).map(({ key, label, type, autoComplete, flex }) => (
              <label key={key} className="field" style={{ flex }}>
                <span>{country && key === "city" ? "City, and state or province" : country && key === "zip" ? "Postcode, if you have one" : label}</span>
                <input required={!(country && key === "zip")} type={type ?? "text"} name={key} autoComplete={autoComplete} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
              </label>
            ))}
            {!pickup && <label className="field" style={{ flex: "1 1 100%" }}>
              <span>Delivery area</span>
              <select name="place" value={place} onChange={(e) => setPlace(e.target.value)}>
                {allowedRegions.filter((r) => r !== ABROAD).map((r) => <option key={r.label} value={r.label}>{REGION_NAMES[r.label] ?? r.label}</option>)}
                {overseas && <optgroup label="By DHL Express">{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</optgroup>}
              </select>
              {country && <span style={{ margin: "8px 0 0" }}>Your country may charge import tax, which you pay when the parcel arrives. <Link href="/shipping" className="text-link">More about delivery</Link></span>}
              {!overseas && <span style={{ margin: "8px 0 0" }}>Orders outside Malaysia are paused for now.</span>}
            </label>}
          </div>
          {pickup && (
            <div className="collect">
              <address>{ADDRESS_LINE}</address>
              <p>Monday to Friday: {hours.weekday}<br />Saturday and Sunday: {hours.weekend}</p>
              {hours.away && <p><strong>{hours.away}</strong></p>}
              <a className="text-link" href={MAPS} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
              <p><strong>Please wait for our message before you come.</strong> We’ll contact you when {they === "they" ? "they’re" : `${they}’s`} ready. Show your order number at the counter, and we’ll hand {it} over. We’ll keep {it} for {KEEP_DAYS} days.</p>
              {preorder && <p>Pre-orders come from overseas first, so we’ll tell you the date we expect to have yours.</p>}
            </div>
          )}
          <h2 className="display" style={{ fontSize: 36, lineHeight: 1, margin: "44px 0 18px" }}>How you’ll pay</h2>
          <p style={{ maxWidth: "34em" }}>
            {inMalaysia
              ? "FPX, e-wallet or card. You choose on the next page, which is run by Razorpay Curlec."
              : "By card, on the next page, which is run by Stripe."}{" "}
            We never see your card or bank details.
          </p>
        </div>

        <aside aria-label="Your order" style={{ flex: "1 1 330px", minWidth: 0, background: "var(--v6-wine)", border: "1px solid rgba(247, 235, 223, .16)", borderRadius: 4, overflow: "hidden" }}>
          <div className="cart-shelf lit" aria-hidden="true">
            {shelf.slice(0, ON_SHELF).map((item, i) => {
              const f = item && listing(item);
              const src = f && (f.cut?.src ?? f.box?.src ?? f.photos[0]);
              return <div key={item?.id ?? `empty-${i}`}><div className="beam" />{src && <img src={src} data-cut={Boolean(f.cut)} alt="" />}</div>;
            })}
          </div>
          <div className="shelf-edge" />
          <div style={{ padding: "clamp(20px,2.4vw,32px)" }}>
            <ul>
              {cart.map((item) => {
                const f = listing(item);
                const warning = problem(item);
                return (
                  <li key={item.id} style={{ padding: "16px 0", borderBottom: "1px solid rgba(247,235,223,.22)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                      <Link href={f ? pageOf(f) : `/collection/${item.id}`} className="display" style={{ fontSize: 29, lineHeight: 1 }}>{f?.name ?? item.name}</Link>
                      <span className="price" style={{ fontSize: 29, lineHeight: 1, whiteSpace: "nowrap" }}>{showCents(lineCents(item), currency)}</span>
                    </div>
                    {f && <p style={{ fontSize: 16 }}>{f.series}{f.version && `, ${f.version}`}</p>}
                    {f?.tag?.was && f.price === item.price && <p style={{ fontSize: 16 }}>{f.tag.words}, usually {money(parsePrice(f.tag.was))}{item.quantity > 1 && " each"}</p>}
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px" }}>
                      <button type="button" className="text-link" style={{ minHeight: 44, cursor: "pointer", fontSize: 16 }} aria-label={`Put ${f?.name ?? item.name} back`} onClick={() => putBack(item)}>Put {f?.bts ? "it" : "her"} back</button>
                      {f && (f.stock > 1 || item.quantity > 1) && (
                        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <button type="button" className="chip" aria-label="One fewer" disabled={item.quantity <= 1} onClick={() => updateQuantity(item.id, -1)}>−</button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button type="button" className="chip" aria-label="One more" disabled={item.quantity >= f.stock} onClick={() => updateQuantity(item.id, 1)}>+</button>
                        </span>
                      )}
                    </div>
                    {warning && <p role="alert" style={{ fontWeight: 700 }}>{warning}</p>}
                    {f && !f.sold && item.quantity <= f.stock && f.price !== item.price && <button type="button" className="btn-line" style={{ marginTop: 8 }} onClick={() => { updatePrice(item.id, f.price); setError(null); }}>Use the new price</button>}
                  </li>
                );
              })}
            </ul>
            {tickets.length > 0 && (
              <section aria-label="Your vouchers" style={{ display: "grid", gap: 12, margin: "20px 0" }}>
                {tickets.map((v) => {
                  const on = off > 0 && v.id === voucherId;
                  return (
                    <VoucherTicket key={v.id} voucher={v} chosen={on}>
                      {"problem" in v.use ? <p><b>{v.use.problem}</b></p> : <button type="button" aria-pressed={on} onClick={() => { setVoucherId(on ? "" : v.id); setError(null); }}>{on ? "Using it" : "Use it"}</button>}
                    </VoucherTicket>
                  );
                })}
                {tickets.length > 1 && <p style={{ fontSize: 16 }}>One voucher works on each order.</p>}
              </section>
            )}
            {gift && inMalaysia && <p style={{ margin: "20px 0" }}><Link href="/join?next=/checkout" className="text-link">Make an account</Link> and get {gift}. Your cart stays as it is.</p>}
            <dl style={{ margin: "20px 0", display: "grid", gridTemplateColumns: "1fr auto", gap: "8px 16px", alignItems: "baseline" }}>
              <dt>{toys ? "Items" : "Figures"}</dt><dd style={{ textAlign: "right" }}>{showCents(itemsCents, currency)}</dd>
              <dt>{pickup ? "Pickup" : "Delivery"}{country ? " by DHL Express" : region.zone && delivery > 0 && `, ${PARCELS[parcelFor(sizes)].name.toLowerCase()}`}</dt><dd style={{ textAlign: "right" }}>{delivery ? money(delivery) : "Free"}</dd>
              {off > 0 && <><dt>Voucher</dt><dd style={{ textAlign: "right" }}>−{money(off)}</dd></>}
              <dt className="display" style={{ fontSize: 36, lineHeight: 1, marginTop: 10 }}>Total</dt>
              <dd className="price" style={{ fontSize: 46, lineHeight: 1, marginTop: 10 }}>{toPay}</dd>
            </dl>
            {!pickup && Number.isFinite(region.freeFrom) && (
              <div style={{ marginBottom: 22 }}>
                <p>
                  {left <= 0 ? `You’ve reached ${money(region.freeFrom)}, so delivery is free.` : `Add ${money(left)} more and delivery is free.`}
                </p>
                <div className="delivery-meter" role="progressbar" aria-valuenow={freeProgress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress toward free delivery">
                  <div className="delivery-meter-fill" style={{ width: `${freeProgress}%` }} />
                </div>
              </div>
            )}
            {error && <p role="alert" style={{ marginBottom: 16, padding: "12px 16px", border: "1px solid var(--foreground)", borderRadius: 4, fontWeight: 700 }}>{error}</p>}
            <button type="submit" className="btn btn-big" style={{ width: "100%" }} disabled={paying || blocked}>{paying ? "Opening the payment page…" : `Pay ${toPay}`}</button>
            <p style={{ marginTop: 14, fontSize: 16 }}>We hold your {toys ? "item" : "figure"}{!one && "s"} for 30 minutes while you pay.</p>
          </div>
        </aside>
      </form>
      <Footer />
    </main>
  );
}
