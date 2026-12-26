/* eslint-disable @next/next/no-img-element -- the shop's own photos */
import Link from "next/link";
import { Announcement } from "@/components/announcement";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { GashaponMachine } from "@/components/gashapon-machine";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { gashaponLineup, toFigure } from "@/lib/figures";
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
  const res = await fetchArtifacts();
  const figures = (res.data ?? []).map(toFigure);
  // The newest BTS item in stock stands beside the sign, best with its cut-out
  const toys = figures.filter((f) => f.bts && !f.sold), newest = toys.find((f) => f.cut) ?? toys[0];
  return (
    <>
      <Announcement />
      <main className="shop">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema)} />
        <Header />
        <GashaponMachine figures={gashaponLineup(figures)} festival={festivalOn(new Date())} />
        {newest && (
          <Link prefetch={false} href="/bts" className="bts-sign gutter">
            {newest.cut && <img src={newest.cut.src} alt="" width={newest.cut.w} height={newest.cut.h} loading="lazy" />}
            <span className="bts-sign-text">
              <span className="note">There’s a BTS corner now.</span>
              <span>Plushies, chibi figures and keychains</span>
            </span>
            <span className="text-link">Have a look</span>
          </Link>
        )}
        <Footer />
      </main>
    </>
  );
}
