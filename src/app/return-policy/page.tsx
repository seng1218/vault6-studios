import { pageMetadata } from "@/lib/seo";
import { ChangeNotice, InfoPageTemplate, POLICIES_UPDATED, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/return-policy",
  title: "Returns",
  description: "When you can return an anime figure to Vault 6 Studios, how to ask, and how refunds work.",
});

export default function ReturnPolicyPage() {
  return (
    <InfoPageTemplate
      title="Returns"
      subtitle={POLICIES_UPDATED}
      content={
        <>
          <ChangeNotice />

          <Section title="1. When you can return a figure">
            <p>You can return a figure for a full refund if:</p>
            <ul>
              <li>it arrived damaged, or it has a fault</li>
              <li>it is not the figure you ordered, or it is not as its page described</li>
              <li>a part that should be there is missing</li>
              <li>it is not genuine</li>
            </ul>
            <p>This covers new, preloved, in-stock and pre-order figures alike.</p>
          </Section>

          <Section title="2. When we can’t take one back">
            <ul>
              <li>You changed your mind. Pre-orders are different: you can cancel one within 14 days of ordering.</li>
              <li>The wear or missing part was described on the figure’s page before you bought it.</li>
              <li>
                Tiny paint or finish differences that are normal for prize figures, or light wear to the outer box from
                its journey.
              </li>
              <li>The damage happened after the figure reached you.</li>
            </ul>
          </Section>

          <Section title="3. How long you have">
            <p>
              Please tell us within <strong>7 days</strong> of delivery. If a fault could not be seen in that time, tell
              us as soon as you find it.
            </p>
            <p>
              Opening a sealed box does not stop you from returning a figure with a fault inside. Your rights under the
              Consumer Protection Act 1999 may last longer than 7 days, and this policy does not take them away.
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
                If we agree the return, we tell you where to send it. Please pack it well, with its box and every part.
              </li>
            </ol>
            <p>
              Please keep the figure, its box and the packaging until we have replied. Do not send anything back before
              then.
            </p>
          </Section>

          <Section title="5. Who pays for the return">
            <p>
              We pay for the return when the fault is ours. That includes a wrong or incomplete figure, a fault, and
              damage that happened on the way to you.
            </p>
          </Section>

          <Section title="6. Your refund">
            <ul>
              <li>We check the figure when it reaches us, and start your refund within 14 days of getting it back.</li>
              <li>You get back what you paid for the figure and its original delivery.</li>
              <li>
                The money goes back the way you paid. Your bank or e-wallet may need another 3 to 10 working days to show
                it.
              </li>
              <li>If the figure comes back in a worse state than it reached you, we may refund less.</li>
            </ul>
            <p>
              We don’t do direct swaps, because we often have only one of each figure. We refund you, and you can order
              another.
            </p>
          </Section>

          <Section title="7. Late or cancelled orders">
            <p>
              If we can’t post your order in the time we promised, you can choose a full refund instead of waiting. See
              sections 6 to 8 of our <TextLink href="/terms">terms</TextLink>.
            </p>
          </Section>
        </>
      }
    />
  );
}
