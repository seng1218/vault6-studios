import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { HIDDEN } from "@/lib/seo";

export const metadata: Metadata = { title: "Page not found | Vault 6 Studios", robots: HIDDEN };

export default function NotFound() {
  return (
    <main className="shop">
      <Header />
      <div className="fill">
        <div className="gutter" style={{ paddingTop: 30, paddingBottom: 40 }}>
          <h1 className="display big-title" style={{ textWrap: "balance" }}>Nobody’s on this shelf</h1>
          <p style={{ margin: "20px 0 24px", maxWidth: "34em", fontSize: 19, textWrap: "balance" }}>
            We couldn’t find that page. The link may be old, or the address may have a typo.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link prefetch={false} href="/collection" className="btn">See who’s in the cabinet</Link>
            <Link prefetch={false} href="/" className="btn-line">Go to the home page</Link>
          </div>
        </div>
        <div className="empty-shelf lit">
          <div><div className="beam" /><p className="note">We left the light on.</p></div>
        </div>
        <div className="shelf-edge" />
      </div>
      <Footer />
    </main>
  );
}
