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
    <main className="shop">
      <Header />
      <div className="fill gutter pt-12 md:pt-14 pb-20">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-4">
            <p className="note text-base opacity-85">For collectors</p>
            <h1 className="display big-title">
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
