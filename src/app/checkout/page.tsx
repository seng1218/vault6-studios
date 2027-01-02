import type { Metadata } from "next";
import { headers } from "next/headers";
import { HIDDEN } from "@/lib/seo";
import { fetchArtifacts } from "@/app/actions/artifact-actions";
import { getMemberSession } from "@/app/actions/member-actions";
import { Announcement } from "@/components/announcement";
import { toFigure } from "@/lib/figures";
import { autoVouchers, deliveryPricesNow, dhlChange, openingHours } from "@/lib/settings";
import { findVouchers } from "@/lib/voucher-records";
import { offerText } from "@/lib/vouchers";
import { awayText, spanText } from "@/lib/store";
import { CheckoutClient } from "./checkout-client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your cart | Vault 6 Studios", robots: HIDDEN };

export default async function CheckoutPage() {
  const [res, member, prices, change, hours, visit] = await Promise.all([fetchArtifacts(), getMemberSession(), deliveryPricesNow(), dhlChange(), openingHours(), headers()]);
  // Without them the cart still opens, and only the vouchers are missing
  const [vouchers, { WELCOME }] = await Promise.all([member ? findVouchers(member.id).catch(() => []) : [], autoVouchers()]);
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
        hours={{ weekday: spanText(hours.weekday), weekend: spanText(hours.weekend), away: awayText(hours, new Date()) }}
        from={visit.get("cf-ipcountry") ?? "MY"}
        figures={(res.data ?? []).map(toFigure)}
        overseas={process.env.STRIPE_PAUSED !== "true"}
        initialMember={initialMember}
        vouchers={vouchers.filter((v) => v.state === "ready" || v.state === "paying").map(({ id, amount, minimum, onSpecial, note, until }) => ({ id, amount, minimum, onSpecial, note, until }))}
        gift={!member && WELCOME.on ? offerText(WELCOME) : ""}
      />
    </>
  );
}
