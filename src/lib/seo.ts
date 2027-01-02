import type { Metadata } from "next";
import type { BlogPostMeta } from "@/lib/blog";
import { BTS_KINDS, EVERYONE } from "./bts.ts";
import { pageOf, type Figure } from "./figures.ts";

export const SITE = "https://www.vault6studios.com";
const SHARE_IMAGE = { url: "/share.jpg", width: 1200, height: 630, alt: "The Vault 6 gashapon machine, filled with mystery ready-stock anime figures" };

interface Page {
  /** Address of the page itself. Without it search engines are told the page is a copy of another. */
  path: string;
  title: string;
  description: string;
  image?: string;
}

export function pageMetadata({ path, title, description, image }: Page): Metadata {
  const images = [image ?? SHARE_IMAGE];
  return {
    title: `${title} | Vault 6 Studios`,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", siteName: "Vault 6 Studios", locale: "en_MY", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** For pages with nothing to find in a search, such as the cart */
export const HIDDEN: Metadata["robots"] = { index: false, follow: true };

/** JSON for a script tag. A listing's text cannot close the tag. */
export function jsonLd(data: object): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

const CONDITIONS: Record<string, string> = { MISB: "NewCondition", BIB: "UsedCondition" };
// BTS items say it in words, such as "New with tag"
const stateOf = (condition: string) => CONDITIONS[condition] ?? (/^new\b/i.test(condition) ? "NewCondition" : /^preloved\b/i.test(condition) ? "UsedCondition" : undefined);
const toyName = (f: Figure) => `BTS ${BTS_KINDS[f.bts!].one.toLowerCase()}`;

function breadcrumbs(...pages: [name: string, path: string][]): object {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", ""], ...pages].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
  };
}

export function figureTitle(f: Figure): string {
  if (f.bts) return `${f.name}, official ${toyName(f)}, ${f.series === EVERYONE ? "all seven members" : f.series}`;
  return `${f.name}${f.version && ` (${f.version})`} figure, ${f.series}`;
}

export function figureDescription(f: Figure): string {
  const state = f.sold ? "Sold, but we can look for another." : f.preorder ? "Open for pre-order." : "In stock in Malaysia.";
  if (f.bts) return [`Official ${toyName(f)}: ${f.name}, ${f.series}${f.cm ? `, ${f.cm} cm tall` : ""}.`, f.condition && `${f.condition}.`, state, "Our own photos."].filter(Boolean).join(" ");
  return [`${f.name} from ${f.series}${f.line && `, ${f.line}`}. Genuine figure by ${f.maker}.`, state, `Checked by hand before we ${f.preorder ? "post" : "list"} it.`].join(" ");
}

export function figureSchema(f: Figure): object {
  const url = SITE + pageOf(f);
  const price = parseFloat(f.price.replace(/[^0-9.]/g, ""));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: figureTitle(f),
        description: figureDescription(f),
        sku: f.code,
        url,
        image: f.photos.map((p) => new URL(p, SITE).href),
        brand: { "@type": "Brand", name: f.bts ? "BTS" : f.maker },
        ...(price > 0 && {
          offers: {
            "@type": "Offer",
            url,
            price: price.toFixed(2),
            priceCurrency: "MYR",
            ...(f.tag?.was && { priceValidUntil: f.tag.until }),
            availability: `https://schema.org/${f.sold ? "SoldOut" : f.preorder ? "PreOrder" : "InStock"}`,
            // An opened box counts as used, even if nobody has owned her before
            ...(stateOf(f.condition) && { itemCondition: `https://schema.org/${stateOf(f.condition)}` }),
            seller: { "@id": `${SITE}/#organization` },
          },
        }),
      },
      breadcrumbs(f.bts ? ["BTS", "/bts"] : ["Figures", "/collection"], [f.name, pageOf(f)]),
    ],
  };
}

export function postSchema(post: BlogPostMeta): object {
  const url = `${SITE}/blog/${post.slug}`;
  const shop = { "@id": `${SITE}/#organization` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        image: `${SITE}${SHARE_IMAGE.url}`,
        datePublished: post.publishedAt,
        keywords: post.tags.join(", "),
        author: shop,
        publisher: shop,
      },
      breadcrumbs(["Blog", "/blog"], [post.title, `/blog/${post.slug}`]),
    ],
  };
}
