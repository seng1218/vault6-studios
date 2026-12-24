import React from "react";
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
