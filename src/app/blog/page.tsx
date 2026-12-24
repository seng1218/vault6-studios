import { pageMetadata } from "@/lib/seo";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getAllPosts } from "@/lib/blog";
import { ClusterFilter } from "./cluster-filter";

export const metadata = pageMetadata({
  path: "/blog",
  title: "Anime Figure Blog",
  description:
    "Collector guides, condition grading intel, and buying resources for anime figure collectors in Malaysia and Southeast Asia.",
});

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-12 md:pt-14 pb-20 px-4 md:px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-v6-accent/10 border border-v6-accent/20">
              <span className="text-sm font-bold v6-accent-text">For collectors</span>
            </div>
            <h1 className="text-6xl md:text-8xl leading-[.92]">
              Notes from the cabinet
            </h1>
            <p className="text-base opacity-85 max-w-lg leading-relaxed">
              {"How to spot a fake, what a fair price looks like, and how to look after her once she’s home."}
            </p>
          </div>
          <ClusterFilter posts={getAllPosts()} />
        </div>
      </div>
      <Footer />
    </main>
  );
}
