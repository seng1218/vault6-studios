import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ClawMachine } from "@/components/claw-machine";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { clawLineup, toFigure } from "@/lib/figures";

// The machine only holds figures in stock, so it is built on every visit
export const dynamic = "force-dynamic";

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What does Vault 6 Studios sell?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Vault 6 Studios specialises in authenticated anime figures for collectors in Malaysia and Singapore. We stock scale figures, prize figures, and curated artifacts. Every item is hand-inspected for authenticity and condition grading before deployment."
      }
    },
    {
      "@type": "Question",
      "name": "Does Vault 6 Studios offer free shipping?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We offer free shipping on Malaysian orders RM100 and above, and Singaporean orders RM400 and above. We utilize a secure logistics corridor to ensure safe regional deployment."
      }
    },
    {
      "@type": "Question",
      "name": "Are the figures genuine?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Correct. Every figure is physically verified via manufacturer holographic seals and registration markers. We provide transparent condition reporting (MISB or BIB) for every artifact in our vault."
      }
    },
    {
      "@type": "Question",
      "name": "What does BIB and MISB mean?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "MISB stands for Mint in Sealed Box (factory sealed). BIB stands for Back in Box (previously opened for inspection or display). We provide accurate condition assessments so collectors know exactly what they are acquiring."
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
  return (
    <main className="shop">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <Header />
      <ClawMachine figures={clawLineup((res.data ?? []).map(toFigure))} />
      <Footer />
    </main>
  );
}
