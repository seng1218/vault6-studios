import test from "node:test";
import assert from "node:assert/strict";
import { toFigure } from "../src/lib/figures.ts";
import { figureSchema, jsonLd, pageMetadata } from "../src/lib/seo.ts";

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
  assert.equal(offer({ condition: "BIB" }).itemCondition, undefined);
  assert.equal(offer({ price: "Ask us" }), undefined);
  assert.deepEqual(figureSchema(figure())["@graph"][0].image, ["https://www.vault6studios.com/api/images/a.png"]);
});

test("a listing cannot break out of the script tag", () => {
  assert.doesNotMatch(jsonLd({ name: "</script><script>alert(1)" }).__html, /</);
});

test("each page names itself as the original", () => {
  assert.equal(pageMetadata({ path: "/about", title: "About", description: "" }).alternates.canonical, "/about");
});
