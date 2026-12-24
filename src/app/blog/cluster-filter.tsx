"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogCluster, BlogPostMeta } from "@/lib/blog";

const LABELS: Record<BlogCluster, string> = {
  auth: "Authenticity",
  budget: "Budget & Pricing",
  care: "Care & Display",
  community: "Community",
};

export function ClusterFilter({ posts }: { posts: BlogPostMeta[] }) {
  const [active, setActive] = useState<BlogCluster | "all">("all");
  const clusters = Array.from(new Set(posts.map((p) => p.cluster)));
  const visible = active === "all" ? posts : posts.filter((p) => p.cluster === active);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActive("all")}
          className={`text-sm font-bold px-3 py-1.5 rounded border transition-all ${active === "all" ? "bg-v6-accent text-background border-v6-accent" : "border-foreground/20 opacity-85 hover:opacity-100"}`}
        >
          All
        </button>
        {clusters.map((cluster) => (
          <button
            key={cluster}
            onClick={() => setActive(cluster)}
            className={`text-sm font-bold px-3 py-1.5 rounded border transition-all ${active === cluster ? "bg-v6-accent text-background border-v6-accent" : "border-foreground/20 opacity-85 hover:opacity-100"}`}
          >
            {LABELS[cluster]}
          </button>
        ))}
      </div>

      <div className="space-y-0 border-t border-foreground/10">
        {visible.length === 0 && (
          <p className="py-20 text-center text-sm font-bold opacity-85">
            Nothing here yet.
          </p>
        )}
        {visible.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex items-start justify-between gap-6 py-8 border-b border-foreground/10 hover:bg-foreground/[0.02] transition-colors px-2 -mx-2 rounded"
          >
            <div className="space-y-3 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold px-2 py-0.5 rounded bg-v6-accent/10 v6-accent-text">
                  {LABELS[post.cluster]}
                </span>
                <span className="text-sm font-bold opacity-85">
                  {new Date(post.publishedAt).toLocaleDateString("en-MY", { year: "numeric", month: "short", day: "numeric" })}
                  {post.readingTime ? ` · ${post.readingTime} min read` : ""}
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl leading-none group-hover:v6-accent-text transition-colors">
                {post.title}
              </h2>
              <p className="text-base opacity-85 leading-relaxed max-w-2xl">{post.description}</p>
            </div>
            <div className="shrink-0 w-10 h-10 rounded border border-foreground/10 flex items-center justify-center group-hover:bg-v6-accent group-hover:border-v6-accent group-hover:text-background transition-all mt-1">
              <ArrowUpRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
