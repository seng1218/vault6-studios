import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getAllPosts } from "@/lib/blog";
import { ClusterFilter } from "./cluster-filter";

export const metadata: Metadata = {
  title: "Anime Figure Blog | Vault 6 Studios",
  description:
    "Collector guides, condition grading intel, and buying resources for anime figure collectors in Malaysia and Southeast Asia.",
  openGraph: {
    title: "Anime Figure Blog | Vault 6 Studios Malaysia",
    description:
      "Collector guides, condition grading intel, and buying resources for anime figure collectors in Malaysia.",
  },
  // The live page wrongly inherited the homepage canonical, which tells search engines to skip /blog
  alternates: { canonical: "https://www.vault6studios.com/blog" },
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-28 md:pt-40 pb-20 px-4 md:px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-v6-accent/10 border border-v6-accent/20">
              <div className="w-1.5 h-1.5 rounded-full bg-v6-accent animate-pulse" />
              <span className="text-[8px] font-black v6-accent-text uppercase tracking-[0.3em]">Field Intelligence</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black italic uppercase tracking-tighter">
              Vault<span className="v6-accent-text"> Intel</span><span className="v6-accent-text">.</span>
            </h1>
            <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] opacity-30 max-w-lg leading-relaxed">
              {"// Authenticating guides, condition grading intel, and collector resources for the Malaysian market."}
            </p>
          </div>
          <ClusterFilter posts={getAllPosts()} />
        </div>
      </div>
      <Footer />
    </main>
  );
}
