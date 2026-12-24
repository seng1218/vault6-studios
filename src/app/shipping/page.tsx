import React from "react";
import { pageMetadata } from "@/lib/seo";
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

export default function ShippingPolicyPage() {
  return (
    <InfoPageTemplate 
      title="Delivery" 
      subtitle="Updated June 2026"
      content={
        <>
          <Section title="1. Where we deliver">
            {process.env.STRIPE_PAUSED === "true" && <p className="text-foreground font-bold">Orders outside Malaysia are paused for now.</p>}
            <p>
              Vault 6 Studios operates a vetted regional logistics network covering Southeast Asia. We deliver to:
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
              Note: Remote or rural areas may require extended transit times and additional logistics surcharges.
            </p>
          </Section>

          <Section title="2. Condition and authenticity">
            <p>
              Transparency is our core directive. Every artifact undergoes a multi-stage <strong>Physical Verification Protocol</strong> to ensure the condition reported in our database matches the physical item.
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-foreground">Authenticity Verification:</strong> Cross-referencing manufacturer holographic seals, batch markers, and distributor licensing. We do not deal in unlicensed artifacts.</li>
              <li><strong className="text-foreground">Condition Tiering:</strong> Categorization into <strong>MISB</strong> (Mint in Sealed Box) or <strong>BIB</strong> (Back in Box). BIB items undergo secondary inspection for structural integrity and overall condition.</li>
              <li><strong className="text-foreground">Verification Documentation:</strong> Item condition is documented before final sealing. For BIB artifacts, we provide detailed descriptions of any visible wear to ensure full transparency.</li>
            </ul>
          </Section>

          <Section title="3. Processing & Handling">
            <p>
              Standard operations occur Monday through Friday, 0900 – 1700 [GMT+8].
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-foreground">Standard Dispatch:</strong> Orders are typically processed and handed to our courier partners within <strong className="text-foreground">1–2 business days</strong> of payment confirmation.
              </li>
              <li>
                <strong className="text-foreground">Pre-orders:</strong> Artifacts under pre-order status are shipped within 48 hours of arriving at Vault 6.
              </li>
            </ul>
          </Section>

          <Section title="4. Regional Customs & De Minimis (Tax Framework)">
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
              VAT/GST and Duty calculations are handled by the destination customs authority. Failure to fulfil these requirements may result in artifact destruction or return-to-sender at the buyer's expense.
            </p>
          </Section>

          <Section title="5. How we pack">
            <p>
              To safeguard the structural integrity of your artifacts, we utilize our <strong>Vault 6 Multi-Layer Standard</strong>:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-foreground">L1: Moisture Barrier</strong> — Industrial-grade poly-wrap for environmental protection.</li>
              <li><strong className="text-foreground">L2: Shock Absorption</strong> — Double-layered 10mm bubble wrap cocoon.</li>
              <li><strong className="text-foreground">L3: Corner Reinforcement</strong> — Custom cardboard or foam corner protectors for premium-scale figures.</li>
              <li><strong className="text-foreground">L4: Double-Walled Carton</strong> — Heavy-duty corrugated outer shipping box.</li>
              <li><strong className="text-foreground">L5: Tamper-Evident Seal</strong> — V6 security tape for chain-of-custody verification.</li>
            </ul>
          </Section>

          <Section title="6. Tracking">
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

          <Section title="7. Returned or refused parcels">
            <p>
              Artifacts returned due to an incorrect address or failed customs clearance can be sent again.
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/85">
              <li><strong className="text-foreground">Re-shipping:</strong> The buyer is responsible for the cost of any subsequent transit attempts.</li>
              <li><strong className="text-foreground">Abandoned Shipments:</strong> Artifacts refused at customs or left uncollected for 14 days may be considered abandoned. Refunds are not issued for abandoned international cargo.</li>
            </ul>
          </Section>

          <Section title="8. Box Condition Policy">
            <p>
              We guarantee that the condition matches the description provided at the point of dispatch. However, international logistics involves multi-hub handling which may result in minor superficial box wear (e.g., small corner dings or surface scuffs).
            </p>
            <p className="text-v6-accent/80 text-sm">
              Note: Collectors requiring "A+ Collector Grade" boxes for international transit should contact the Vault 6 Logistics Team for "Over-Engineered Packaging" quotes prior to purchase.
            </p>
          </Section>
        </>
      }
    />
  );
}
