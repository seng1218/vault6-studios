import test from "node:test";
import assert from "node:assert/strict";
import { describeFigure, readAnswer, usablePhotos } from "../src/lib/describe.ts";

const photo = "data:image/jpeg;base64,AAAA";
const detailLines = (answer) => readAnswer(answer).details;
const three = "She wears a white dress.\nShe stands with open arms.\nA pink clip sits in her blue hair.";

test("tidies the writer's answer into plain lines", () => {
  assert.equal(detailLines(`\n\n1. She wears a white dress.\n- She stands with **open arms**.\n\n• "A pink clip sits in her blue hair."\n`), three);
  assert.equal(detailLines(`<think>Hmm\nlet me see</think>\n${three}`), three);
  assert.equal(detailLines("Hair in 2 tones.\n2B stands straight."), "Hair in 2 tones.\n2B stands straight.");
});

test("refuses an answer that is not a description", () => {
  for (const bad of [undefined, null, 5, "", "I cannot help with that.", "a\nb\nc\nd\ne", `Short.\n${"long ".repeat(40)}`]) assert.equal(detailLines(bad), "");
});

test("takes only one or two small photos", () => {
  assert.ok(usablePhotos([photo]));
  assert.ok(usablePhotos([photo, photo]));
  for (const bad of [undefined, [], [photo, photo, photo], ["https://example.com/a.jpg"], [5], ["data:image/svg+xml;base64,AAAA"], [`data:image/jpeg;base64,${"A".repeat(400_001)}`]]) assert.equal(usablePhotos(bad), false);
});

test("sends the name and photos, and gives back the lines", async () => {
  let sent;
  const ai = { run: async (model, input) => { sent = input; return { choices: [{ message: { content: three } }] }; } };
  assert.deepEqual(await describeFigure(ai, " Rem ", "", [photo]), { details: three, note: "" });
  assert.deepEqual(sent.messages[1].content, [{ type: "text", text: "Name: Rem\nSeries: not given" }, { type: "image_url", image_url: { url: photo } }]);
  assert.equal((await describeFigure({ run: async () => null }, "Rem", "", [photo])).details, "");
  await assert.rejects(describeFigure({ run: async () => { throw new Error("busy"); } }, "Rem", "", [photo]));
});

test("finds the short shelf line, and keeps it out of the details", () => {
  assert.deepEqual(readAnswer(`${three}\n**NOTE:** "The ears stay on."`), { details: three, note: "The ears stay on." });
  assert.deepEqual(readAnswer(`${three}\nNOTE: ${"long ".repeat(40)}`), { details: three, note: "" });
  assert.equal(readAnswer("NOTE: Only a joke.").details, "");
});
