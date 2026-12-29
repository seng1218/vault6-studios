"use server";

import { cookies } from "next/headers";
import { getPrisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getMemberId, memberSecret } from "@/lib/member-session";
import { isGenuine, makeToken, MEMBER_SESSION_SECONDS, readToken } from "@/lib/member-token";
import { hiddenMembers } from "@/lib/settings";
import { profileChange, publicMember, type ProfileChange } from "@/lib/member-profile";
import { sameSecret } from "@/lib/admin-session";
import { PAID_STATUSES } from "@/lib/shop-admin";
import { TOO_MANY_TRIES, tooManyTries } from "@/lib/try-limit";

// ─── Password hashing — PBKDF2 via Web Crypto (edge-compatible) ───────────────

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 50000, hash: "SHA-256" },
    key, 256
  );
  const hex = (b: Uint8Array) => Array.from(b).map(n => n.toString(16).padStart(2, "0")).join("");
  return `${hex(salt)}:${hex(new Uint8Array(bits))}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [saltHex, _hashHex] = stored.split(":");
    const salt = new Uint8Array((saltHex.match(/.{2}/g) ?? []).map(b => parseInt(b, 16)));
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: 50000, hash: "SHA-256" },
      key, 256
    );
    const newHash = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, "0")).join("");
    return sameSecret(newHash, _hashHex);
  } catch {
    return false;
  }
}

function setCookies(cookieStore: Awaited<ReturnType<typeof cookies>>, token: string, name: string) {
  const opts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: MEMBER_SESSION_SECONDS,
    path: "/",
  };
  cookieStore.set("v6_member_session", token, opts);
  // Non-httpOnly: client-side header reads this to show logged-in state
  cookieStore.set("v6_member_name", encodeURIComponent(name), {
    ...opts,
    httpOnly: false,
  });
}

// ─── Auth actions ─────────────────────────────────────────────────────────────

export async function registerMember(data: { name: string; email: string; password: string }) {
  try {
    if (await tooManyTries("join")) return { success: false, error: TOO_MANY_TRIES };
    if (!data.name.trim() || !data.email.trim() || data.password.length < 8) {
      return { success: false, error: "Please fill in every field. The password needs at least 8 characters." };
    }
    const db = await getPrisma();
    const existing = await db.user.findUnique({ where: { email: data.email.toLowerCase().trim() } });
    if (existing) return { success: false, error: "Email already registered." };

    const passwordHash = await hashPassword(data.password);
    const user = await db.user.create({
      data: { email: data.email.toLowerCase().trim(), name: data.name.trim(), passwordHash },
    });

    const cookieStore = await cookies();
    setCookies(cookieStore, await makeToken("login", memberSecret(), user.id, user.passwordHash), user.name);
    return { success: true };
  } catch (err) {
    console.error("Register error:", err);
    return { success: false, error: "Registration failed. Try again." };
  }
}

export async function loginMember(data: { email: string; password: string }) {
  try {
    const email = data.email.toLowerCase().trim();
    if (await tooManyTries("login", email)) return { success: false, error: TOO_MANY_TRIES };
    const db = await getPrisma();
    const user = await db.user.findUnique({ where: { email } });
    if (!user) return { success: false, error: "Invalid email or password." };

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) return { success: false, error: "Invalid email or password." };

    const cookieStore = await cookies();
    setCookies(cookieStore, await makeToken("login", memberSecret(), user.id, user.passwordHash), user.name);
    return { success: true };
  } catch (err) {
    console.error("Login error:", err);
    return { success: false, error: "Login failed. Try again." };
  }
}

/** Saves a new password for whoever holds a link the shop made. The link then stops working, and so does every older login. */
export async function choosePassword(token: string, password: string): Promise<{ success: boolean; error?: string }> {
  const OLD = { success: false, error: "This link has been used or is more than a day old. Please ask us for a new one." };
  try {
    if (await tooManyTries("reset")) return { success: false, error: TOO_MANY_TRIES };
    if (typeof password !== "string" || password.length < 8) return { success: false, error: "The password needs at least 8 characters." };
    const claim = readToken(token);
    if (!claim) return OLD;
    const db = await getPrisma();
    const user = await db.user.findUnique({ where: { id: claim.userId } });
    if (!user || !(await isGenuine("reset", memberSecret(), claim, user.passwordHash))) return OLD;
    const passwordHash = await hashPassword(password);
    // Only while the old password is still there, so two people with one link can't both use it
    const { count } = await db.user.updateMany({ where: { id: user.id, passwordHash: user.passwordHash }, data: { passwordHash } });
    if (!count) return OLD;
    setCookies(await cookies(), await makeToken("login", memberSecret(), user.id, passwordHash), user.name);
    return { success: true };
  } catch (err) {
    console.error("choosePassword error:", err);
    return { success: false, error: "The password could not be saved. Please try again." };
  }
}

export async function logoutMember() {
  const cookieStore = await cookies();
  cookieStore.delete("v6_member_session");
  cookieStore.delete("v6_member_name");
}

/** Whether this browser is really signed in. The name cookie alone can outlive the session. */
export async function isSignedIn(): Promise<boolean> {
  return Boolean(await getMemberSession());
}

export async function getMemberSession() {
  try {
    const userId = await getMemberId();
    if (!userId) return null;

    const db = await getPrisma();
    return db.user.findUnique({
      where: { id: userId },
      select: { 
        id: true, email: true, name: true, phone: true, address: true, 
        city: true, state: true, zip: true, country: true, 
        isPublicProfile: true, operativeName: true,
        createdAt: true 
      },
    });
  } catch {
    return null;
  }
}

// ─── Member data actions ──────────────────────────────────────────────────────

export async function getMemberOrders() {
  try {
    const userId = await getMemberId();
    if (!userId) return { success: false, error: "Not authenticated." };

    const db = await getPrisma();
    // Only orders placed while signed in. Never match by email address: nobody checks that a
    // new member owns theirs, so anyone could sign up with a buyer's and read that buyer's orders.
    const orders = await db.order.findMany({
      where: { userId },
      select: {
        id: true, orderNumber: true, subtotal: true, shipping: true, total: true, status: true, state: true, trackingNumber: true, createdAt: true,
        items: { select: { id: true, artifactId: true, artifactName: true, price: true, quantity: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: orders };
  } catch (err) {
    console.error("getMemberOrders error:", err);
    return { success: false, error: "Failed to fetch orders." };
  }
}

export async function getMemberWishlist() {
  try {
    const userId = await getMemberId();
    if (!userId) return { success: false, error: "Not authenticated." };

    const db = await getPrisma();
    const items = await db.wishlist.findMany({
      where: { userId },
      include: { artifact: true },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: items };
  } catch (err) {
    console.error("getMemberWishlist error:", err);
    return { success: false, error: "Failed to fetch wishlist." };
  }
}

/** Whether the signed-in member watches this figure. Null when nobody is signed in. */
export async function isWatching(artifactId: string): Promise<boolean | null> {
  try {
    const userId = await getMemberId();
    if (!userId) return null;

    const db = await getPrisma();
    return Boolean(await db.wishlist.findUnique({ where: { userId_artifactId: { userId, artifactId } }, select: { id: true } }));
  } catch (err) {
    console.error("isWatching error:", err);
    return null;
  }
}

export async function toggleWishlist(artifactId: string) {
  try {
    const userId = await getMemberId();
    if (!userId) return { success: false, error: "Not authenticated." };

    const db = await getPrisma();
    const existing = await db.wishlist.findUnique({
      where: { userId_artifactId: { userId, artifactId } },
    });

    if (existing) {
      await db.wishlist.delete({ where: { id: existing.id } });
      return { success: true, added: false };
    }
    await db.wishlist.create({ data: { userId, artifactId } });
    return { success: true, added: true };
  } catch (err) {
    console.error("toggleWishlist error:", err);
    return { success: false, error: "Failed to update watchlist." };
  }
}

export async function updateMemberProfile(data: ProfileChange) {
  try {
    const userId = await getMemberId();
    if (!userId) return { success: false, error: "Not authenticated." };

    const db = await getPrisma();
    await db.user.update({ where: { id: userId }, data: profileChange(data) });
    revalidatePath("/member");
    revalidatePath("/members");
    return { success: true };
  } catch (err) {
    console.error("updateMemberProfile error:", err);
    return { success: false, error: "Failed to update profile." };
  }
}

const PUBLIC_MEMBER = {
  id: true, name: true, operativeName: true, createdAt: true,
  orders: {
    where: { status: { in: PAID_STATUSES } },
    select: { total: true, createdAt: true, items: { select: { artifactName: true } } },
    orderBy: { createdAt: "desc" as const },
  },
};

/** Whether the shop keeps the signed-in member off the public page */
export async function amIHidden(): Promise<boolean> {
  const id = await getMemberId();
  return id !== null && (await hiddenMembers()).includes(id);
}

export async function fetchAllMembers() {
  try {
    const db = await getPrisma();
    const users = await db.user.findMany({ where: { isPublicProfile: true, id: { notIn: await hiddenMembers() } }, select: PUBLIC_MEMBER, orderBy: { createdAt: "desc" } });
    return { success: true, data: users.map(publicMember) };
  } catch (err) {
    console.error("fetchAllMembers error:", err);
    return { success: false, error: "Failed to fetch members." };
  }
}

export async function fetchMemberById(id: string) {
  try {
    const db = await getPrisma();
    if ((await hiddenMembers()).includes(id)) return { success: false, error: "Member not found." };
    const user = await db.user.findUnique({ where: { id, isPublicProfile: true }, select: PUBLIC_MEMBER });
    if (!user) return { success: false, error: "Member not found." };
    return { success: true, data: publicMember(user) };
  } catch (err) {
    console.error("fetchMemberById error:", err);
    return { success: false, error: "Failed to fetch member." };
  }
}
