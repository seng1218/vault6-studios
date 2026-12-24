import type { Metadata } from "next";
import { HIDDEN } from "@/lib/seo";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { toFigure } from "@/lib/figures";
import { CheckoutClient } from "./checkout-client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your cart | Vault 6 Studios", robots: HIDDEN };

export default async function CheckoutPage() {
  const res = await fetchArtifacts();
  return <CheckoutClient figures={(res.data ?? []).map(toFigure)} overseas={process.env.STRIPE_PAUSED !== "true"} />;
}
