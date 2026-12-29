import test from "node:test";
import assert from "node:assert/strict";
import { checkContact } from "../src/lib/member-profile.ts";
import { isGenuine, makeToken, MEMBER_SESSION_SECONDS, readToken, RESET_LINK_SECONDS } from "../src/lib/member-token.ts";
import { whatsapp } from "../src/lib/shop-admin.ts";

const ID = "0b6e6c1e-1111-4222-8333-444455556666", now = 1_800_000_000_000;

test("a login and a password link work, then run out", async () => {
  for (const [use, seconds] of [["login", MEMBER_SESSION_SECONDS], ["reset", RESET_LINK_SECONDS]]) {
    const token = await makeToken(use, "key", ID, "old-hash", now), claim = readToken(token, now);
    assert.equal(claim.userId, ID);
    assert.equal(await isGenuine(use, "key", claim, "old-hash"), true);
    assert.ok(readToken(token, now + seconds * 1000 - 1));
    assert.equal(readToken(token, now + seconds * 1000), null);
  }
});

test("a new password ends old logins and used links", async () => {
  for (const use of ["login", "reset"]) assert.equal(await isGenuine(use, "key", readToken(await makeToken(use, "key", ID, "old-hash", now), now), "new-hash"), false);
});

test("a password link is no login, and a login is no password link", async () => {
  const login = readToken(await makeToken("login", "key", ID, "h", now), now), reset = readToken(await makeToken("reset", "key", ID, "h", now), now);
  assert.equal(await isGenuine("reset", "key", login, "h"), false);
  assert.equal(await isGenuine("login", "key", reset, "h"), false);
});

test("altered or malformed tokens are refused", async () => {
  const claim = readToken(await makeToken("reset", "key", ID, "h", now), now);
  assert.equal(await isGenuine("reset", "other", claim, "h"), false);
  assert.equal(await isGenuine("reset", "key", { ...claim, userId: "someone-else" }, "h"), false);
  assert.equal(await isGenuine("reset", "key", { ...claim, expires: claim.expires + 99 }, "h"), false);
  const s = "a".repeat(64);
  for (const bad of [undefined, null, {}, "", s, `${ID}:9999999999`, `${ID}:9999999999:${s.slice(1)}`, `${ID}:x:${s}`, `a:${ID}:9999999999:${s}`]) assert.equal(readToken(bad, now), null);
});

test("corrected details are tidied and checked", () => {
  assert.deepEqual(checkContact({ name: "  Aisyah  Tan ", email: " A@Example.com ", phone: " 012-345 6789", passwordHash: "x", id: "1" }), { name: "Aisyah Tan", email: "a@example.com", phone: "012-345 6789" });
  for (const bad of [null, {}, { name: "", email: "a@b.co" }, { name: "A", email: "nope" }, { name: "A", email: { not: "" } }, { name: "A", email: "a@b.co", phone: "1".repeat(41) }]) assert.equal(typeof checkContact(bad), "string");
});

test("WhatsApp needs a number that can work", () => {
  assert.equal(whatsapp("", "Hi"), null);
  assert.equal(whatsapp("012-345 6789", "Hi & bye"), "https://wa.me/60123456789?text=Hi%20%26%20bye");
});
