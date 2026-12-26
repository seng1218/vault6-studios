import { BtsSignLine } from "@/components/bts-sign";
import { Announcement } from "@/components/announcement";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { GashaponMachine } from "@/components/gashapon-machine";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { gashaponLineup, toFigure } from "@/lib/figures";
import { readSign, signPicture } from "@/lib/bts-sign";
import { readSetting } from "@/lib/settings";
import { festivalOn } from "@/lib/festivals";
import "./bts/bts.css";

// The gashapon only holds ready-stock figures, so it is built on every visit
export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMetadata({
    path: "/",
    title: "Anime figures in Malaysia",
    description: "Genuine anime figures from Hololive, Re:Zero, Nikke and more, checked by hand in Malaysia. Free delivery in Malaysia from RM 100.",
  }),
  title: "Vault 6 Studios | Genuine anime figures in Malaysia",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What does Vault 6 Studios sell?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Genuine anime figures for collectors in Malaysia: scale figures and prize figures from Japanese makers such as Banpresto, FuRyu and Taito. We check every figure by hand before we list it."
      }
    },
    {
      "@type": "Question",
      "name": "Does Vault 6 Studios offer free shipping?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We offer free shipping on Malaysian orders RM100 and above, and Singaporean orders RM400 and above."
      }
    },
    {
      "@type": "Question",
      "name": "Are the figures genuine?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We do not sell bootlegs. We sell new and preloved figures, check each one for the maker’s seals and markings, and give the condition of the box (MISB or BIB) on her page."
      }
    },
    {
      "@type": "Question",
      "name": "What does BIB and MISB mean?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "MISB stands for Mint in Sealed Box (factory sealed). BIB stands for Back in Box (previously opened for inspection or display)."
      }
    },
    {
      "@type": "Question",
      "name": "How do I pay?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We accept credit and debit cards. Malaysian orders can also pay by FPX or e-wallet. Payments are handled securely by Razorpay Curlec for Malaysia and by Stripe for all other countries."
      }
    }
  ]
};

export default async function Home() {
  const [res, saved] = await Promise.all([fetchArtifacts(), readSetting("bts-sign").catch(() => undefined)]);
  const figures = (res.data ?? []).map(toFigure);
  const sign = readSign(saved);
  return (
    <>
      <Announcement />
      <main className="shop">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema)} />
        <Header />
        <GashaponMachine figures={gashaponLineup(figures)} festival={festivalOn(new Date())} />
        {!sign.hidden && figures.some((f) => f.bts && !f.sold) && <BtsSignLine sign={sign} picture={signPicture(sign, figures)} />}
        <Footer />
      </main>
    </>
  );
}
