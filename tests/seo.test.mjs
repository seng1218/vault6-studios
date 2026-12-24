import test from "node:test";
import assert from "node:assert/strict";
import { toFigure } from "../src/lib/figures.ts";
import { figureSchema, jsonLd, pageMetadata, postSchema } from "../src/lib/seo.ts";
import { nextPage } from "../src/lib/next-page.ts";

const figure = (over = {}) => toFigure({
  id: "abc", deploymentId: "V6-900", name: "Rem", series: "Re:Zero", price: "RM 98", status: "AVAILABLE", scale: "", material: "PVC",
  highlights: "", imageUrls: "/api/images/a.png", condition: "MISB", manufacturer: "FuRyu", figureLine: "", inventory: 1, ...over,
});
const offer = (over) => figureSchema(figure(over))["@graph"][0].offers;

test("a figure's price and stock are given to search engines", () => {
  assert.equal(offer().price, "98.00");
  assert.match(offer().availability, /InStock$/);
  assert.match(offer().itemCondition, /NewCondition$/);
  assert.match(offer({ inventory: 0 }).availability, /SoldOut$/);
  assert.match(offer({ status: "PRE-ORDER", inventory: 0 }).availability, /PreOrder$/);
  assert.match(offer({ condition: "BIB" }).itemCondition, /UsedCondition$/);
  assert.equal(offer({ condition: "Loose" }).itemCondition, undefined);
  assert.equal(offer({ price: "Ask us" }), undefined);
  assert.deepEqual(figureSchema(figure())["@graph"][0].image, ["https://www.vault6studios.com/api/images/a.png"]);
});

test("a listing cannot break out of the script tag", () => {
  assert.doesNotMatch(jsonLd({ name: "</script><script>alert(1)" }).__html, /</);
});

test("each page names itself as the original", () => {
  assert.equal(pageMetadata({ path: "/about", title: "About", description: "" }).alternates.canonical, "/about");
});

test("a blog post is described as an article by the shop", () => {
  const [post, crumbs] = postSchema({ slug: "misb", title: "MISB or BIB?", description: "", publishedAt: "2026-05-01", tags: ["guide"] })["@graph"];
  assert.equal(post["@type"], "BlogPosting");
  assert.equal(post.datePublished, "2026-05-01");
  assert.deepEqual(crumbs.itemListElement.map((c) => c.item), ["https://www.vault6studios.com", "https://www.vault6studios.com/blog", "https://www.vault6studios.com/blog/misb"]);
});

test("signing in only ever leads to a page of this shop", () => {
  assert.equal(nextPage("?next=/collection/abc"), "/collection/abc");
  for (const bad of ["", "?next=https://evil.example", "?next=//evil.example", "?next=/\\evil.example", "?next=javascript:alert(1)"]) assert.equal(nextPage(bad), "/member");
});
