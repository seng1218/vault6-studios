import p0 from "@/content/blog/starting-anime-figure-collection-malaysian-salary";
import p1 from "@/content/blog/where-to-buy-anime-figures-malaysia-singapore-safe";
import p2 from "@/content/blog/anime-figure-price-guide-malaysia-2026";
import p3 from "@/content/blog/how-to-verify-authentic-anime-figure-malaysia-singapore";
import p4 from "@/content/blog/best-anime-figure-brands-ringgit-banpresto-furyu-taito-kotobukiya-alter";
import p5 from "@/content/blog/buying-new-vs-used-anime-figures-malaysia-singapore";
import p6 from "@/content/blog/why-are-anime-figures-expensive-malaysia";
import p7 from "@/content/blog/misb-vs-bib-anime-figure-condition-grades";
import p8 from "@/content/blog/how-to-spot-bootleg-anime-figures-malaysia";

export type BlogCluster = "auth" | "budget" | "care" | "community";

export interface BlogPostMeta {
  title: string;
  description: string;
  publishedAt: string;
  month: number;
  cluster: BlogCluster;
  targetKeyword: string;
  intent: "High" | "Mid" | "Low";
  tags: string[];
  readingTime?: number;
  slug: string;
}

export interface BlogPost extends BlogPostMeta {
  /** Trusted, repo-authored HTML */
  html: string;
}

export const CLUSTER_LABELS: Record<BlogCluster, string> = {
  auth: "Authenticity",
  budget: "Budget & Pricing",
  care: "Care & Display",
  community: "Community",
};

const posts: BlogPost[] = [p0, p1, p2, p3, p4, p5, p6, p7, p8].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt)
);

export function getAllPosts(): BlogPostMeta[] {
  return posts.map((post) => {
    const meta: Partial<BlogPost> = { ...post };
    delete meta.html;
    return meta as BlogPostMeta;
  });
}

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getRelatedPosts(post: BlogPostMeta, limit = 3): BlogPostMeta[] {
  return getAllPosts()
    .filter((p) => p.cluster === post.cluster && p.slug !== post.slug)
    .slice(0, limit);
}
