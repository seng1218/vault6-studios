import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { jsonLd, pageMetadata, postSchema } from "@/lib/seo";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CLUSTER_LABELS, getAllPosts, getPost, getRelatedPosts } from "@/lib/blog";

interface Props {
  params: Promise<{ slug: string }>;
}

const badge = "text-sm font-bold px-2.5 py-0.5 rounded border border-foreground/20";

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};

  const page = pageMetadata({ path: `/blog/${post.slug}`, title: post.title, description: post.description });
  return { ...page, openGraph: { ...page.openGraph, type: "article", publishedTime: post.publishedAt, tags: post.tags } };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);

  return (
    <main className="shop">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(postSchema(post))} />
      <Header />
      <div className="fill gutter pt-12 md:pt-14 pb-20">
        <div className="max-w-2xl mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold opacity-85 hover:opacity-100 transition-all mb-10"
          >
            <ArrowLeft size={14} />
            All notes
          </Link>

          <div className="space-y-5 mb-12 pb-12 border-b border-foreground/15">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${badge} bg-foreground/10`}>{CLUSTER_LABELS[post.cluster]}</span>
              {post.tags.map((tag) => (
                <span key={tag} className={`${badge} opacity-80`}>{tag}</span>
              ))}
            </div>
            <h1 className="text-6xl md:text-7xl leading-[.92]">{post.title}</h1>
            <p className="note text-xl opacity-90 leading-relaxed">{post.description}</p>
            <div className="flex items-center gap-4 text-sm font-bold opacity-85">
              <span>{new Date(post.publishedAt).toLocaleDateString("en-MY", { year: "numeric", month: "long", day: "numeric" })}</span>
              {post.readingTime && <span>· {post.readingTime} min read</span>}
              <span>· Vault 6 Studios</span>
            </div>
          </div>

          <article className="prose-vault6" dangerouslySetInnerHTML={{ __html: post.html }} />

          {related.length > 0 && (
            <div className="mt-16 pt-12 border-t border-foreground/15 space-y-6">
              <div className="space-y-1">
                <p className="note text-base opacity-85">Keep reading</p>
                <h3 className="text-3xl md:text-4xl leading-tight">
                  More like this
                </h3>
              </div>
              <div className="space-y-0 border-t border-foreground/15">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    className="group flex items-center justify-between gap-4 py-5 border-b border-foreground/15 hover:bg-foreground/[0.03] transition-colors px-2 -mx-2 rounded"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="text-sm font-bold opacity-85">
                        {new Date(item.publishedAt).toLocaleDateString("en-MY", { year: "numeric", month: "short" })}
                        {item.readingTime ? ` · ${item.readingTime} min` : ""}
                      </p>
                      <h4 className="text-base font-bold group-hover:text-white transition-colors leading-tight line-clamp-2">
                        {item.title}
                      </h4>
                    </div>
                    <div className="shrink-0 w-9 h-9 rounded border border-foreground/20 flex items-center justify-center group-hover:bg-foreground group-hover:border-foreground group-hover:text-background transition-all">
                      <ArrowUpRight size={15} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-16 pt-12 border-t border-foreground/15">
            <div className="p-8 rounded border border-foreground/20 space-y-4" style={{ background: "var(--v6-wine)" }}>
              <p className="note text-base opacity-85">One of each, checked by hand</p>
              <h3 className="text-3xl md:text-4xl leading-tight">
                See who is standing in the cabinet
              </h3>
              <p className="text-base opacity-90 leading-relaxed">
                Every figure is genuine, photographed on our own shelf, and graded MISB or BIB before we list her. Free delivery in Malaysia from RM 100.
              </p>
              <Link prefetch={false} href="/collection" className="btn">
                Visit the cabinet
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
