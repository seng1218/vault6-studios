import { pageMetadata } from "@/lib/seo";
import { COMPANY } from "@/lib/store";
import { ChangeNotice, InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms and conditions",
  description: "The terms for buying anime figures and BTS items from Vault 6 Studios: how orders, pre-orders, delays and cancellations work.",
});

export default function TermsPage() {
  return (
    <InfoPageTemplate
      title="Terms and conditions"
      subtitle="Updated 2 January 2027"
      content={
        <>
          <p className="mb-6">
            On 28 December 2026 we added our BTS items to this page. On 29 December 2026 we added free pickup from our
            shop. On 2 January 2027 we added special prices and vouchers. The rules for figures did not change.
          </p>
          <ChangeNotice />

          <Section title="1. These terms">
            <p>
              These terms apply when you buy from Vault 6 Studios (“we”, “us”) at vault6studios.com. By placing an order,
              you agree to them. If you are under 18, please ask a parent or guardian to order for you.
            </p>
            <p>
              <strong>Your legal rights come first.</strong> Nothing on this site takes away the rights you have under
              the Consumer Protection Act 1999 or any other law that protects you.
            </p>
          </Section>

          <Section title="2. Who we are">
            <p>
              Vault 6 Studios is run by {COMPANY.name}, a company registered in Malaysia (company number{" "}
              {COMPANY.number}). We sell Japanese collectible figures and official BTS merchandise, here and at our{" "}
              <TextLink href="/visit">shop in Cheras</TextLink>. Our figures are new or preloved (second-hand). You can reach us through our{" "}
              <TextLink href="/contact">contact page</TextLink>.
            </p>
            <p>
              We are not an authorised distributor of any figure maker. Character names, trademarks and artwork belong to
              their owners. We use the names only to say what each item is.
            </p>
            <p>
              We are an independent shop. We are not connected with BTS or their company.
            </p>
          </Section>

          <Section title="3. Genuine items, honestly described">
            <p>
              Every figure we sell is genuine, whether it is new or preloved, and every BTS item is official merchandise. We
              do not sell bootlegs. If you believe something from us is not genuine, tell us and we will put it right
              under our{" "}
              <TextLink href="/return-policy">returns policy</TextLink>.
            </p>
            <p>Each figure’s page gives its condition:</p>
            <ul>
              <li><strong>MISB (factory sealed):</strong> the maker’s seal has never been broken.</li>
              <li><strong>BIB (opened, back in box):</strong> the box has been opened and the figure put back.</li>
            </ul>
            <p>
              If an opened or preloved item has visible wear or a missing part, we say so before you buy. Colours can
              look a little different on your screen. If you want more photos first, just ask.
            </p>
          </Section>

          <Section title="4. Placing an order">
            <ul>
              <li>Putting something in your cart does not hold it for you.</li>
              <li>When you go to pay, we hold an in-stock item for you for 30 minutes while you pay.</li>
              <li>
                Your order is confirmed, and we have a contract, once Razorpay Curlec or Stripe tells us your payment
                went through. Your order number appears on the screen after you pay. Please keep it.
              </li>
              <li>We also confirm your order by WhatsApp or email.</li>
              <li>Please check your phone number, and your address if we are sending your order. If something is wrong, tell us before we post the order.</li>
            </ul>
          </Section>

          <Section title="5. Prices and payment">
            <p>
              Prices are in Malaysian ringgit and include any Malaysian tax that applies. Delivery is added at checkout,
              and you see the full amount before you pay. Orders to Singapore are charged in Singapore dollars,
              and orders to other countries outside Malaysia in US dollars. Our{" "}
              <TextLink href="/payment-policy">payment page</TextLink> explains how you can pay.
            </p>
            <p>Prices can change, but not for an order you have already paid for.</p>
            <p>A special price ends when the last day on its tag is over, Malaysian time. You pay the price shown when you order.</p>
            <p>
              A voucher in your account works once, until its last day, on the orders it names. You can use one on each
              order in Malaysia. It isn’t cash, and it can’t be passed to someone else or used after it ends. A welcome
              voucher is for one person, once. If we cancel an order you used a voucher on, we give you a new one of the
              same value.
            </p>
          </Section>

          <Section title="6. In-stock items and delays">
            <p>
              We post in-stock figures and BTS items within 7 days of your payment. The{" "}
              <TextLink href="/shipping">delivery page</TextLink> has the costs and details.
              If you chose to collect from our shop, we get your in-stock items ready within 7 days instead, and message you.
            </p>
            <p>
              If we can’t post your order, or have it ready to collect, in the time we promised, we will tell you by WhatsApp or email. You can then
              choose to <strong>wait</strong> for a new date, or <strong>cancel for a full refund</strong>, including
              delivery. If you choose to wait, you can still change your mind until we post the order or you collect it.
            </p>
          </Section>

          <Section title="7. Pre-orders">
            <p>
              Some items come to us from overseas, usually China, after you order. Their pages say
              “Pre-order”. You pay in full when you order.
            </p>
            <ul>
              <li>
                <strong>When it will come:</strong> after you order, we tell you the date we expect to post it. This is
                an estimate, because suppliers and customs can take longer than planned.
              </li>
              <li>
                <strong>If you change your mind:</strong> you can cancel for a full refund within 14 days of ordering.
                After that we have usually committed to our supplier, so we can’t refund a change of mind.
              </li>
              <li>
                <strong>If it is late:</strong> once the expected date has passed, you can choose to wait or to cancel
                for a full refund, just as in section 6.
              </li>
              <li><strong>If we can’t get it:</strong> we cancel the order and refund you in full.</li>
            </ul>
          </Section>

          <Section title="8. When we may cancel">
            <p>We may cancel an order and refund you in full, including delivery, if:</p>
            <ul>
              <li>the item is damaged before we post it</li>
              <li>it was sold to someone else at the same moment</li>
              <li>the price was clearly a mistake</li>
              <li>we have good reason to suspect fraud</li>
            </ul>
            <p>
              Whenever an order is cancelled under sections 6, 7 or 8, we start your refund within 7 days. Your bank may
              then need a few more days to show it.
            </p>
          </Section>

          <Section title="9. Returns">
            <p>
              If something arrives damaged, faulty, incomplete or different from its page, our{" "}
              <TextLink href="/return-policy">returns policy</TextLink> explains what to do.
            </p>
          </Section>

          <Section title="10. Our responsibility to you">
            <p>
              If something goes wrong with an order and it is our fault, the most we pay is what you paid for that order.
              We are not responsible for losses we could not have expected, or for damage caused after the item reached
              you. These limits do not apply where the law says we can’t limit what we owe you.
            </p>
          </Section>

          <Section title="11. Using this site">
            <ul>
              <li>Please give true details when you order or join.</li>
              <li>Do not try to break into the site, or into anyone else’s account.</li>
              <li>
                Our photos, writing and design belong to Vault 6 Studios. Please ask before you use them.
              </li>
            </ul>
          </Section>

          <Section title="12. If we disagree">
            <p>
              Please talk to us first, and we will try to put things right within 30 days. The law of Malaysia applies,
              and Malaysian courts decide any dispute we can’t settle.
            </p>
            <p>
              You can also take a claim of up to RM 50,000 to the Tribunal for Consumer Claims Malaysia (Tribunal
              Tuntutan Pengguna Malaysia).
            </p>
          </Section>

          <Section title="13. Changes to these terms">
            <p>
              We may update these terms. We announce important changes on this site at least 14 days before they apply.
              The terms that were in force when you ordered are the ones that apply to that order.
            </p>
          </Section>
        </>
      }
    />
  );
}
