import type { Metadata } from "next";
import { HIDDEN } from "@/lib/seo";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { getMemberSession } from "@/app/actions/member-actions";
import { Announcement } from "@/components/announcement";
import { toFigure } from "@/lib/figures";
import { deliveryPricesForPage } from "@/lib/settings";
import { CheckoutClient } from "./checkout-client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your cart | Vault 6 Studios", robots: HIDDEN };

export default async function CheckoutPage() {
  const [res, member, prices] = await Promise.all([fetchArtifacts(), getMemberSession(), deliveryPricesForPage()]);
  const initialMember = member
    ? {
        name: member.name ?? "",
        email: member.email ?? "",
        phone: member.phone ?? "",
        address: member.address ?? "",
        zip: member.zip ?? "",
        city: member.city ?? "",
        state: member.state ?? "",
      }
    : null;
  return (
    <>
      <Announcement />
      <CheckoutClient
        prices={prices}
        figures={(res.data ?? []).map(toFigure)}
        overseas={process.env.STRIPE_PAUSED !== "true"}
        initialMember={initialMember}
      />
    </>
  );
}
