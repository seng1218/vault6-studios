import React from "react";
import { pageMetadata } from "@/lib/seo";
import { REGIONS } from "@/lib/pricing";
import { InfoPageTemplate } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/shipping",
  title: "Delivery",
  description: "Where we deliver, what it costs, how we pack each figure, and how to follow your parcel. Free delivery in Malaysia from RM 100.",
});

const Section = ({ title, id, children }: { title: string, id?: string, children: React.ReactNode }) => (
  <div className="border-b border-foreground/10 pb-10 mb-10" id={id}>
    <h2 className="text-4xl md:text-5xl leading-none v6-accent-text mb-4">{title}</h2>
    <div className="space-y-4 text-foreground/85 text-base leading-relaxed">{children}</div>
  </div>
);

// Read on each visit, so the notice below follows the shop’s settings
export const dynamic = "force-dynamic";

const PLACES: Record<(typeof REGIONS)[number]["label"], string> = {
  "PENINSULAR MALAYSIA": "Peninsular Malaysia",
  "EAST MALAYSIA (SABAH/SARAWAK)": "Sabah and Sarawak",
  "SINGAPORE (FLAT-RATE SECURE)": "Singapore",
  INTERNATIONAL: "Other countries",
};

export default function ShippingPolicyPage() {
  return (
    <InfoPageTemplate 
      title="Delivery" 
      subtitle="Updated 24 December 2026"
      content={
        <>
          <Section title="1. Where we deliver">
            {process.env.STRIPE_PAUSED === "true" && <p className="text-foreground font-bold">Orders outside Malaysia are paused for now.</p>}
            <p>
              We deliver to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/85">
              <li><strong className="text-foreground">Malaysia</strong> (Peninsular, Sabah, Sarawak, Labuan)</li>
              <li><strong className="text-foreground">Singapore</strong> (City-State Wide)</li>
              <li><strong className="text-foreground">Indonesia</strong> (Java, Sumatra, Bali, and major provinces)</li>
              <li><strong className="text-foreground">Philippines</strong> (Luzon, Visayas, Mindanao)</li>
              <li><strong className="text-foreground">Thailand</strong> (Bangkok and nationwide)</li>
              <li><strong className="text-foreground">Vietnam</strong> (HCMC, Hanoi, and nationwide)</li>
            </ul>
            <p className="text-foreground/85 text-sm">
              Note: Parcels to remote or rural areas can take longer.
            </p>
          </Section>

          <Section title="2. What it costs">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse bg-foreground/[0.02] border border-foreground/10">
                <thead>
                  <tr className="border-b border-foreground/10 text-v6-accent">
                    <th className="text-left py-4 px-4 font-bold">Where</th>
                    <th className="text-left py-4 px-4 font-bold">Delivery</th>
                    <th className="text-left py-4 px-4 font-bold">Free when you spend</th>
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
          </Section>

          <Section title="3. Condition and authenticity">
            <p>
              We sell new and preloved figures, and every one is genuine. We check each figure by hand before we list it, so what you read on her page matches what arrives.
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-foreground">Authenticity:</strong> We check the maker’s seals, markings and packaging. We do not sell bootlegs.</li>
              <li><strong className="text-foreground">Condition:</strong> <strong>MISB</strong> (Mint in Sealed Box) means the factory seal has never been broken. <strong>BIB</strong> (Back in Box) means the box has been opened and the figure put back. We check opened figures a second time.</li>
              <li><strong className="text-foreground">Wear:</strong> If an opened or preloved figure has any visible wear, we describe it before you buy.</li>
            </ul>
          </Section>

          <Section title="4. Processing & Handling">
            <p>
              We’re open Saturday and Sunday, 10:00 AM – 10:00 PM (Malaysia Time, UTC+8).
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-foreground">Standard Dispatch:</strong> Orders are typically processed and handed to our courier partners within <strong className="text-foreground">1–2 business days</strong> of payment confirmation.
              </li>
              <li>
                <strong className="text-foreground">Pre-orders:</strong> Pre-ordered figures are shipped within 48 hours of arriving at Vault 6.
              </li>
            </ul>
          </Section>

          <Section title="5. Regional Customs & De Minimis (Tax Framework)">
            <p>
              International shipments are subject to local customs regulations. The recipient (Importer of Record) is responsible for all duties, taxes, and brokerage fees.
            </p>
            
            <div className="overflow-x-auto mt-6">
              <table className="w-full text-sm border-collapse bg-foreground/[0.02] border border-foreground/10">
                <thead>
                  <tr className="border-b border-foreground/10 text-v6-accent">
                    <th className="text-left py-4 px-4 font-bold">Country</th>
                    <th className="text-left py-4 px-4 font-bold">De Minimis (Tax-Free Limit)</th>
                    <th className="text-left py-4 px-4 font-bold">VAT / Duty Notes</th>
                  </tr>
                </thead>
                <tbody className="opacity-85">
                  <tr className="border-b border-foreground/5">
                    <td className="py-4 px-4 font-bold">Singapore</td>
                    <td className="py-4 px-4 text-foreground">SGD 400.00</td>
                    <td className="py-4 px-4">Subject to 9% GST if the value exceeds the threshold.</td>
                  </tr>
                  <tr className="border-b border-foreground/5">
                    <td className="py-4 px-4 font-bold">Indonesia</td>
                    <td className="py-4 px-4 text-foreground">USD 3.00</td>
                    <td className="py-4 px-4">Strict Threshold. A 7.5% Duty + 11% VAT applies to most imports.</td>
                  </tr>
                  <tr className="border-b border-foreground/5">
                    <td className="py-4 px-4 font-bold">Philippines</td>
                    <td className="py-4 px-4 text-foreground">PHP 10,000.00</td>
                    <td className="py-4 px-4">12% VAT applies if the value exceeds the threshold.</td>
                  </tr>
                  <tr className="border-b border-foreground/5">
                    <td className="py-4 px-4 font-bold">Thailand</td>
                    <td className="py-4 px-4 text-foreground">THB 1,500.00</td>
                    <td className="py-4 px-4">Duty-free under 1.5k, but a 7% VAT applies to all imports.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-foreground/85 text-sm mt-4">
              VAT/GST and Duty calculations are handled by the destination customs authority. Failure to fulfil these requirements may result in the parcel being destroyed or returned at the buyer’s expense.
            </p>
          </Section>

          <Section title="6. How we pack">
            <p>
              Every figure is packed in layers:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-foreground">L1: Moisture Barrier</strong> — Industrial-grade poly-wrap for environmental protection.</li>
              <li><strong className="text-foreground">L2: Shock Absorption</strong> — Double-layered 10mm bubble wrap cocoon.</li>
              <li><strong className="text-foreground">L3: Corner Reinforcement</strong> — Custom cardboard or foam corner protectors for premium-scale figures.</li>
              <li><strong className="text-foreground">L4: Double-Walled Carton</strong> — Heavy-duty corrugated outer shipping box.</li>
              <li><strong className="text-foreground">L5: Tamper-Evident Seal</strong> — V6 security tape for chain-of-custody verification.</li>
            </ul>
          </Section>

          <Section title="7. Tracking">
            <p>
              Once dispatched, a <strong>tracking number</strong> is issued via WhatsApp and email.
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-foreground">Domestic (MY):</strong> J&T Express, NinjaVan, or PosLaju.</li>
              <li><strong className="text-foreground">International (ASEAN):</strong> Aramex, Janio, or DHL Express.</li>
            </ul>
            <p className="text-foreground/85 text-sm mt-2">
              Please allow 12–24 hours for the courier’s tracking page to update.
            </p>
          </Section>

          <Section title="8. Returned or refused parcels">
            <p>
              Parcels returned due to an incorrect address or failed customs clearance can be sent again.
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/85">
              <li><strong className="text-foreground">Re-shipping:</strong> The buyer is responsible for the cost of any subsequent transit attempts.</li>
              <li><strong className="text-foreground">Abandoned Shipments:</strong> Parcels refused at customs or left uncollected for 14 days may be considered abandoned. Refunds are not issued for abandoned international cargo.</li>
            </ul>
          </Section>

          <Section title="9. Box Condition Policy">
            <p>
              We guarantee that the condition matches the description provided at the point of dispatch. However, international logistics involves multi-hub handling which may result in minor superficial box wear (e.g., small corner dings or surface scuffs).
            </p>
            <p className="text-v6-accent/80 text-sm">
              Note: If the box matters as much to you as the figure, ask us about extra packaging before you buy.
            </p>
          </Section>
        </>
      }
    />
  );
}
