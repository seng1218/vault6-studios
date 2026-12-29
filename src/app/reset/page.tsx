import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { HIDDEN } from "@/lib/seo";
import { ResetForm } from "./reset-form";

export const metadata = { title: "Choose a new password | Vault 6 Studios", robots: HIDDEN, referrer: "no-referrer" as const };

export default function ResetPage() {
  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title" style={{ marginBottom: 34 }}>Choose a new password</h1>
        <ResetForm />
      </div>
      <Footer />
    </main>
  );
}
