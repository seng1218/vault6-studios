import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { fetchArtifactById } from "@/app/actions/artifact-actions";
import { isWatching } from "@/app/actions/member-actions";
import { Announcement } from "@/components/announcement";
import { pageOf, toFigure } from "@/lib/figures";
import { figureDescription, figureSchema, figureTitle, HIDDEN, jsonLd, pageMetadata } from "@/lib/seo";
import { ToyClient } from "./toy-client";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#432b80", colorScheme: "dark" };

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const res = await fetchArtifactById((await params).id);
  if (!res.success || !res.data) return { title: "Item not found | Vault 6 Studios", robots: HIDDEN };
  const toy = toFigure(res.data);
  return pageMetadata({ path: pageOf(toy), title: figureTitle(toy), description: figureDescription(toy), image: toy.photos[0] });
}

export default async function ToyPage({ params }: Props) {
  const { id } = await params;
  const [res, watching] = await Promise.all([fetchArtifactById(id), isWatching(id)]);
  if (!res.success || !res.data) notFound();

  const toy = toFigure(res.data);
  if (!toy.bts) redirect(pageOf(toy));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(figureSchema(toy))} />
      <Announcement bts />
      <ToyClient toy={toy} watching={watching} />
    </>
  );
}
