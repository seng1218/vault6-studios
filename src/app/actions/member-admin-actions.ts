"use server";

import { revalidatePath } from "next/cache";
import { checkAdminAuth } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { checkContact, type Contact } from "@/lib/member-profile";
import { memberSecret } from "@/lib/member-session";
import { makeToken, readToken } from "@/lib/member-token";
import { getPrisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";
import { hiddenMembers, saveSetting } from "@/lib/settings";
import { PAID_STATUSES } from "@/lib/shop-admin";

type Result = { success: boolean; error?: string };
const GONE = { success: false, error: "That account no longer exists. Please press Refresh." };

/** Checks the shop is logged in, then does the work. Anything unexpected is logged and told in one plain line. */
async function asShop<T extends Result>(work: () => Promise<T>): Promise<T | Result> {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    return await work();
  } catch (error) {
    console.error("Members:", error);
    return { success: false, error: "That could not be saved. Please try again." };
  }
}

/** Every member, for the shop only: this one has contact details. */
export async function fetchMembersForAdmin() {
  if (!(await checkAdminAuth())) return { ...ADMIN_DENIED };
  try {
    const db = await getPrisma();
    const [users, hidden] = await Promise.all([
      db.user.findMany({
        select: {
          id: true, name: true, operativeName: true, email: true, phone: true, city: true, state: true, isPublicProfile: true, createdAt: true,
          wishlist: { select: { id: true, artifact: { select: { name: true, status: true } } }, orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
      }),
      hiddenMembers(),
    ]);
    return { success: true, data: users.map((u) => ({ ...u, hidden: hidden.includes(u.id) })) };
  } catch (err) {
    console.error("fetchMembersForAdmin error:", err);
    return { success: false, error: "Failed to fetch members." };
  }
}

/** A link that lets a member choose a new password, once, within a day. The address part after # never reaches a server's records. */
export async function makePasswordLink(id: string): Promise<Result & { link?: string; until?: number }> {
  return asShop(async () => {
    const user = await (await getPrisma()).user.findUnique({ where: { id: String(id) }, select: { id: true, passwordHash: true } });
    if (!user) return GONE;
    const token = await makeToken("reset", memberSecret(), user.id, user.passwordHash);
    return { success: true, link: `${SITE}/reset#${token}`, until: readToken(token)!.expires * 1000 };
  });
}

export async function saveContact(id: string, form: Contact): Promise<Result> {
  return asShop(async () => {
    const contact = checkContact(form);
    if (typeof contact === "string") return { success: false, error: contact };
    const db = await getPrisma();
    const other = await db.user.findUnique({ where: { email: contact.email }, select: { id: true } });
    if (other && other.id !== id) return { success: false, error: "Another account already uses that email." };
    const { count } = await db.user.updateMany({ where: { id: String(id) }, data: contact });
    revalidatePath("/members");
    return count ? { success: true } : GONE;
  });
}

/** Keeps a member off the public page, whatever they choose in their account */
export async function setHidden(id: string, hide: boolean): Promise<Result> {
  return asShop(async () => {
    const ids = (await hiddenMembers()).filter((other) => other !== id);
    await saveSetting("hidden-members", { ids: hide ? [...ids, String(id)] : ids });
    revalidatePath("/members");
    return { success: true };
  });
}

/** Puts an order that was paid for without signing in into a member's account */
export async function linkOrder(memberId: string, orderNumber: string): Promise<Result> {
  return asShop(async () => {
    const db = await getPrisma();
    if (!(await db.user.findUnique({ where: { id: String(memberId) }, select: { id: true } }))) return GONE;
    const { count } = await db.order.updateMany({ where: { orderNumber: String(orderNumber), userId: null, status: { in: PAID_STATUSES } }, data: { userId: memberId } });
    return count ? { success: true } : { success: false, error: "Only a paid order that isn’t in anyone’s account can be added." };
  });
}

export async function unlinkOrder(memberId: string, orderNumber: string): Promise<Result> {
  return asShop(async () => {
    const { count } = await (await getPrisma()).order.updateMany({ where: { orderNumber: String(orderNumber), userId: String(memberId) }, data: { userId: null } });
    return count ? { success: true } : { success: false, error: "That order isn’t in this account. Please press Refresh." };
  });
}

/** Deletes the account and what the member was watching. Their orders stay in the shop's records, no longer tied to an account. */
export async function deleteMember(id: string): Promise<Result> {
  return asShop(async () => {
    const db = await getPrisma(), userId = String(id);
    const [, , { count }] = await db.$transaction([
      // First: the database refuses to delete a member who still has orders
      db.order.updateMany({ where: { userId }, data: { userId: null } }),
      db.wishlist.deleteMany({ where: { userId } }),
      db.user.deleteMany({ where: { id: userId } }),
    ]);
    if (!count) return GONE;
    const hidden = await hiddenMembers();
    if (hidden.includes(userId)) await saveSetting("hidden-members", { ids: hidden.filter((other) => other !== userId) });
    revalidatePath("/members");
    return { success: true };
  });
}
