import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { toFigure } from "@/lib/figures";
import { CollectionClient } from "./collection-client";

export const dynamic = "force-dynamic";

export default async function CollectionPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [res, { q }] = await Promise.all([fetchArtifacts(), searchParams]);
  return <CollectionClient figures={(res.data ?? []).map(toFigure)} initialQuery={typeof q === "string" ? q : ""} />;
}
