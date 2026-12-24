import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { fetchMemberById } from "@/app/actions/member-actions";
import { Shield, Package, Calendar } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetchMemberById(id);
  if (!res.success || !res.data) return { title: "Member not found" };
  return { title: `${res.data.name} | Vault 6 Studios` };
}

function computeTier(orders: any[]) {
  const completed = orders.filter(o => ["PAID", "SHIPPED", "COMPLETED"].includes(o.status));
  const spend = completed.reduce((s, o) => s + (o.total || 0), 0);
  const count = completed.length;
  if (count >= 10 || spend >= 800) return "DIRECTOR";
  if (count >= 3 || spend >= 150) return "OPERATIVE";
  if (count >= 1) return "AGENT";
  return "RECRUIT";
}

// How the stored tiers are shown
const TIER_NAMES: Record<string, string> = { RECRUIT: "New", AGENT: "Regular", OPERATIVE: "Collector", DIRECTOR: "Curator" };

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetchMemberById(id);
  if (!res.success || !res.data) notFound();

  const user = res.data;
  const tier = computeTier(user.orders);
  const memberId = `V6-M-${user.id.replace(/-/g, "").substring(0, 8).toUpperCase()}`;
  const deployments = user.orders;

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-12 md:pt-14 pb-20 px-4 md:px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Dossier Header */}
          <div className="relative bg-foreground/[0.02] border border-foreground/10 rounded p-8 md:p-12 overflow-hidden">
             
             <div className="relative z-10 flex flex-col md:flex-row gap-8 md:items-end justify-between">
                <div className="space-y-4">
                   <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-foreground/5 border border-foreground/10">
                      <Shield size={10} className="v6-accent-text" />
                      <span className="text-sm font-bold opacity-85">Member</span>
                   </div>
                   <h1 className="text-6xl md:text-8xl leading-[.92]">
                     {user.operativeName || user.name}
                   </h1>
                   <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-sm font-bold px-4 py-1.5 rounded border border-foreground/30`}>
                        {TIER_NAMES[tier]}
                      </span>
                      <span className="text-sm text-foreground/85 px-3 py-1.5 border border-foreground/10 rounded bg-background/50">
                        ID: {memberId}
                      </span>
                   </div>
                </div>

                <div className="flex gap-4">
                   <div className="px-6 py-4 bg-background/50 border border-foreground/10 rounded text-center min-w-[120px]">
                      <span className="text-sm font-bold opacity-85 block mb-1">Orders</span>
                      <span className="text-2xl font-bold">{deployments.length}</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Dossier Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             
             {/* Timeline Card */}
             <div className="md:col-span-1 bg-foreground/[0.02] border border-foreground/10 rounded p-8 space-y-6">
                <div className="flex items-center gap-2 text-sm font-bold opacity-85">
                   <Calendar size={12} className="v6-accent-text" />
                   <span>With us since</span>
                </div>
                <div className="space-y-4">
                   <div className="space-y-1">
                      <span className="text-sm text-foreground/85 block">Joined</span>
                      <span className="text-base font-bold">
                        {new Date(user.createdAt).toLocaleDateString("en-MY", { year: "numeric", month: "long", day: "numeric" })}
                      </span>
                   </div>
                </div>
             </div>

             {/* Recent Activity Card */}
             <div className="md:col-span-2 bg-foreground/[0.02] border border-foreground/10 rounded p-8 space-y-6">
                <div className="flex items-center gap-2 text-sm font-bold opacity-85">
                   <Package size={12} className="v6-accent-text" />
                   <span>Recent orders</span>
                </div>
                
                <div className="space-y-3">
                   {deployments.length === 0 ? (
                      <p className="text-sm opacity-85 py-8 text-center border border-dashed border-foreground/10 rounded">No orders yet</p>
                   ) : (
                      deployments.slice(0, 3).map((order: any) => (
                         <div key={order.id} className="flex items-center justify-between p-4 bg-background/50 border border-foreground/5 rounded group hover:border-v6-accent/30 transition-colors">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded bg-foreground/5 flex items-center justify-center border border-foreground/10">
                                  <Package size={16} className="opacity-85 group-hover:text-v6-accent group-hover:opacity-100 transition-all" />
                               </div>
                               <div>
                                  <p className="text-sm font-bold opacity-85">Order</p>
                                  <p className="text-sm font-bold truncate max-w-[200px]">
                                     {order.items.map((i: any) => i.artifactName).join(", ")}
                                  </p>
                               </div>
                            </div>
                            <span className="text-sm opacity-85">
                               {new Date(order.createdAt).toLocaleDateString("en-MY", { month: "short", year: "numeric" })}
                            </span>
                         </div>
                      ))
                   )}
                </div>
             </div>

          </div>


        </div>
      </div>
      <Footer />
    </main>
  );
}
