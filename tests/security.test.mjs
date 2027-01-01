import test from "node:test";
import assert from "node:assert/strict";
import { ADMIN_SESSION_SECONDS, isAdminToken, makeAdminToken, sameSecret } from "../src/lib/admin-session.ts";
import { profileChange, publicMember } from "../src/lib/member-profile.ts";
import { checkPassword, hashPassword } from "../src/lib/password.ts";
import { pictureEnding } from "../src/lib/pictures.ts";
import { visitorOf } from "../src/lib/visitor.ts";

test("an admin session works, then runs out", async () => {
  const now = 1_800_000_000_000;
  const token = await makeAdminToken("key", now);
  assert.equal(await isAdminToken("key", token, now), true);
  assert.equal(await isAdminToken("key", token, now + ADMIN_SESSION_SECONDS * 1000), false);
  assert.equal(await isAdminToken("other", token, now), false);
  assert.equal(await isAdminToken("", token, now), false);
});

test("an altered, old-style or missing admin session is refused", async () => {
  const [expires, signature] = (await makeAdminToken("key")).split(".");
  assert.equal(await isAdminToken("key", `${Number(expires) + 9999}.${signature}`), false);
  for (const bad of [undefined, "", signature, `${expires}.`, `.${signature}`, "x.y"]) assert.equal(await isAdminToken("key", bad), false);
});

test("compares secrets", async () => {
  assert.equal(await sameSecret("abc", "abc"), true);
  assert.equal(await sameSecret("abc", "abd"), false);
});

test("a member cannot change their email, id or password through the profile form", () => {
  const change = profileChange({ phone: " 012 ", email: "x@y.z", id: "1", passwordHash: "h", orders: { connect: [{ id: "1" }] }, isPublicProfile: "yes", city: { set: "x" } });
  assert.deepEqual(change, { phone: "012" });
  assert.deepEqual(profileChange(null), {});
  assert.deepEqual(profileChange({ isPublicProfile: false }), { isPublicProfile: false });
});

test("a public member shows no delivery details, amounts or real name behind a display name", () => {
  const order = { total: 160, createdAt: new Date(0), address: "12 Secret Road", phone: "0123", customerEmail: "a@b.c", customerName: "Real Name", orderNumber: "V6-1", items: [{ artifactName: "Rem", price: 160 }] };
  const shown = publicMember({ id: "1", name: "Real Name", operativeName: "Moth", createdAt: new Date(0), orders: [order] });
  assert.equal(shown.tier, "OPERATIVE");
  assert.deepEqual(shown.recent, [{ createdAt: new Date(0), figures: ["Rem"] }]);
  assert.doesNotMatch(JSON.stringify(shown), /Secret|0123|a@b|Real Name|V6-1|160/);
});

test("a password is checked, and an older weaker one still works but is marked to be saved again", async () => {
  const [now, older] = await Promise.all([hashPassword("correct horse"), hashPassword("correct horse", 50_000)]);
  assert.match(now, /^100000:[0-9a-f]{32}:[0-9a-f]{64}$/);
  assert.match(older, /^[0-9a-f]{32}:[0-9a-f]{64}$/);
  assert.deepEqual(await checkPassword("correct horse", now), { right: true, weak: false });
  assert.deepEqual(await checkPassword("correct horse", older), { right: true, weak: true });
  for (const stored of [now, older]) assert.equal((await checkPassword("wrong horse", stored)).right, false);
});

test("no password opens a missing or broken account", async () => {
  for (const stored of [undefined, "", "x", "1:2", `1:${"0".repeat(32)}:${"0".repeat(64)}`]) assert.equal((await checkPassword("", stored)).right, false);
  assert.equal((await checkPassword(["a"], await hashPassword("a"))).right, false);
});

test("one home's IPv6 addresses count as one visitor", () => {
  assert.equal(visitorOf("203.0.113.7"), "203.0.113.7");
  assert.equal(visitorOf(null), "unknown");
  assert.equal(visitorOf("2001:db8:1:2:aaaa::1"), visitorOf("2001:0DB8:1:2:3:4:5:6"));
  assert.equal(visitorOf("2001:db8::1"), "2001:db8:0:0");
  assert.notEqual(visitorOf("2001:db8:1:3::1"), visitorOf("2001:db8:1:2::1"));
});

test("only plain pictures can be stored", () => {
  assert.equal(pictureEnding("image/jpeg"), "jpg");
  for (const type of ["image/svg+xml", "text/html", "", null, undefined, "constructor", "image/jpeg; x"]) assert.equal(pictureEnding(type), null);
});
