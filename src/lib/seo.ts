import type { Metadata } from "next";
import type { Figure } from "@/lib/figures";

export const SITE = "https://www.vault6studios.com";
const SHARE_IMAGE = { url: "/share.jpg", width: 1200, height: 630, alt: "The Vault 6 claw machine, full of boxed anime figures" };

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

export function figureTitle(f: Figure): string {
  return `${f.name}${f.version && ` (${f.version})`} figure, ${f.series}`;
}

export function figureDescription(f: Figure): string {
  const state = f.sold ? "Sold, but we can look for another." : f.preorder ? "Open for pre-order." : "In stock in Malaysia.";
  return [`${f.name} from ${f.series}${f.line && `, ${f.line}`}. Genuine figure by ${f.maker}.`, state, "Checked by hand before we list it."].join(" ");
}

export function figureSchema(f: Figure): object {
  const url = `${SITE}/collection/${f.id}`;
  const price = parseFloat(f.price.replace(/[^0-9.]/g, ""));
  const crumbs = [["Home", SITE], ["Figures", `${SITE}/collection`], [f.name, url]];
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
        brand: { "@type": "Brand", name: f.maker },
        ...(price > 0 && {
          offers: {
            "@type": "Offer",
            url,
            price: price.toFixed(2),
            priceCurrency: "MYR",
            availability: `https://schema.org/${f.sold ? "SoldOut" : f.preorder ? "PreOrder" : "InStock"}`,
            // An opened box is not claimed as new
            ...(f.condition === "MISB" && { itemCondition: "https://schema.org/NewCondition" }),
            seller: { "@id": `${SITE}/#organization` },
          },
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
      },
    ],
  };
}
