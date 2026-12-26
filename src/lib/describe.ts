// Writes a listing's details from its photos. The shop reads them before saving, so nothing here goes live by itself.

import { MAX_NOTE } from "./note.ts";

/** Cloudflare's own copy of the model: photos are not kept or used for training */
const MODEL = "@cf/qwen/qwen3.8-27b";
const WAIT = 60_000;
export const MAX_PHOTOS = 2;
/** Length of one photo as text. The form shrinks photos to a small part of this. */
const MAX_PHOTO = 400_000;

const RULES = `You write the details for a figure in a small Malaysian anime figure shop. You get the figure's name and series, and photos of the figure or its box.
Write exactly 3 lines, then a shelf note. Each of the 3 lines is one short, plain sentence of 6 to 14 words about something you can clearly see on the figure:
1. the outfit, with its colours
2. the pose and expression
3. the biggest thing not mentioned yet, such as a hat, headband, wings, a prop, or the colour and style of the hair
Rules for the 3 lines:
- Only say what the photos clearly show. Leave out anything small or hard to make out, such as prints, clips, ties and jewellery. Never guess.
- The picture on the box is the figure. Do not describe the box, its background, its printed text, stickers or the display stand.
- Do not mention size, scale, material, maker, price, condition, rarity, or what comes in the box.
- Do not comment on the body or call anyone sexy. Describe clothes, pose, face and props.
- Simple English. No sales words such as stunning, exquisite, premium, perfect or must-have.
The shelf note is the shopkeeper's dry, friendly joke about her, 3 to 12 words, on a line that starts with NOTE:
- Base it on her face, pose or costume, or on what this character is well known for if you are sure of it.
- Say it as if she were a real person standing on the shelf. Understated, kind and safe for all ages. Nothing about her body, no flirting, no puns, no exclamation marks.
- Examples for other figures, never to be reused: "The moustache stays on." "On her third job today and still smiling." "The train leaves on time. So does she." "Fast with a sword. Faster with a sandwich." "She is not impressed yet. Keep trying."
Reply with the 3 lines and the NOTE line only: no numbers, bullets, quotes or headings.`;

// BTS merchandise shows real people, so the writer is not told who it is and keeps to the toy
const TOY_RULES = `You write the details for a toy in a small Malaysian shop. It is an official plushie, chibi figure or keychain. You get photos of it.
Write exactly 3 lines, then a shelf note. Each of the 3 lines is one short, plain sentence of 6 to 14 words about something you can clearly see:
1. the clothes on the toy, with their colours
2. how it sits or stands, and anything it holds
3. the biggest thing not mentioned yet, such as the hair colour, stitched eyes, a hat, soft fabric, or a key ring
Rules for the 3 lines:
- It is a toy. Call it "it", never he or she. Never name or guess a person, group or character, and never comment on looks, skin or body.
- Only say what the photos clearly show. Leave out anything small or hard to make out. Never guess.
- Do not mention size, maker, price, condition, rarity, tags, the wall or the table.
- Simple English. No sales words such as adorable, stunning, premium, perfect or must-have.
The shelf note is the shopkeeper's dry, friendly joke about the toy, 3 to 12 words, on a line that starts with NOTE:
- Base it only on what the toy is doing, wearing or holding. Kind and safe for all ages. Nothing about any real person, love or looks, no puns, no exclamation marks.
- Examples for other toys, never to be reused: "Not sharing. Don't ask." "Will sit on your work and not move." "Needs its own seat in the car." "Small. Takes up the whole desk."
Reply with the 3 lines and the NOTE line only: no numbers, bullets, quotes or headings.`;

export interface Writer {
  run(model: string, input: object): Promise<unknown>;
}

export interface Written { details: string; note: string }
const NOTE = /^note\s*:\s*/i;

/** The answer as tidy lines for the details box, and the short line for the shelf. Empty when not usable. */
export function readAnswer(answer: unknown): Written {
  if (typeof answer !== "string") return { details: "", note: "" };
  const all = answer.replace(/<think>[\s\S]*?<\/think>/g, "").split("\n")
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").replace(/[*"“”`]/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const lines = all.filter((line) => !NOTE.test(line));
  const note = (all.find((line) => NOTE.test(line)) ?? "").replace(NOTE, "").replace(/[[\]]/g, "").trim();
  // Anything much longer or shorter is the model talking about something else
  if (lines.length < 2 || lines.length > 4 || lines.some((line) => line.length > 160)) return { details: "", note: "" };
  return { details: lines.join("\n"), note: note.length <= MAX_NOTE ? note : "" };
}

export function usablePhotos(photos: unknown): photos is string[] {
  return Array.isArray(photos) && photos.length > 0 && photos.length <= MAX_PHOTOS
    && photos.every((p) => typeof p === "string" && p.length <= MAX_PHOTO && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p));
}

export async function describeFigure(ai: Writer, name: string, series: string, photos: string[], toy = false): Promise<Written> {
  const about = toy ? "Describe this toy." : `Name: ${name.trim().slice(0, 120) || "not given"}\nSeries: ${series.trim().slice(0, 120) || "not given"}`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const answer = (await Promise.race([
      ai.run(MODEL, {
        messages: [
          { role: "system", content: toy ? TOY_RULES : RULES },
          { role: "user", content: [{ type: "text", text: about }, ...photos.map((url) => ({ type: "image_url", image_url: { url } }))] },
        ],
        max_tokens: 2000, temperature: 0.2, reasoning_effort: "low",
      }),
      new Promise((_, stop) => { timer = setTimeout(() => stop(new Error("The writer took too long")), WAIT); }),
    ])) as { choices?: { message?: { content?: unknown } }[] } | null;
    return readAnswer(answer?.choices?.[0]?.message?.content);
  } finally {
    clearTimeout(timer);
  }
}
