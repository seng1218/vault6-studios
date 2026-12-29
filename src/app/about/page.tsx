import { pageMetadata } from "@/lib/seo";
import { ADDRESS_LINE, COMPANY, EMAIL, PHONE } from "@/lib/store";
import { InfoPageTemplate, Section, TextLink } from "@/components/info-page-template";

export const metadata = pageMetadata({
  path: "/about",
  title: "About us",
  description: "Who we are: a small anime figure and BTS merch shop in Cheras, Malaysia. How we check and describe everything we sell.",
});

const DETAILS = [
  ["Company", COMPANY.name],
  ["Company number", COMPANY.number],
  ["Shop name", "Vault 6 Studios"],
  ["Opened", "2023"],
  ["Address", `${ADDRESS_LINE}, Malaysia`],
  ["WhatsApp", PHONE.shown],
  ["Email", EMAIL],
  ["Payment", "Razorpay Curlec in Malaysia, Stripe elsewhere"],
];

export default function AboutPage() {
  return (
    <InfoPageTemplate
      title="About us"
      subtitle="A small shop in Cheras, open since 2023"
      content={
        <>
          <Section title="Who we are">
            <p>
              Vault 6 Studios is a small shop for anime figures and official BTS merchandise. We’re in Cheras, Malaysia,
              and we sell here on our website too. The company behind it is {COMPANY.name}
            </p>
            <p>
              You can <TextLink href="/visit">come and see everything in person</TextLink> before you buy.
            </p>
          </Section>

          <Section title="What we sell">
            <p>
              <strong>Anime figures, new and preloved.</strong> They come from makers such as Taito, FuRyu, Banpresto,
              Kotobukiya, Alter and Good Smile Company. Most are the only one we have. A preloved figure has had an owner
              before you. We check her the same way as a new one, and describe her condition on her page.
            </p>
            <p>
              <strong>Official BTS merchandise.</strong> Plushies, chibi figures and keychains, in our own photos and with
              their real size.
            </p>
            <p>
              We’re an independent shop. We’re not an authorised distributor of any figure maker, and we’re not connected
              with BTS or their company. Characters and names belong to their owners. We use them only to say what each item
              is.
            </p>
          </Section>

          <Section title="Genuine, and honestly described">
            <p>
              <strong>We do not sell bootlegs.</strong> We check the maker’s seals, markings and packaging before we list
              anything.
            </p>
            <p>
              Each figure’s page gives the condition of her box. MISB means the factory seal has never been broken. BIB
              means the box has been opened and the figure put back. If you’ll see wear on an opened or preloved figure, we
              say so before you buy.
            </p>
            <p>Pre-orders come to us from overseas after you order. We check each one when it arrives, before we post it to you.</p>
            <p>If you’d like more photos before you decide, just ask.</p>
          </Section>

          <Section title="Company details">
            <dl className="space-y-3">
              {DETAILS.map(([name, value]) => (
                <div key={name} className="flex flex-wrap gap-x-4">
                  <dt className="font-bold w-40 shrink-0">{name}</dt>
                  <dd className="text-foreground min-w-0 break-words">{value}</dd>
                </div>
              ))}
            </dl>
            <p>
              Your rights and our promises are in our <TextLink href="/terms">terms</TextLink>,{" "}
              <TextLink href="/return-policy">returns</TextLink>, <TextLink href="/shipping">delivery</TextLink>,{" "}
              <TextLink href="/payment-policy">payment</TextLink> and <TextLink href="/privacy-policy">privacy</TextLink> pages.
            </p>
          </Section>
        </>
      }
    />
  );
}
