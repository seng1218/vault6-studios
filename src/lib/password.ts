// Member passwords are stored only as a slow one-way hash (PBKDF2): "<rounds>:<salt>:<hash>".
// Older ones have no rounds written in front. They are saved again, stronger, when their owner logs in.

/** The most rounds Cloudflare Workers allows */
const ROUNDS = 100_000;
const OLD_ROUNDS = 50_000;

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256)));
}

export async function hashPassword(password: string, rounds = ROUNDS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, rounds);
  return rounds === OLD_ROUNDS ? `${hex(salt)}:${hash}` : `${rounds}:${hex(salt)}:${hash}`;
}

/**
 * Whether the password is right, and whether what is stored should be saved again with more rounds.
 * Without a stored hash it does the same work and says no, so the wait doesn't tell which emails have an account.
 */
export async function checkPassword(password: unknown, stored: string | undefined): Promise<{ right: boolean; weak: boolean }> {
  const [, rounds, salt, hash] = /^(?:(\d{5,6}):)?([0-9a-f]{32}):([0-9a-f]{64})$/.exec(stored ?? "") ?? [];
  const iterations = salt ? Number(rounds ?? OLD_ROUNDS) : ROUNDS;
  const bytes = new Uint8Array((salt ?? "0".repeat(32)).match(/.{2}/g)!.map((b) => parseInt(b, 16)));
  const found = await derive(typeof password === "string" ? password : "", bytes, iterations);
  let differs = hash && typeof password === "string" ? 0 : 1;
  for (let i = 0; i < 64; i++) differs |= found.charCodeAt(i) ^ (hash ?? found).charCodeAt(i);
  return { right: differs === 0, weak: iterations < ROUNDS };
}
