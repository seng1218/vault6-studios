// Vouchers in the shop's records: giving them, finding them, and making sure each one is used once.

import type { PrismaClient, Voucher } from "@prisma/client";
import { closeLink } from "@/lib/curlec";
import { computeTier } from "@/lib/member-profile";
import { getPrisma } from "@/lib/prisma";
import { autoVouchers } from "@/lib/settings";
import { PAID_STATUSES, phoneDigits } from "@/lib/shop-admin";
import { dayAhead } from "@/lib/tags";
import { autoNote, voucherState, type AutoKind, type VoucherState } from "@/lib/vouchers";

/** A payment page is shut by then, whatever happened to it */
const PAGE_MINUTES = 35;

/** The orders among these that someone may still be paying for */
async function beingPaid(db: PrismaClient, orderNumbers: (string | null)[]): Promise<Set<string>> {
  const wanted = orderNumbers.filter((n) => n !== null);
  if (wanted.length === 0) return new Set();
  // Asked for by time, not by number: D1 takes at most 100 numbers in one question
  const open = await db.order.findMany({ where: { status: "PENDING", createdAt: { gte: new Date(Date.now() - PAGE_MINUTES * 60_000) } }, select: { orderNumber: true } });
  return new Set(open.map((o) => o.orderNumber).filter((n) => wanted.includes(n)));
}

export type VoucherRecord = Awaited<ReturnType<typeof findVouchers>>[number];

/** Newest first, each with its state. One member's, or everybody's for the shop. */
export async function findVouchers(userId?: string) {
  const db = await getPrisma(), now = new Date();
  const found = await db.voucher.findMany({
    where: { userId },
    select: { id: true, userId: true, kind: true, amount: true, minimum: true, until: true, note: true, onSpecial: true, orderNumber: true, usedAt: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  const paying = await beingPaid(db, found.filter((v) => !v.usedAt).map((v) => v.orderNumber));
  return found.map((v) => ({ ...v, state: voucherState(v, v.orderNumber !== null && paying.has(v.orderNumber), now) as VoucherState }));
}

/** Gives a member the voucher the shop has switched on for this, once. Joining and paying must go on whatever happens here. */
export async function giveAutomatic(userId: string, kind: AutoKind) {
  try {
    const { on, days, ...worth } = (await autoVouchers())[kind];
    if (!on) return;
    const db = await getPrisma(), grant = `${kind}:${userId}`;
    if (await db.voucher.findUnique({ where: { grant }, select: { id: true } })) return;
    await db.voucher.create({ data: { userId, kind, ...worth, until: dayAhead(new Date(), days), note: autoNote(kind), grant } });
  } catch (error) {
    console.error("[voucher] not given:", kind, error);
  }
}

/** Gives the voucher of a level, when this paid order is the one that got the member there */
export async function giveForLevel(userId: string, orderNumber: string) {
  try {
    const db = await getPrisma();
    const paid = await db.order.findMany({ where: { userId, status: { in: PAID_STATUSES } }, select: { orderNumber: true, total: true } });
    const level = computeTier(paid);
    if (level !== "RECRUIT" && level !== computeTier(paid.filter((o) => o.orderNumber !== orderNumber))) await giveAutomatic(userId, level as AutoKind);
  } catch (error) {
    console.error("[voucher] level not checked:", orderNumber, error);
  }
}

/** A member's voucher, checked for a new order. A string says why it can't be used. */
export async function voucherFor(db: PrismaClient, id: string, userId: string | undefined, phone: string): Promise<Voucher | string> {
  const voucher = userId ? await db.voucher.findFirst({ where: { id, userId } }) : null;
  if (!voucher) return "That voucher isn’t in your account any more. Please refresh the page.";
  const state = voucherState(voucher, false, new Date());
  if (state === "used") return "That voucher has already been used. Please refresh the page.";
  if (state === "ended") return "That voucher has ended. Please refresh the page.";
  if (voucher.kind === "WELCOME") {
    const others = await db.voucher.findMany({ where: { kind: "WELCOME", phone: phoneDigits(phone), id: { not: id } }, select: { usedAt: true, orderNumber: true } });
    const paying = await beingPaid(db, others.map((v) => v.orderNumber));
    if (others.some((v) => v.usedAt || (v.orderNumber && paying.has(v.orderNumber)))) return "A welcome voucher has already been used with this phone number. It works once for each person.";
  }
  return voucher;
}

/** Shuts the payment page this voucher was last taken to, so it can't be paid there as well. A string says why it must wait. */
export async function freeVoucher(db: PrismaClient, voucher: Voucher): Promise<string | null> {
  const last = voucher.orderNumber && (await db.order.findUnique({ where: { orderNumber: voucher.orderNumber }, select: { status: true, createdAt: true } }));
  if (!last || last.status === "FAILED" || last.status === "CANCELLED") return null;
  if (last.status !== "PENDING") return "That voucher has already been used. Please refresh the page.";
  if (!voucher.linkId) {
    // Its payment page is being made this very moment, or was never made
    return last.createdAt.getTime() > Date.now() - PAGE_MINUTES * 60_000 ? "You’ve just started a payment with this voucher. Please finish it, or try again in 35 minutes." : null;
  }
  if (!(await closeLink(voucher.linkId))) return "Your last payment with this voucher may have gone through. Please look at the orders in your account before you try again.";
  await db.order.updateMany({ where: { orderNumber: voucher.orderNumber!, status: "PENDING" }, data: { status: "FAILED" } });
  return null;
}

/** Ties a voucher to an order. False when someone else got there first. */
export async function claimVoucher(db: PrismaClient, voucher: Voucher, orderNumber: string, phone: string): Promise<boolean> {
  const { count } = await db.voucher.updateMany({
    where: { id: voucher.id, usedAt: null, orderNumber: voucher.orderNumber },
    data: { orderNumber, linkId: null, phone: phoneDigits(phone) },
  });
  return count === 1;
}

/** Remembers the payment page of an order that has a voucher */
export async function keepLink(orderNumber: string, linkId: string) {
  await (await getPrisma()).voucher.updateMany({ where: { orderNumber }, data: { linkId } });
}
