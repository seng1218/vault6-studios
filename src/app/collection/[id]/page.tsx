import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { fetchArtifactById, fetchArtifacts } from "@/app/actions/artifact-actions";
import { isWatching } from "@/app/actions/member-actions";
import { Announcement } from "@/components/announcement";
import { pageOf, similarTo, toFigure } from "@/lib/figures";
import { figureDescription, figureSchema, figureTitle, HIDDEN, jsonLd, pageMetadata } from "@/lib/seo";
import ArtifactClient from "./artifact-client";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const res = await fetchArtifactById(id);
  
  if (!res.success || !res.data) {
    return {
      title: "Figure not found | Vault 6 Studios",
      robots: HIDDEN,
    };
  }

  const figure = toFigure(res.data);
  return pageMetadata({
    path: pageOf(figure),
    title: figureTitle(figure),
    description: figureDescription(figure),
    image: figure.photos[0],
  });
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const [res, watching] = await Promise.all([fetchArtifactById(id), isWatching(id)]);

  if (!res.success || !res.data) {
    notFound();
  }

  const figure = toFigure(res.data);
  if (figure.bts) redirect(pageOf(figure));
  const similar = figure.sold ? similarTo(figure, ((await fetchArtifacts()).data ?? []).map(toFigure)) : [];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(figureSchema(figure))} />
      <Announcement />
      <ArtifactClient figure={figure} watching={watching} similar={similar} />
    </>
  );
}
