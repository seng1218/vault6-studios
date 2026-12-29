import { pageMetadata } from "@/lib/seo";
import { ChangeNotice, InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/return-policy",
  title: "Returns",
  description: "When you can return an anime figure or BTS item to Vault 6 Studios, how to ask, and how refunds work.",
});

export default function ReturnPolicyPage() {
  return (
    <InfoPageTemplate
      title="Returns"
      subtitle="Updated 29 December 2026"
      content={
        <>
          <p className="mb-6">
            On 28 December 2026 we added our BTS items to this page. On 29 December 2026 we added orders
            collected from our shop. The rules for figures did not change.
          </p>
          <ChangeNotice />

          <Section title="1. When you can return something">
            <p>You can return a figure or a BTS item for a full refund if:</p>
            <ul>
              <li>it arrived or was handed to you damaged, or it has a fault</li>
              <li>it is not the one you ordered, or it is not as its page described</li>
              <li>a part that should be there is missing</li>
              <li>it is not genuine or, for a BTS item, not official merchandise</li>
            </ul>
            <p>
              This covers everything we sell: figures, and BTS plushies, chibi figures and keychains. New, preloved,
              in-stock and pre-order items are all treated the same.
            </p>
          </Section>

          <Section title="2. When we can’t take something back">
            <ul>
              <li>You changed your mind. Pre-orders are different: you can cancel one within 14 days of ordering.</li>
              <li>The wear or missing part was described on its page before you bought it.</li>
              <li>
                Tiny differences that are normal for how it is made, such as the paint on a prize figure or the stitching
                on a plushie.
              </li>
              <li>Light wear to its outer box or packaging from the journey.</li>
              <li>The damage happened after it reached you or you collected it.</li>
            </ul>
          </Section>

          <Section title="3. How long you have">
            <p>
              Please tell us within <strong>7 days</strong> of delivery, or of collecting it from our shop. If a fault could not be seen in that time, tell
              us as soon as you find it.
            </p>
            <p>
              Opening a sealed box or bag, or taking off a tag, does not stop you from returning something with a fault.
              Your rights under the Consumer Protection Act 1999 may last longer than 7 days, and this policy does not
              take them away.
            </p>
          </Section>

          <Section title="4. How to ask">
            <ol>
              <li>
                Message us on WhatsApp or by email. Both are on our <TextLink href="/contact">contact page</TextLink>.
              </li>
              <li>Send your order number, photos of the problem and a short note about what is wrong.</li>
              <li>We aim to reply within 2 days.</li>
              <li>
                If we agree the return, we tell you where to send it. Please pack it well, with everything that came with it.
              </li>
            </ol>
            <p>
              Until we have replied, please keep the item with its box, tags and packaging, and do not send anything back.
              Please don’t wash or mend a plushie before then either, so that we can see what is wrong.
            </p>
          </Section>

          <Section title="5. Who pays for the return">
            <p>
              We pay for the return when the fault is ours. That includes a wrong or incomplete item, a fault, and
              damage that happened on the way to you.
            </p>
            <p>If you collected your order, you can also bring it back to our shop. Please message us first.</p>
          </Section>

          <Section title="6. Your refund">
            <ul>
              <li>We check the item when it reaches us, and start your refund within 14 days of getting it back.</li>
              <li>You get back what you paid for the item and for its original delivery, if you paid any.</li>
              <li>
                The money goes back the way you paid. Your bank or e-wallet may need another 3 to 10 working days to show
                it.
              </li>
              <li>If it comes back in a worse state than it reached you, we may refund less.</li>
            </ul>
            <p>
              We don’t do direct swaps, because we often have only one of each item. We refund you, and you can order
              another.
            </p>
          </Section>

          <Section title="7. Late or cancelled orders">
            <p>
              If we can’t post your order, or have it ready to collect, in the time we promised, you can choose a full refund instead of waiting. See
              sections 6 to 8 of our <TextLink href="/terms">terms</TextLink>.
            </p>
          </Section>
        </>
      }
    />
  );
}
