import type { Viewport } from "next";
import { Suspense } from "react";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { Announcement } from "@/components/announcement";
import { deliveryPricesForPage } from "@/lib/settings";
import { toFigure } from "@/lib/figures";
import { jsonLd, pageMetadata, SITE } from "@/lib/seo";
import { BtsClient } from "./bts-client";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#432b80", colorScheme: "dark" };

const TITLE = "Official BTS plushies, chibi figures and keychains in Malaysia";

export const metadata = pageMetadata({
  path: "/bts",
  title: TITLE,
  description: "Official BTS merchandise in Malaysia: plushies, chibi figures and keychains, with the real size and our own photos. Free delivery in Malaysia from RM 100.",
});

export default async function BtsPage() {
  const [res, prices] = await Promise.all([fetchArtifacts(), deliveryPricesForPage()]);
  const toys = (res.data ?? []).map(toFigure).filter((f) => f.bts);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    url: `${SITE}/bts`,
    isPartOf: { "@id": `${SITE}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: toys.length,
      itemListElement: toys.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}/bts/${t.id}` })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <Announcement bts />
      <Suspense><BtsClient toys={toys} prices={prices} /></Suspense>
    </>
  );
}
