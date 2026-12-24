import { pageMetadata } from "@/lib/seo";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export const metadata = pageMetadata({
  path: "/kits",
  title: "3D printed kits, coming soon",
  description:
    "Custom head sculpts, kitbash parts and print-ready 3D files from Vault 6 Studios. Coming soon.",
});

const ASK = `https://wa.me/60103581396?text=${encodeURIComponent("Hi Vault 6, please tell me when the 3D kits are ready.")}`;

export default function KitsPage() {
  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title">Some assembly required</h1>
        <p style={{ margin: "20px 0 26px", maxWidth: "36em", fontSize: 19 }}>
          We’re working on 3D kits: custom head sculpts, kitbash parts and files you can print yourself. They aren’t ready yet.
        </p>
        <a className="btn" href={ASK} target="_blank" rel="noopener noreferrer">Tell me when they’re ready</a>
      </div>
      <Footer />
    </main>
  );
}
