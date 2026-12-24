import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { CollectionClient } from "./collection-client";

export const dynamic = "force-dynamic";

export default async function CollectionPage() {
  const res = await fetchArtifacts();
  return <CollectionClient initialArtifacts={res.success && res.data ? res.data : []} />;
}
