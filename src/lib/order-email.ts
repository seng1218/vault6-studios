// The email the shop gets when someone pays. It leaves out the buyer's name, address and contact details:
// those stay behind the admin login.

import { PICKUP } from "./pricing.ts";
import { KEEP_DAYS } from "./store.ts";
import { takenOff } from "./vouchers.ts";

const ADMIN = "https://www.vault6studios.com/admin";
/** The delivery policy: posted within this many days of payment */
const POST_WITHIN_DAYS = 7;

/** The delivery areas in lib/pricing.ts, as people say them */
const PLACES: Record<string, string> = {
  "PENINSULAR MALAYSIA": "Peninsular Malaysia",
  "EAST MALAYSIA (SABAH/SARAWAK)": "Sabah or Sarawak",
  "SINGAPORE (FLAT-RATE SECURE)": "Singapore",
};

export interface PaidOrder {
  orderNumber: string;
  shipping: number;
  total: number;
  state: string;
  country: string;
  items: { artifactName: string; price: number; quantity: number; preorder: boolean; /** Still in stock after this order */ left: number; /** BTS merchandise, not a figure */ toy?: boolean }[];
}

const rm = (n: number) => `RM ${n.toFixed(2).replace(/\.00$/, "")}`;
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export function orderEmail(order: PaidOrder, paidAt: Date) {
  const items = order.items.map((i) => ({ ...i, artifactName: oneLine(i.artifactName) }));
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const due = new Date(paidAt.getTime() + POST_WITHIN_DAYS * 86_400_000)
    .toLocaleDateString("en-GB", { timeZone: "Asia/Kuala_Lumpur", weekday: "long", day: "numeric", month: "long" });
  const stocked = items.filter((i) => !i.preorder);
  // Pre-orders are not limited by stock, so they need no change there
  const [only] = stocked;
  const toys = items.some((i) => i.toy), her = toys ? "it" : "her";
  const shopee = stocked.length === 0 ? ""
    : stocked.length > 1 ? "If any of these are on Shopee too, update their stock there now."
    : `If ${items.length > 1 ? `${only.artifactName} is` : toys ? "it’s" : "she’s"} on Shopee too, ${only.left > 0 ? `change ${only.toy ? "its" : "her"} stock there to ${only.left}` : `take ${only.toy ? "it" : "her"} down there`} now.`;
  const place = PLACES[order.state] ?? (order.state === "INTERNATIONAL" ? order.country : order.state);
  const pickup = order.state === PICKUP.label;
  const dhl = order.state === "INTERNATIONAL";
  const todo = [
    shopee,
    stocked.length > 0 ? `${pickup ? "The buyer will collect from your shop. Get" : "Post"} ${items.some((i) => i.preorder) ? `the in-stock ${toys ? "items" : "figures"}` : count === 1 ? her : "them"} ${pickup ? "ready " : ""}by ${due}.` : pickup ? "The buyer will collect from your shop." : "",
    items.some((i) => i.preorder) ? `There’s a pre-order here. Message the buyer the date you expect ${pickup ? "to have it in your shop" : "to post it"}.` : "",
    pickup ? `Then open the order in admin, press “Ready to collect” and message the buyer. Keep it for ${KEEP_DAYS} days.` : "",
    dhl ? `Send it by DHL Express Easy to ${place}. The buyer paid ${rm(order.shipping)} for that.${count > 1 ? " Ask DHL to price it as one box and as separate boxes. The buyer paid the cheaper one." : ""}` : "",
  ].filter(Boolean);

  const off = takenOff({ ...order, subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0) });
  const goingTo = pickup ? "Collecting from your shop" : `Going to: ${place}`;
  const rows = [
    ...items.map((i) => [`${i.artifactName}${i.quantity > 1 ? ` × ${i.quantity}` : ""}${i.preorder ? " (pre-order)" : ""}`, rm(i.price * i.quantity)]),
    [pickup ? "Pickup" : "Delivery", order.shipping > 0 ? rm(order.shipping) : "Free"],
    ...(off > 0 ? [["Voucher", `−${rm(off)}`]] : []),
    ["Total", rm(order.total)],
  ];
  const first = items[0]?.artifactName ?? "Order";
  const subject = `Paid: ${first}${items.length > 1 ? ` + ${items.length - 1} more` : ""}, ${rm(order.total)} (${order.orderNumber})`;

  const text = [
    `Someone just paid. ${todo.join(" ")}`, "",
    ...rows.map(([name, amount]) => `${name}: ${amount}`), "",
    `Order number: ${order.orderNumber}`, goingTo, "",
    `Name${pickup ? "" : ", address"} and phone number are in admin: ${ADMIN}`,
  ].join("\n");

  const cell = "padding:10px 0;border-bottom:1px solid #e6d9d2;font-size:16px";
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f7ebdf;color:#2a0710;font-family:Arial,Helvetica,sans-serif;line-height:1.5">
<div style="max-width:520px;margin:0 auto;padding:32px 22px">
<h1 style="margin:0 0 10px;font-size:26px;line-height:1.2">Someone just paid</h1>
${todo.map((line) => `<p style="margin:0 0 10px;font-size:17px">${escape(line)}</p>`).join("\n")}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;border-collapse:collapse">
${rows.map(([name, amount], i) => {
    const weight = i === rows.length - 1 ? ";font-weight:bold" : "";
    return `<tr><td style="${cell}${weight}">${escape(name)}</td><td align="right" style="${cell}${weight};white-space:nowrap">${amount}</td></tr>`;
  }).join("\n")}
</table>
<p style="margin:0 0 22px;font-size:16px">Order number: <strong>${escape(order.orderNumber)}</strong><br>${escape(goingTo)}</p>
<p style="margin:0 0 14px"><a href="${ADMIN}" style="display:inline-block;padding:13px 22px;border-radius:4px;background:#5a0e20;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">Open the order in admin</a></p>
<p style="margin:0;font-size:14px">The buyer’s name${pickup ? "" : ", address"} and phone number are there.</p>
</div></body></html>`;

  return { subject, text, html };
}
