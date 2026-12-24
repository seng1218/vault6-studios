// What members may change about themselves, and what other people may see of them.

const TEXT_LIMITS = { phone: 40, address: 500, city: 100, state: 100, zip: 20, country: 100, operativeName: 60 } as const;
type TextField = keyof typeof TEXT_LIMITS;

export type ProfileChange = Partial<Record<TextField, string>> & { isPublicProfile?: boolean };

/** Keeps only the fields a member may change. The browser can send anything, such as a new email or id. */
export function profileChange(input: unknown): ProfileChange {
  const from = (input ?? {}) as Record<string, unknown>;
  const change: ProfileChange = {};
  for (const field of Object.keys(TEXT_LIMITS) as TextField[]) {
    const value = from[field];
    if (typeof value === "string") change[field] = value.trim().slice(0, TEXT_LIMITS[field]);
  }
  if (typeof from.isPublicProfile === "boolean") change.isPublicProfile = from.isPublicProfile;
  return change;
}

export function computeTier(paid: { total: number }[]): string {
  const spend = paid.reduce((sum, o) => sum + o.total, 0);
  if (paid.length >= 10 || spend >= 800) return "DIRECTOR";
  if (paid.length >= 3 || spend >= 150) return "OPERATIVE";
  return paid.length >= 1 ? "AGENT" : "RECRUIT";
}

/** How the stored tiers are shown */
export const TIER_NAMES: Record<string, string> = { RECRUIT: "New", AGENT: "Regular", OPERATIVE: "Collector", DIRECTOR: "Curator" };

interface MemberRow {
  id: string;
  name: string;
  operativeName: string | null;
  createdAt: Date;
  orders: { total: number; createdAt: Date; items: { artifactName: string }[] }[];
}

/** The only facts about a member that leave the server: never an address, phone, order number or amount. */
export function publicMember(user: MemberRow) {
  return {
    id: user.id,
    name: user.operativeName?.trim() || user.name,
    createdAt: user.createdAt,
    tier: computeTier(user.orders),
    orderCount: user.orders.length,
    recent: user.orders.slice(0, 3).map((o) => ({ createdAt: o.createdAt, figures: o.items.map((i) => i.artifactName) })),
  };
}
export type PublicMember = ReturnType<typeof publicMember>;
