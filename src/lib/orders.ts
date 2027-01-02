import { NextRequest } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";
import { getMemberId } from "@/lib/member-session";
import { orderEmail, type PaidOrder } from "@/lib/order-email";
import { findCountry, readChange } from "@/lib/dhl";
import { cents, findRegion, PICKUP, pricesOn, readPrices, readRates, shippingFor, sizeOfListing, type Rates, type Region } from "@/lib/pricing";
import { readSetting } from "@/lib/settings";
import { btsKind } from "@/lib/bts";
import { priceNow, readTags, withTags } from "@/lib/tags";
import { claimVoucher, freeVoucher, giveForLevel, voucherFor } from "@/lib/voucher-records";
import { voucherUse } from "@/lib/vouchers";

/** How long a payment page stays open. Stripe requires at least 30 minutes. */
export const PAYMENT_WINDOW_MINUTES = 31;
/** Unpaid orders hold their stock slightly longer than the payment page stays open. */
export const HOLD_MINUTES = PAYMENT_WINDOW_MINUTES + 4;

const MAX_LINES = 50;
const MAX_QUANTITY = 20;

/** A problem the shopper can act on. The message is shown on the checkout page. */
export class CheckoutError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

export interface PendingOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  region: Region;
  shipping: number;
  total: number;
  /** The exchange rates the shopper agreed to */
  rates: Rates;
  items: { artifactId: string; artifactName: string; price: number; quantity: number }[];
  /** The total already has a voucher taken off */
  withVoucher: boolean;
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Site address the shopper is using, so they return to the same cart after paying. */
export function siteOrigin(req: NextRequest): string {
  const host = req.headers.get("host") ?? req.nextUrl.host;
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}

/**
 * Creates a PENDING order. Prices, shipping and stock come from the database:
 * the browser only says which figures, how many, and where to send them.
 */
export async function createPendingOrder(
  body: Record<string, unknown>,
  allowed: (region: Region) => boolean
): Promise<PendingOrder> {
  const region = findRegion(body?.state);
  if (!region || !allowed(region)) throw new CheckoutError("Please choose a valid shipping region.");
  const country = region.country === "INTERNATIONAL" ? findCountry(body.country) : undefined;
  if (region.country === "INTERNATIONAL" && !country) throw new CheckoutError("Please choose the country we should deliver to.");

  const customerName = text(body.customerName, 200);
  const customerEmail = text(body.customerEmail, 200).toLowerCase();
  const phone = text(body.customerPhone, 40);
  // Someone who collects has no need to leave an address, so none is kept
  const pickup = region === PICKUP;
  const address = pickup ? "" : text(body.address, 500);
  const city = pickup ? "" : text(body.city, 100);
  const zip = pickup ? "" : text(body.zip, 20);
  if (!customerName || !phone || !/^\S+@\S+\.\S+$/.test(customerEmail) || (!pickup && (!address || !city || (!zip && !country)))) {
    throw new CheckoutError(pickup ? "Please fill in your name, email and phone number." : "Please fill in every delivery field with valid details.");
  }

  const lines = Array.isArray(body.items) ? body.items : [];
  if (lines.length === 0 || lines.length > MAX_LINES) throw new CheckoutError("Your cart is empty or too large.");
  const wanted = new Map<string, number>();
  for (const line of lines) {
    const id = text(line?.artifactId, 100);
    const quantity = Number(line?.quantity);
    if (!id || !Number.isInteger(quantity) || quantity < 1) throw new CheckoutError("Your cart has an invalid item.");
    wanted.set(id, (wanted.get(id) ?? 0) + quantity);
  }

  const db = await getPrisma();
  const [listings, savedPrices, savedChange, savedRates, savedTags] = await Promise.all([db.artifact.findMany({ where: { deploymentId: { in: [...wanted.keys()] } } }), readSetting("delivery"), country && readSetting("dhl"), readSetting("rates"), readSetting("tags")]);
  const artifacts = withTags(listings, readTags(savedTags), new Date());

  const items = [...wanted].map(([id, quantity]) => {
    const artifact = artifacts.find((a) => a.deploymentId === id);
    if (!artifact) throw new CheckoutError("An item in your cart is no longer available. Please remove it.", 409);
    if (artifact.status === "SOLD OUT") throw new CheckoutError(`${artifact.name} is sold out.`, 409);
    // Pre-orders are not limited by the stock on hand
    const stock = artifact.status === "PRE-ORDER" ? MAX_QUANTITY : artifact.inventory;
    if (quantity > Math.min(stock, MAX_QUANTITY)) {
      throw new CheckoutError(stock > 0 ? `Only ${Math.min(stock, MAX_QUANTITY)} of ${artifact.name} available.` : `${artifact.name} is sold out.`, 409);
    }
    const price = priceNow(artifact);
    if (!(price > 0)) throw new CheckoutError(`${artifact.name} cannot be bought online right now. Please contact us.`, 409);
    return { artifactId: id, artifactName: artifact.name, price, quantity };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const sizes = artifacts.map((a) => ({ ...sizeOfListing(a), quantity: wanted.get(a.deploymentId) ?? 0 }));
  const shipping = shippingFor(region, subtotal, sizes, pricesOn(readPrices(savedPrices), new Date()), country && { country, change: readChange(savedChange) });

  // A signed-in shopper sees the order in their account, and can use the vouchers there
  const memberId = await getMemberId();
  const member = memberId ? await db.user.findUnique({ where: { id: memberId }, select: { id: true } }) : null;
  const voucherId = text(body.voucherId, 100);
  if (voucherId && region.country !== "MALAYSIA") throw new CheckoutError("Vouchers only work on orders in Malaysia for now.");
  const voucher = voucherId ? await voucherFor(db, voucherId, member?.id, phone) : null;
  if (typeof voucher === "string") throw new CheckoutError(voucher, 409);
  const use = voucher && voucherUse(voucher, artifacts.map((a) => ({ price: priceNow(a), quantity: wanted.get(a.deploymentId) ?? 0, special: a.tag?.price != null })), shipping);
  if (use && "problem" in use) throw new CheckoutError(`Your voucher can’t be used on this order. ${use.problem}`, 409);

  const total = Math.round((subtotal + shipping - (use?.off ?? 0)) * 100) / 100;
  // The cart and the payment page must also agree in the shopper's own currency
  const rates = readRates(savedRates), { currency } = region;
  const charge = items.reduce((sum, i) => sum + cents(i.price, currency, rates) * i.quantity, cents(shipping, currency, rates));
  if (Math.abs(total - Number(body.total)) > 0.005 || (currency !== "MYR" && charge !== body.charge)) {
    throw new CheckoutError("A price has changed since you opened your cart. Please refresh the page and try again.", 409);
  }

  const wait = voucher && (await freeVoucher(db, voucher));
  if (wait) throw new CheckoutError(wait, 409);

  const orderNumber = `V6-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  const order = await db.order.create({
    data: {
      orderNumber, customerName, customerEmail, phone, address, city, zip,
      state: region.label,
      country: country?.name ?? region.country,
      subtotal, shipping, total,
      userId: member?.id ?? null,
      status: "PENDING",
      items: { create: items },
    },
  });

  if (voucher && !(await claimVoucher(db, voucher, orderNumber, phone))) {
    await failOrder(orderNumber);
    throw new CheckoutError("Your voucher is being used for another order. Please refresh the page.", 409);
  }

  // Checked after saving, so two shoppers racing for the last figure always see each other
  const held = await db.orderItem.findMany({
    where: {
      artifactId: { in: [...wanted.keys()] },
      order: {
        id: { not: order.id },
        status: "PENDING",
        customerEmail: { not: customerEmail }, // a shopper may retry their own checkout
        createdAt: { gte: new Date(Date.now() - HOLD_MINUTES * 60_000) },
      },
    },
  });
  for (const item of items) {
    const artifact = artifacts.find((a) => a.deploymentId === item.artifactId)!;
    const others = held.filter((h) => h.artifactId === item.artifactId).reduce((sum, h) => sum + h.quantity, 0);
    if (artifact.status !== "PRE-ORDER" && item.quantity + others > artifact.inventory) {
      await failOrder(orderNumber);
      throw new CheckoutError(`Someone else is paying for ${item.artifactName} right now. Please try again in 35 minutes.`, 409);
    }
  }

  return { orderNumber, customerName, customerEmail, phone, region, shipping, total, rates, items, withVoucher: voucher !== null };
}

/** Releases the stock held by an order whose payment page never opened. */
export async function failOrder(orderNumber: string) {
  const db = await getPrisma();
  await db.order.updateMany({ where: { orderNumber, status: "PENDING" }, data: { status: "FAILED" } });
}

/**
 * Marks an order PAID and takes its figures out of stock, in one transaction.
 * Gateways repeat webhooks, so a second call for the same order changes nothing.
 * Returns false when the order does not exist.
 */
export async function markOrderPaid(orderNumber: string, transactionId: string | null): Promise<boolean> {
  const db = await getPrisma();
  const order = await db.order.findUnique({ where: { orderNumber }, include: { items: true } });
  if (!order) return false;

  const { env, ctx } = await getCloudflareContext({ async: true });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d1 = (env as any).DB;
  const now = new Date().toISOString().replace("Z", "+00:00"); // same format as Prisma
  const unpaid = `"orderNumber" = ? AND "status" IN ('PENDING', 'FAILED')`;

  const results = await d1.batch([
    ...order.items.map((item) =>
      d1.prepare(
        `UPDATE "Artifact" SET
           "inventory" = MAX(0, "inventory" - ?),
           "status" = CASE WHEN "inventory" - ? <= 0 THEN 'SOLD OUT' ELSE "status" END,
           "updatedAt" = ?
         WHERE "deploymentId" = ? AND "status" <> 'PRE-ORDER'
           AND EXISTS (SELECT 1 FROM "Order" WHERE ${unpaid})`
      ).bind(item.quantity, item.quantity, now, item.artifactId, orderNumber)
    ),
    // Its voucher, if there is one, is now used
    d1.prepare(`UPDATE "Voucher" SET "usedAt" = ? WHERE "orderNumber" = ? AND "usedAt" IS NULL AND EXISTS (SELECT 1 FROM "Order" WHERE ${unpaid})`)
      .bind(now, orderNumber, orderNumber),
    // Last: the updates above only apply while the order is still unpaid
    d1.prepare(`UPDATE "Order" SET "status" = 'PAID', "transactionId" = ?, "updatedAt" = ? WHERE ${unpaid}`)
      .bind(transactionId, now, orderNumber),
  ]);
  // Only the call that turned the order PAID tells the shop. It finishes after the gateway has its answer.
  if (results.at(-1).meta.changes > 0) ctx.waitUntil(Promise.all([tellShop(order), order.userId && giveForLevel(order.userId, orderNumber)]));
  return true;
}

type SavedOrder = Omit<PaidOrder, "items"> & { items: { artifactId: string; artifactName: string; price: number; quantity: number }[] };

/** Emails the shop about a paid order. The order is safe in admin whatever happens here, so problems are only logged. */
async function tellShop(order: SavedOrder) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mailer = (env as any).EMAIL;
    const to = process.env.ORDER_ALERT_TO;
    if (!mailer || !to) {
      console.error("[order-alert] EMAIL or ORDER_ALERT_TO is not set:", order.orderNumber);
      return;
    }
    const db = await getPrisma();
    const figures = await db.artifact.findMany({
      where: { deploymentId: { in: order.items.map((i) => i.artifactId) } },
      select: { deploymentId: true, status: true, inventory: true, category: true },
    });
    const items = order.items.map((i) => {
      const figure = figures.find((f) => f.deploymentId === i.artifactId);
      return { ...i, preorder: figure?.status === "PRE-ORDER", left: figure?.inventory ?? 0, toy: Boolean(figure && btsKind(figure.category)) };
    });
    const message = { from: { email: "orders@vault6studios.com", name: "Vault 6 orders" }, to, ...orderEmail({ ...order, items }, new Date()) };
    try {
      await mailer.send(message);
    } catch (error) {
      console.error("[order-alert] first try failed:", order.orderNumber, error);
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await mailer.send(message);
    }
  } catch (error) {
    console.error("[order-alert] not sent:", order.orderNumber, error);
  }
}
