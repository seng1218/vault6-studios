import { pageMetadata } from "@/lib/seo";
import { COMPANY } from "@/lib/store";
import { InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/privacy-policy",
  title: "Privacy",
  description: "What Vault 6 Studios keeps about you, why, who sees it, and how to ask us to change or delete it.",
});

export default function PrivacyPolicyPage() {
  return (
    <InfoPageTemplate
      title="Privacy"
      subtitle="Updated 2 January 2027"
      content={
        <>
          <Section title="1. Who looks after your data">
            <p>
              Vault 6 Studios, run by {COMPANY.name} (company number {COMPANY.number}) in Malaysia. We follow the Personal Data Protection Act 2010 (PDPA).
              If you live in the EU, we also respect the rights the GDPR gives you.
            </p>
            <p>
              <strong>In short:</strong> we keep what we need to send your order and run your account. We don’t sell your
              data, show adverts or send newsletters.
            </p>
          </Section>

          <Section title="2. What we collect">
            <ul>
              <li>
                <strong>When you order:</strong> your name, email, phone number and delivery address, what you bought, what
                you paid, the payment reference and your tracking number. We need these to send your order. If you collect
                it from our shop, we don’t ask for your address. If you don’t
                give them, we can’t.
              </li>
              <li>
                <strong>When you join:</strong> your name, email and password. We store the password only in a scrambled
                form that we can’t read. You can add a phone number and address if you like. We also keep your wishlist and vouchers,
                and link the orders you place while signed in.
              </li>
              <li><strong>When you message us:</strong> what you send us on WhatsApp or by email, including photos.</li>
              <li>
                <strong>When you visit:</strong> your IP address, your country, your browser and device type, and the pages
                you open. Cloudflare, which runs our site, handles these for us.
              </li>
            </ul>
            <p>We never receive your full card number or your bank login.</p>
          </Section>

          <Section title="3. What we use it for">
            <ul>
              <li>to take payment, send your order and handle returns</li>
              <li>to talk to you about your order</li>
              <li>to run your account, wishlist and member level</li>
              <li>to show prices in Singapore or US dollars, and to suggest your country in the cart, if you visit from outside Malaysia</li>
              <li>to stop fraud, and to limit repeated sign-in attempts</li>
              <li>to see which pages are visited and how fast they load</li>
              <li>to keep the tax and business records the law asks for</li>
            </ul>
            <p>
              We don’t send marketing messages. If that ever changes, we will ask you first, and you can say no at any time.
            </p>
          </Section>

          <Section title="4. Who else sees it">
            <ul>
              <li>
                <strong>Razorpay Curlec</strong> takes payments in Malaysia. We send them your name, email, phone number,
                order number and the amount.
              </li>
              <li>
                <strong>Stripe</strong> takes payments from other countries. We send them your email, order number, the
                items you are buying and the amount.
              </li>
              <li>
                <strong>The courier</strong> gets your name, address and phone number, so they can deliver. If you collect your order, no
                courier is involved. For parcels
                leaving Malaysia, customs also sees what is inside and its value.
              </li>
              <li><strong>Cloudflare</strong> runs our website, stores our data, protects the site and counts visits.</li>
              <li>
                <strong>WhatsApp</strong> carries your messages if you contact us there. <strong>17TRACK</strong> receives
                your tracking number if you use our tracking page. Both have their own privacy policies.
              </li>
              <li><strong>The authorities,</strong> only when the law requires it.</li>
            </ul>
            <p>
              Our shop data is stored in the Asia-Pacific region. Some of these companies also handle data in other
              countries.
            </p>
          </Section>

          <Section title="5. The members page">
            <p>
              Your profile is private unless you turn on “Show me on the members page” in your account. If you do, anyone
              can see your display name, when you joined, your member level, how many orders you have made, and the items
              and dates of your latest three. If you don’t choose a display name, your real name is shown. We never show
              your address, phone number, email or what you paid.
            </p>
            <p>You can turn it off again whenever you like. We may also take a profile off the page ourselves, for example if its name is offensive.</p>
          </Section>

          <Section title="6. How long we keep it">
            <ul>
              <li><strong>Orders:</strong> 7 years, for tax and business records.</li>
              <li>
                <strong>Your account:</strong> until you ask us to delete it. Your orders stay in our records, as above. We may keep a limited record for up to 2 years
                in case of a dispute.
              </li>
              <li><strong>Messages:</strong> up to 3 years.</li>
              <li><strong>Visit records:</strong> for the limited time Cloudflare keeps them.</li>
            </ul>
          </Section>

          <Section title="7. Cookies and storage in your browser">
            <p>We only use what the site needs. There are no advertising cookies.</p>
            <ul>
              <li>
                <strong>Signing in:</strong> v6_member_session and v6_member_name keep you signed in for up to 7 days.
                v6_admin_session is only for us.
              </li>
              <li>
                <strong>Security:</strong> Cloudflare may set cookies such as cf_clearance to tell people from bots.
              </li>
              <li>
                <strong>Your cart and currency</strong> are saved in your own browser, not in a cookie. You can clear them in
                your browser’s settings.
              </li>
              <li>
                <strong>Counting visits:</strong> we use Cloudflare Web Analytics to see page views and loading speed. It
                doesn’t use cookies or follow you to other sites.
              </li>
            </ul>
          </Section>

          <Section title="8. Keeping it safe">
            <p>
              The site uses an encrypted (HTTPS) connection. Only people who run the shop can open customer details, and
              they must sign in to do it. If your data is ever leaked in a way that could harm you, we will tell you and the
              authorities as the law requires.
            </p>
          </Section>

          <Section title="9. Your choices">
            <p>You can ask us to:</p>
            <ul>
              <li>show you the data we hold about you, or give you a copy</li>
              <li>correct it, though you can change your phone number and address in your account yourself</li>
              <li>delete your account, or stop using your data in a certain way</li>
              <li>pass your data to another company, where that is technically possible</li>
            </ul>
            <p>
              Write to us by email with the subject “PDPA data request”. The address is on our{" "}
              <TextLink href="/contact">contact page</TextLink>. We answer within 21 days, and may first check that it is
              really you. We may have to keep some records, such as orders, because the law says so.
            </p>
            <p>
              If you are not happy with our answer, you can complain to Malaysia’s Personal Data Protection Commissioner, or
              to the data protection authority where you live.
            </p>
          </Section>

          <Section title="10. Under 18">
            <p>Please ask a parent or guardian before you join, order or send us your details.</p>
          </Section>
        </>
      }
    />
  );
}
