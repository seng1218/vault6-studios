import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CLUSTER_LABELS, getAllPosts, getPost, getRelatedPosts } from "@/lib/blog";

interface Props {
  params: Promise<{ slug: string }>;
}

const badge = "text-sm font-bold px-2 py-0.5 rounded";

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};

  const title = `${post.title} | Vault 6 Studios`;
  return {
    title,
    description: post.description,
    openGraph: {
      title: `${title} Malaysia`,
      description: post.description,
      type: "article",
      publishedTime: post.publishedAt,
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title, description: post.description },
    alternates: { canonical: `https://www.vault6studios.com/blog/${post.slug}` },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <div className="flex-1 pt-12 md:pt-14 pb-20 px-4 md:px-6">
        <div className="max-w-2xl mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold opacity-85 hover:opacity-100 hover:v6-accent-text transition-all mb-12"
          >
            <ArrowLeft size={12} />
            All posts
          </Link>

          <div className="space-y-5 mb-12 pb-12 border-b border-foreground/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${badge} bg-v6-accent/10 v6-accent-text`}>{CLUSTER_LABELS[post.cluster]}</span>
              {post.tags.map((tag) => (
                <span key={tag} className={`${badge} bg-foreground/5 opacity-85`}>{tag}</span>
              ))}
            </div>
            <h1 className="text-6xl md:text-8xl leading-[.92]">{post.title}</h1>
            <p className="text-base opacity-85 leading-relaxed">{post.description}</p>
            <div className="flex items-center gap-4 text-sm font-bold opacity-85">
              <span>{new Date(post.publishedAt).toLocaleDateString("en-MY", { year: "numeric", month: "long", day: "numeric" })}</span>
              {post.readingTime && <span>· {post.readingTime} min read</span>}
              <span>· Vault 6 Studios</span>
            </div>
          </div>

          <article className="prose-vault6" dangerouslySetInnerHTML={{ __html: post.html }} />

          {related.length > 0 && (
            <div className="mt-16 pt-12 border-t border-foreground/10 space-y-6">
              <div className="space-y-1">
                <p className="text-sm font-bold opacity-85">Keep reading</p>
                <h3 className="text-2xl md:text-3xl leading-tight">
                  More like this
                </h3>
              </div>
              <div className="space-y-0 border-t border-foreground/10">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    className="group flex items-center justify-between gap-4 py-5 border-b border-foreground/10 hover:bg-foreground/[0.02] transition-colors px-2 -mx-2 rounded"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="text-sm font-bold opacity-85">
                        {new Date(item.publishedAt).toLocaleDateString("en-MY", { year: "numeric", month: "short" })}
                        {item.readingTime ? ` · ${item.readingTime} min` : ""}
                      </p>
                      <h4 className="text-base font-bold group-hover:v6-accent-text transition-colors leading-tight line-clamp-2">
                        {item.title}
                      </h4>
                    </div>
                    <div className="shrink-0 w-8 h-8 rounded border border-foreground/10 flex items-center justify-center group-hover:bg-v6-accent group-hover:border-v6-accent group-hover:text-background transition-all">
                      <ArrowUpRight size={14} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-16 pt-12 border-t border-foreground/10">
            <div className="p-8 rounded border border-foreground/10 bg-foreground/[0.02] space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-v6-accent/10 border border-v6-accent/20">
                <span className="text-sm font-bold v6-accent-text">Authenticated Collection</span>
              </div>
              <h3 className="text-2xl md:text-3xl leading-tight">
                Every piece hand-inspected
              </h3>
              <p className="text-base opacity-85 leading-relaxed">
                All figures in the Vault 6 Studios collection are physically verified for authenticity and graded for condition before listing. MISB and BIB rated.
              </p>
              <Link
                href="/collection"
                className="inline-flex items-center gap-3 px-5 py-3 rounded bg-v6-accent text-background text-sm font-bold hover:opacity-90 transition-all"
              >
                Browse Collection
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
