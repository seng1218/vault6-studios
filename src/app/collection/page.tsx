import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { Announcement } from "@/components/announcement";
import { toFigure } from "@/lib/figures";
import { jsonLd, pageMetadata, SITE } from "@/lib/seo";
import { CollectionClient } from "./collection-client";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/collection",
  title: "Anime and waifu figures for sale in Malaysia",
  description: "Every anime figure we have in Malaysia right now, checked by hand: Hololive, Re:Zero, Nikke, Date A Live and more. Free delivery in Malaysia from RM 100.",
});

export default async function CollectionPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [res, { q }] = await Promise.all([fetchArtifacts(), searchParams]);
  const figures = (res.data ?? []).map(toFigure).filter((f) => !f.bts);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Anime and waifu figures for sale in Malaysia",
    url: `${SITE}/collection`,
    isPartOf: { "@id": `${SITE}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: figures.length,
      itemListElement: figures.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: `${SITE}/collection/${f.id}` })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <Announcement />
      <CollectionClient figures={figures} initialQuery={typeof q === "string" ? q : ""} />
    </>
  );
}
