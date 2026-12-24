import React from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

interface InfoPageProps {
  title: string;
  subtitle: string;
  content: React.ReactNode;
}

export function InfoPageTemplate({ title, subtitle, content }: InfoPageProps) {
  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 64 }}>
        <h1 className="display big-title">{title}</h1>
        <p style={{ margin: "16px 0 44px" }}>{subtitle}</p>
        <div style={{ maxWidth: 800 }}>{content}</div>
      </div>
      <Footer />
    </main>
  );
}

/** One numbered part of a policy page */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-foreground/10 pb-10 mb-10">
      <h2 className="text-4xl md:text-5xl leading-none v6-accent-text mb-4">{title}</h2>
      <div className="space-y-4 text-foreground/85 text-base leading-relaxed [&_strong]:text-foreground [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li]:mb-2">{children}</div>
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="text-v6-accent underline hover:text-foreground transition-colors">{children}</Link>;
}

export const POLICIES_UPDATED = "Updated 24 December 2026";

/** The terms promise 14 days’ notice of changes, so older promises stay good until then */
export function ChangeNotice() {
  return (
    <p className="mb-10">
      We rewrote this page on 24 December 2026. If a change is worse for you than what this page said before, it only
      applies to orders placed from 8 January 2027.
    </p>
  );
}
