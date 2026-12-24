import React from "react";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { InfoPageTemplate } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/payment-policy",
  title: "Payment",
  description: "How to pay at Vault 6 Studios, when you are charged, and how refunds are paid back.",
});

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="border-b border-foreground/10 pb-10 mb-10">
    <h2 className="text-4xl md:text-5xl leading-none v6-accent-text mb-4">{title}</h2>
    <div className="space-y-4 text-foreground/85 text-base leading-relaxed">{children}</div>
  </div>
);

export default function PaymentPolicyPage() {
  return (
    <InfoPageTemplate
      title="Payment"
      subtitle="Last updated: 24 December 2026 · Jurisdiction: Malaysia"
      content={
        <>
          <Section title="1. Who handles your payment">
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-foreground">Orders within Malaysia:</strong> Razorpay Curlec, a payment company regulated by Bank Negara Malaysia (BNM).
              </li>
              <li>
                <strong className="text-foreground">Orders to other countries:</strong> Stripe. The checkout tells you if these orders are paused.
              </li>
            </ul>
            <p>
              When you go to pay, you are taken to their secure payment page. By completing payment, you also agree to
              their terms of service and privacy policy.
            </p>
            <p className="text-foreground/85 text-sm border border-foreground/10 p-4 rounded">
              Vault 6 Studios never sees or stores your card details. They go straight to Razorpay Curlec or Stripe,
              which are both PCI DSS compliant.
            </p>
          </Section>

          <Section title="2. Accepted Payment Methods">
            <p>The payment page shows every method you can use for your order.</p>

            <div className="space-y-6">
              <div>
                <p className="text-foreground font-bold text-sm mb-2">FPX online banking (Malaysia)</p>
                <p className="text-foreground/85 text-sm">
                  Pay straight from your Malaysian bank account, such as Maybank, CIMB, Public Bank, RHB or Hong Leong Bank.
                </p>
              </div>

              <div>
                <p className="text-foreground font-bold text-sm mb-2">Credit &amp; debit cards</p>
                <p className="text-foreground/85 text-sm">
                  Visa and Mastercard credit and debit cards are accepted. Cards must be enabled for online transactions.
                  3D Secure (3DS) authentication is applied where supported.
                </p>
              </div>

              <div>
                <p className="text-foreground font-bold text-sm mb-2">E-wallets (Malaysia)</p>
                <p className="text-foreground/85 text-sm">
                  The Malaysian e-wallets that Razorpay Curlec offers on its payment page.
                </p>
              </div>
            </div>

            <p className="text-foreground/85 text-sm border border-foreground/10 p-4 rounded mt-6">
              We do not accept cash, bank transfers made outside our checkout, or cryptocurrency. Only pay on the page our
              checkout takes you to.
            </p>
          </Section>

          <Section title="3. Currency & Pricing">
            <p>
              All prices displayed on vault6studios.com are in{" "}
              <strong className="text-foreground">Malaysian Ringgit (MYR)</strong>, inclusive of applicable taxes, unless you
              choose to see them in Singapore dollars. Orders to Singapore are charged in Singapore dollars (SGD). All other
              orders are charged in MYR. The payment page shows the final amount before you pay.
            </p>
            <p>
              If you are paying with a card issued in a foreign currency, your card issuer will apply their prevailing
              exchange rate and any applicable foreign transaction fees. Vault 6 Studios is not responsible for exchange
              rate differences or foreign transaction charges imposed by your bank or card issuer.
            </p>
            <p>
              Prices are subject to change at any time prior to order confirmation. The price applicable to your order is
              the price displayed at the time your payment is successfully processed.
            </p>
          </Section>

          <Section title="4. When Payment Is Charged">
            <p>
              Payment is charged <strong className="text-foreground">in full at the time of checkout</strong> for all
              order types, including:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-foreground">Ready Stock orders</strong> — Full payment charged upon checkout.
                Order is fulfilled and dispatched within 1–2 business days.
              </li>
              <li>
                <strong className="text-foreground">Pre-Order items</strong> — Full payment charged at the time of
                pre-order placement. Items are dispatched upon arrival from the manufacturer or distributor.
              </li>
            </ul>
            <p>
              A binding sale is formed only when the payment processor confirms successful payment and we dispatch a written order
              confirmation via WhatsApp or email, in accordance with Section 5 of our{" "}
              <Link href="/terms" className="text-v6-accent hover:text-foreground transition-colors">
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </Section>

          <Section title="5. Payment Security">
            <p>
              We and our payment processors use the following security measures to protect your payment:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-foreground">PCI DSS Compliance:</strong>{" "}Razorpay Curlec and Stripe are PCI DSS compliant, and all card data stays with them. We do not receive or store full card numbers, CVVs, or expiry dates.
              </li>
              <li>
                <strong className="text-foreground">HTTPS Encryption:</strong>{" "}All data transmitted between your browser and our site, and between our site and the payment processor, is encrypted.
              </li>
              <li>
                <strong className="text-foreground">3D Secure (3DS):</strong>{" "}Where supported, card payments are subject to 3DS authentication, adding an additional verification step via your card issuer.
              </li>
              <li>
                <strong className="text-foreground">Payment Verification:</strong>{" "}We mark an order as paid only after a signed message from Razorpay Curlec or Stripe confirms the payment.
              </li>
              <li>
                <strong className="text-foreground">No Stored Card Data:</strong>{" "}We do not store any payment card information in our systems.
              </li>
            </ul>
            <p className="text-foreground/85 text-sm mt-4">
              If you suspect any fraudulent activity related to a transaction on our site, contact us immediately via
              WhatsApp and notify your bank or card issuer.
            </p>
          </Section>

          <Section title="6. Failed & Declined Payments">
            <p>If your payment is declined or fails to process:</p>
            <ol className="list-decimal list-inside space-y-2">
              <li>No order will be confirmed and no charge will be made to your account.</li>
              <li>You may attempt payment again by returning to checkout and using the same or a different payment method.</li>
              <li>
                Common reasons for decline include insufficient funds, card restrictions on online transactions, incorrect
                card details, or issuer security holds.
              </li>
              <li>
                If you continue to experience issues, contact your bank or card issuer first, then contact us for
                assistance.
              </li>
            </ol>
          </Section>

          <Section title="7. Refund Processing">
            <p>
              Where a refund is approved under our{" "}
              <Link href="/return-policy" className="text-v6-accent hover:text-foreground transition-colors">
                Return &amp; Refund Policy
              </Link>{" "}
              or due to a seller-initiated cancellation:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>Refunds are processed via the <strong className="text-foreground">original payment method</strong> where possible.</li>
              <li>
                Refunds are initiated by us through the same payment processor within the timeframe specified in our Return Policy (
                <strong className="text-foreground">7–14 business days</strong> after approval).
              </li>
              <li>
                The time for a refund to appear in your account depends on your bank or e-wallet provider and may take
                an additional 3–10 business days after we initiate the refund.
              </li>
              <li>Original shipping fees are non-refundable unless the return is due to our error.</li>
            </ul>
          </Section>

          <Section title="8. Chargebacks & Payment Disputes">
            <p>
              We take payment integrity seriously. If you have a concern about a charge, we ask that you contact us
              directly before initiating a chargeback with your bank or card issuer. Most disputes can be resolved
              quickly through direct communication.
            </p>
            <p>
              Initiating a chargeback or payment reversal without first contacting us constitutes a{" "}
              <strong className="text-foreground">breach of our Terms &amp; Conditions</strong>. We reserve the right to
              contest chargebacks with documentation of order fulfilment and payment processor records.
            </p>
          </Section>

          <Section title="9. Pre-Order Payment Terms">
            <p>
              Pre-order payments are governed by Section 7 of our{" "}
              <Link href="/terms" className="text-v6-accent hover:text-foreground transition-colors">
                Terms &amp; Conditions
              </Link>
              . Key payment-specific provisions:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>Full payment is collected at the time of pre-order. We do not currently offer deposit or instalment arrangements.</li>
              <li>
                Buyer-initiated cancellations are eligible for a full refund within{" "}
                <strong className="text-foreground">14 days</strong> of placing the pre-order.
              </li>
              <li>
                After 14 days, pre-order payments are non-refundable on buyer-initiated cancellation, as procurement
                commitments will have been made.
              </li>
            </ul>
          </Section>
        </>
      }
    />
  );
}
