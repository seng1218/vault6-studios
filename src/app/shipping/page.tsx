import { pageMetadata } from "@/lib/seo";
import { PARCEL_SIZES, PARCELS, pricesOn, REGIONS, RISE_DAY, risesAfter } from "@/lib/pricing";
import { deliveryPrices } from "@/lib/settings";
import { ChangeNotice, InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/shipping",
  title: "Delivery",
  description: "What delivery costs, when we post your order, how we pack it, and how to follow your parcel. Free delivery in Malaysia from RM 100.",
});

// Read on each visit, so the notice below follows the shop’s settings
export const dynamic = "force-dynamic";

const PLACES: Record<(typeof REGIONS)[number]["label"], string> = {
  "PENINSULAR MALAYSIA": "Peninsular Malaysia",
  "EAST MALAYSIA (SABAH/SARAWAK)": "Sabah and Sarawak",
  "SINGAPORE (FLAT-RATE SECURE)": "Singapore",
  INTERNATIONAL: "Anywhere else",
};

export default async function ShippingPolicyPage() {
  const set = await deliveryPrices(), now = new Date();
  const prices = pricesOn(set, now), rises = risesAfter(set, now);
  return (
    <InfoPageTemplate
      title="Delivery"
      subtitle="Updated 26 December 2026"
      content={
        <>
          <p className="mb-6">
            On 26 December 2026 we changed delivery inside Malaysia to go by the size of your parcel.
            {rises.length > 0 && ` Some prices go up on ${RISE_DAY}. You can see them below the table.`}
          </p>
          <ChangeNotice />

          <Section title="1. Where we deliver and what it costs">
            {process.env.STRIPE_PAUSED === "true" && <p><strong>Orders outside Malaysia are paused for now.</strong></p>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse bg-foreground/[0.02] border border-foreground/10">
                <thead>
                  <tr className="border-b border-foreground/10 text-v6-accent">
                    {["Where", "Small parcel", "Standard", "Large", "Free from"].map((h) => (
                      <th key={h} className="text-left py-4 px-1 min-[375px]:px-2 sm:px-4 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {REGIONS.map(({ label, zone, fee, freeFrom }) => (
                    <tr key={label} className="border-b border-foreground/5">
                      <td className="py-4 px-1 min-[375px]:px-2 sm:px-4 font-bold">{PLACES[label]}</td>
                      {zone
                        ? PARCEL_SIZES.map((size) => <td key={size} className="py-4 px-1 min-[375px]:px-2 sm:px-4 whitespace-nowrap">RM {prices[zone][size]}</td>)
                        : <td colSpan={PARCEL_SIZES.length} className="py-4 px-1 min-[375px]:px-2 sm:px-4">RM {fee}, any size</td>}
                      <td className="py-4 px-1 min-[375px]:px-2 sm:px-4">{Number.isFinite(freeFrom) ? `RM\u00a0${freeFrom}` : "Not free"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rises.length > 0 && (
              <>
                <p><strong>For orders placed from {RISE_DAY}, these prices go up:</strong></p>
                <ul>
                  {rises.map(({ zone, size, price }) => (
                    <li key={zone + size}>{PARCELS[size].name}, {zone === "west" ? "Peninsular Malaysia" : "Sabah and Sarawak"}: RM {price}</li>
                  ))}
                </ul>
              </>
            )}
            <p>Inside Malaysia, the price goes by the parcel that everything in your cart fits in:</p>
            <ul>
              {PARCEL_SIZES.map((size) => <li key={size}><strong>{PARCELS[size].name}:</strong> {PARCELS[size].holds.toLowerCase()}.</li>)}
            </ul>
            <p>
              For example, a 17 cm plushie is a small parcel. Add a boxed figure and the two go together as one standard
              parcel, so you pay for delivery once. Your cart works this out and shows the price before you pay.
            </p>
            <p>
              For Labuan, choose Sabah and Sarawak at checkout. If you live outside Malaysia and Singapore and aren’t sure
              we can reach you, <TextLink href="/contact">ask us</TextLink> before you order.
            </p>
          </Section>

          <Section title="2. When we post your order">
            <ul>
              <li><strong>In-stock figures and BTS items:</strong> within 7 days of your payment, and often sooner.</li>
              <li>
                <strong>Pre-orders:</strong> these come to us from overseas first, usually from China. After you order, we
                tell you the date we expect to post yours. Once it reaches us, we check it and post it within 7 days.
              </li>
            </ul>
            <p>
              If you order both together, we post them together once everything is here, unless you ask us to send them
              separately.
            </p>
            <p>
              <strong>If we are going to be late,</strong> we will tell you, and you can choose to wait or to have a full
              refund, including delivery.
            </p>
          </Section>

          <Section title="3. Following your parcel">
            <p>
              We send you a tracking number by WhatsApp or email when we post your order. If you were signed in when you
              ordered, it also appears in your account. You can use it on our{" "}
              <TextLink href="/tracking">tracking page</TextLink>. Allow about a day for the courier’s first update.
            </p>
            <p>
              In Malaysia we use couriers such as J&amp;T Express, NinjaVan and PosLaju. For other countries we choose an
              international courier. How long the journey takes depends on the courier and where you live. Remote areas
              take longer.
            </p>
            <p>If your parcel seems stuck or lost, tell us and we will follow it up with the courier.</p>
          </Section>

          <Section title="4. Customs and import tax">
            <p>
              This is only for parcels leaving Malaysia. Your country may charge import tax, duty or a handling fee. These
              are not in our prices, and you pay them to the courier or customs. The rules change often, so please check
              with your own customs office before you order.
            </p>
          </Section>

          <Section title="5. How we pack">
            <p>
              Each figure is wrapped against damp, cushioned with bubble wrap, and sent in a strong, sealed outer box.
              Larger or more fragile figures get extra corner protection.
            </p>
            <p>
              Plushies, chibi figures and keychains are wrapped against damp too, and sent in a sealed parcel that suits
              their size.
            </p>
            <p>
              The figure’s own box can still pick up light marks on a long journey. If the box matters to you as much as
              the figure, ask us about extra packing before you buy.
            </p>
          </Section>

          <Section title="6. If something is wrong when it arrives">
            <p>
              Take photos, keep all the packaging, and tell us within 7 days. Our{" "}
              <TextLink href="/return-policy">returns policy</TextLink> explains the rest.
            </p>
          </Section>

          <Section title="7. Parcels that come back to us">
            <p>
              If a parcel comes back because the address was wrong, nobody collected it, or the import tax was not paid,
              we will contact you. We can send it again if you pay the new delivery cost.
            </p>
            <p>
              If an overseas parcel is refused, or left uncollected for 14 days, and the courier does not return it to us,
              we may not be able to refund it.
            </p>
          </Section>
        </>
      }
    />
  );
}
