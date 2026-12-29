import { pageMetadata } from "@/lib/seo";
import { ChangeNotice, InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/payment-policy",
  title: "Payment",
  description: "How to pay at Vault 6 Studios, when you are charged, and how refunds are paid back.",
});

// Read on each visit, so the notice below follows the shop’s settings
export const dynamic = "force-dynamic";

export default function PaymentPolicyPage() {
  return (
    <InfoPageTemplate
      title="Payment"
      subtitle="Updated 28 December 2026"
      content={
        <>
          <p className="mb-6">
            On 28 December 2026 we added our BTS items to this page. The rules for figures did not change.
          </p>
          <ChangeNotice />

          <Section title="1. How you can pay">
            <ul>
              <li>
                <strong>Orders in Malaysia:</strong> FPX online banking, credit or debit card, or e-wallet, through
                Razorpay Curlec.
              </li>
              <li>
                <strong>Orders to other countries:</strong> by card, through Stripe.
                {process.env.STRIPE_PAUSED === "true" && " These orders are paused for now."}
              </li>
            </ul>
            <p>
              Our checkout takes you to their secure page, which shows every way you can pay for that order. Their own
              terms and privacy policies apply there.
            </p>
            <p>
              <strong>Only pay on the page our checkout opens.</strong> We don’t take cash, cryptocurrency or bank
              transfers outside the checkout. If someone asks you to pay another way in our name, please tell us.
            </p>
          </Section>

          <Section title="2. Currency">
            <p>
              Our prices are in Malaysian ringgit. You can also look at them in Singapore or US dollars. Orders to
              Malaysia are charged in ringgit, orders to Singapore in Singapore dollars, and orders to other countries in
              US dollars. The payment page shows the exact amount before you pay.
            </p>
            <p>
              If your card uses another currency, your bank sets the exchange rate and may add a fee. We can’t control or
              refund that part.
            </p>
          </Section>

          <Section title="3. When you are charged">
            <p>
              You pay in full when you order, for in-stock items and pre-orders alike. We don’t offer deposits or
              instalments. The <TextLink href="/shipping">delivery page</TextLink> says when we post each kind of order, or have it
              ready to collect.
            </p>
          </Section>

          <Section title="4. If a payment doesn’t go through">
            <p>
              Your order is not confirmed, and your cart is still there if you want to try again. If you had already opened
              the payment page, the item may stay on hold for up to 35 minutes.
            </p>
            <p>
              If your bank shows the money as taken but you have no confirmed order, don’t pay again. Send us your order
              number or the payment reference, and we will check it with the payment company.
            </p>
          </Section>

          <Section title="5. Your card and bank details">
            <p>
              Your card and bank details go straight to Razorpay Curlec or Stripe. We never see or store them. Your bank
              may ask you to approve a card payment, for example with a code or in its app.
            </p>
          </Section>

          <Section title="6. Refunds">
            <ul>
              <li>Refunds go back the way you paid.</li>
              <li>If an order is cancelled, or you choose a refund because it is late, we start it within 7 days.</li>
              <li>
                For a return, we start it within 14 days of getting the item back. See our{" "}
                <TextLink href="/return-policy">returns policy</TextLink>.
              </li>
              <li>Your bank or e-wallet may then need another 3 to 10 working days to show the money.</li>
            </ul>
          </Section>

          <Section title="7. If you don’t recognise a charge">
            <p>
              Please <TextLink href="/contact">message us</TextLink> first, because we can usually sort it out quickly. You
              can still go to your bank. If you think someone else used your card, tell your bank straight away.
            </p>
          </Section>
        </>
      }
    />
  );
}
