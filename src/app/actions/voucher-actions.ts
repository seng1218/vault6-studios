"use server";

import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { asShop, type Result } from "@/lib/as-shop";
import { getPrisma } from "@/lib/prisma";
import { autoVouchers, saveSetting } from "@/lib/settings";
import { findVouchers } from "@/lib/voucher-records";
import { checkAuto, checkVoucher, type AutoForm, type VoucherForm } from "@/lib/vouchers";

/** Everybody's vouchers, and the ones members get by themselves. For the shop only. */
export async function fetchVouchersForAdmin() {
  if (!(await checkAdminAuth())) return null;
  try {
    const [vouchers, auto] = await Promise.all([findVouchers(), autoVouchers()]);
    return { vouchers, auto };
  } catch (error) {
    console.error("fetchVouchersForAdmin error:", error);
    return null;
  }
}

export async function giveVoucher(userId: string, form: VoucherForm): Promise<Result> {
  return asShop(async () => {
    const voucher = checkVoucher(form, new Date());
    if (typeof voucher === "string") return { success: false, error: voucher };
    const db = await getPrisma();
    if (!(await db.user.findUnique({ where: { id: String(userId) }, select: { id: true } }))) return { success: false, error: "That account no longer exists. Please press Refresh." };
    await db.voucher.create({ data: { ...voucher, userId, kind: "SHOP" } });
    return { success: true };
  });
}

const BUSY = { success: false, error: "That voucher was just used, or someone is paying with it now. Please press Refresh." };

/** An unused voucher that nobody is paying with, or nothing */
async function spare(id: string) {
  const db = await getPrisma(), voucher = await db.voucher.findUnique({ where: { id: String(id) }, select: { userId: true, orderNumber: true } });
  const state = voucher && (await findVouchers(voucher.userId)).find((v) => v.id === id)?.state;
  // The same order as just now, so a payment that starts this moment wins
  return state === "ready" || state === "ended" ? { db, where: { id, usedAt: null, orderNumber: voucher!.orderNumber } } : null;
}

export async function takeVoucherBack(id: string): Promise<Result> {
  return asShop(async () => {
    const found = await spare(id);
    return found && (await found.db.voucher.deleteMany({ where: found.where })).count ? { success: true } : BUSY;
  });
}

/** The member showed it at the counter */
export async function spendInShop(id: string): Promise<Result> {
  return asShop(async () => {
    const found = await spare(id);
    return found && (await found.db.voucher.updateMany({ where: found.where, data: { usedAt: new Date(), orderNumber: null, linkId: null } })).count ? { success: true } : BUSY;
  });
}

export async function saveAutoVouchers(form: AutoForm): Promise<Result> {
  return asShop(async () => {
    const auto = checkAuto(form);
    if (typeof auto === "string") return { success: false, error: auto };
    await saveSetting("vouchers", auto);
    revalidatePath("/join");
    return { success: true };
  });
}
