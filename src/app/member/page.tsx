import { isPickup } from "@/lib/shop-admin";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { amIHidden, getMemberSession, getMemberOrders, getMemberWishlist } from "@/app/actions/member-actions";
import { HIDDEN } from "@/lib/seo";
import { toFigure } from "@/lib/figures";
import { autoVouchers } from "@/lib/settings";
import { findVouchers } from "@/lib/voucher-records";
import { offerText } from "@/lib/vouchers";
import { MemberDashboard } from "@/components/member-dashboard";

export const metadata = { title: "My Vault | Vault 6 Studios", robots: HIDDEN };

interface Props {
  searchParams: Promise<{ tab?: string }>;
}

export default async function MemberPage({ searchParams }: Props) {
  const user = await getMemberSession();
  if (!user) redirect("/login?next=/member");

  const [ordersRes, wishlistRes, hidden, vouchers, auto] = await Promise.all([
    getMemberOrders(),
    getMemberWishlist(),
    amIHidden(),
    findVouchers(user.id).catch(() => []),
    autoVouchers(),
  ]);

  const orders = (ordersRes.success ? ordersRes.data ?? [] : []).map(o => ({
    id: o.id,
    orderNumber: o.orderNumber,
    total: o.total,
    subtotal: o.subtotal,
    shipping: o.shipping,
    status: o.status,
    pickup: isPickup(o),
    trackingNumber: o.trackingNumber,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map(i => ({
      id: i.id,
      artifactId: i.artifactId,
      artifactName: i.artifactName,
      price: i.price,
      quantity: i.quantity,
    })),
  }));

  const wishlist = (wishlistRes.success ? wishlistRes.data ?? [] : []).map(w => ({
    id: w.id,
    artifactId: w.artifactId,
    createdAt: w.createdAt.toISOString(),
    artifact: {
      id: w.artifact.id,
      deploymentId: w.artifact.deploymentId,
      name: w.artifact.name,
      category: w.artifact.category,
      price: toFigure(w.artifact).price,
      was: toFigure(w.artifact).tag?.was ?? "",
      status: w.artifact.status,
      imageUrls: w.artifact.imageUrls,
      series: w.artifact.series,
    },
  }));

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-12 md:pt-14 pb-20 px-4 md:px-6">
        <div className="max-w-5xl mx-auto">
          <MemberDashboard
            hidden={hidden}
            vouchers={vouchers.filter((v) => v.state === "ready" || v.state === "paying").map(({ id, amount, minimum, onSpecial, note, until, state }) => ({ id, amount, minimum, onSpecial, note, until, paying: state === "paying" }))}
            gifts={Object.fromEntries(Object.entries(auto).filter(([, v]) => v.on).map(([level, v]) => [level, offerText(v)]))}
            user={{
              id: user.id,
              name: user.name,
              email: user.email,
              phone: user.phone,
              address: user.address,
              city: user.city,
              state: user.state,
              zip: user.zip,
              country: user.country,
              isPublicProfile: user.isPublicProfile,
              operativeName: user.operativeName ?? "",
              createdAt: user.createdAt.toISOString(),
            }}
            orders={orders}
            wishlist={wishlist}
            firstTab={(await searchParams).tab === "watchlist" ? "watchlist" : "profile"}
          />
        </div>
      </div>
      <Footer />
    </main>
  );
}
