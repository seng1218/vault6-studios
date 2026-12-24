import { pageMetadata } from "@/lib/seo";
import { REGIONS } from "@/lib/pricing";
import { ChangeNotice, InfoPageTemplate, POLICIES_UPDATED, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/shipping",
  title: "Delivery",
  description: "What delivery costs, when we post your figure, how we pack it, and how to follow your parcel. Free delivery in Malaysia from RM 100.",
});

// Read on each visit, so the notice below follows the shop’s settings
export const dynamic = "force-dynamic";

const PLACES: Record<(typeof REGIONS)[number]["label"], string> = {
  "PENINSULAR MALAYSIA": "Peninsular Malaysia",
  "EAST MALAYSIA (SABAH/SARAWAK)": "Sabah and Sarawak",
  "SINGAPORE (FLAT-RATE SECURE)": "Singapore",
  INTERNATIONAL: "Anywhere else",
};

export default function ShippingPolicyPage() {
  return (
    <InfoPageTemplate
      title="Delivery"
      subtitle={POLICIES_UPDATED}
      content={
        <>
          <ChangeNotice />

          <Section title="1. Where we deliver and what it costs">
            {process.env.STRIPE_PAUSED === "true" && <p><strong>Orders outside Malaysia are paused for now.</strong></p>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse bg-foreground/[0.02] border border-foreground/10">
                <thead>
                  <tr className="border-b border-foreground/10 text-v6-accent">
                    {["Where", "Delivery", "Free when you spend"].map((h) => (
                      <th key={h} className="text-left py-4 px-4 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {REGIONS.map(({ label, fee, freeFrom }) => (
                    <tr key={label} className="border-b border-foreground/5">
                      <td className="py-4 px-4 font-bold">{PLACES[label]}</td>
                      <td className="py-4 px-4">RM {fee}</td>
                      <td className="py-4 px-4">{Number.isFinite(freeFrom) ? `RM ${freeFrom}` : "Not available"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              For Labuan, choose Sabah and Sarawak at checkout. If you live outside Malaysia and Singapore and aren’t sure
              we can reach you, <TextLink href="/contact">ask us</TextLink> before you order.
            </p>
          </Section>

          <Section title="2. When we post your order">
            <ul>
              <li><strong>In-stock figures:</strong> within 7 days of your payment, and often sooner.</li>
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
