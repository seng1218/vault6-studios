import type { Metadata } from "next";
import { headers } from "next/headers";
import { HIDDEN } from "@/lib/seo";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { getMemberSession } from "@/app/actions/member-actions";
import { Announcement } from "@/components/announcement";
import { toFigure } from "@/lib/figures";
import { deliveryPricesNow, dhlChange } from "@/lib/settings";
import { CheckoutClient } from "./checkout-client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your cart | Vault 6 Studios", robots: HIDDEN };

export default async function CheckoutPage() {
  const [res, member, prices, change, visit] = await Promise.all([fetchArtifacts(), getMemberSession(), deliveryPricesNow(), dhlChange(), headers()]);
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
        dhl={change}
        from={visit.get("cf-ipcountry") ?? "MY"}
        figures={(res.data ?? []).map(toFigure)}
        overseas={process.env.STRIPE_PAUSED !== "true"}
        initialMember={initialMember}
      />
    </>
  );
}
