import { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchArtifactById } from "@/app/actions/artifact-actions";
import { toFigure } from "@/lib/figures";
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
    };
  }

  const artifact = toFigure(res.data);
  const description = `${artifact.series} Series. Made by ${artifact.maker}. Authenticated Japanese physical figurine - curated for serious collectors in Malaysia.`;

  return {
    title: `${artifact.name} | ${artifact.series} | Vault 6 Studios`,
    description,
    openGraph: {
      title: `${artifact.name} | Vault 6 Studios Malaysia`,
      description,
      images: [artifact.photos[0] ?? "/logo.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${artifact.name} | Vault 6 Studios Malaysia`,
      description,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const res = await fetchArtifactById(id);

  if (!res.success || !res.data) {
    notFound();
  }

  return <ArtifactClient figure={toFigure(res.data)} />;
}
