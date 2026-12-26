// Writes a listing's details from its photos. The shop reads them before saving, so nothing here goes live by itself.

/** Cloudflare's own copy of the model: photos are not kept or used for training */
const MODEL = "@cf/qwen/qwen3.8-27b";
const WAIT = 60_000;
export const MAX_PHOTOS = 2;
/** Length of one photo as text. The form shrinks photos to a small part of this. */
const MAX_PHOTO = 400_000;

const RULES = `You write the details for a figure in a small Malaysian anime figure shop. You get the figure's name and series, and photos of the figure or its box.
Write exactly 3 lines. Each line is one short, plain sentence of 6 to 14 words about something you can clearly see on the figure:
1. the outfit, with its colours
2. the pose and expression
3. the biggest thing not mentioned yet, such as a hat, headband, wings, a prop, or the colour and style of the hair
Rules:
- Only say what the photos clearly show. Leave out anything small or hard to make out, such as prints, clips, ties and jewellery. Never guess.
- The picture on the box is the figure. Do not describe the box, its background, its printed text, stickers or the display stand.
- Do not mention size, scale, material, maker, price, condition, rarity, or what comes in the box.
- Do not comment on the body or call anyone sexy. Describe clothes, pose, face and props.
- Simple English. No sales words such as stunning, exquisite, premium, perfect or must-have.
Reply with the 3 lines only: no numbers, bullets, quotes or headings.`;

export interface Writer {
  run(model: string, input: object): Promise<unknown>;
}

/** The answer as tidy lines for the details box. Empty when it is not usable. */
export function detailLines(answer: unknown): string {
  if (typeof answer !== "string") return "";
  const lines = answer.replace(/<think>[\s\S]*?<\/think>/g, "").split("\n")
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").replace(/[*"“”`]/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  // Anything much longer or shorter is the model talking about something else
  if (lines.length < 2 || lines.length > 4 || lines.some((line) => line.length > 160)) return "";
  return lines.join("\n");
}

export function usablePhotos(photos: unknown): photos is string[] {
  return Array.isArray(photos) && photos.length > 0 && photos.length <= MAX_PHOTOS
    && photos.every((p) => typeof p === "string" && p.length <= MAX_PHOTO && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p));
}

export async function describeFigure(ai: Writer, name: string, series: string, photos: string[]): Promise<string> {
  const about = `Name: ${name.trim().slice(0, 120) || "not given"}\nSeries: ${series.trim().slice(0, 120) || "not given"}`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const answer = (await Promise.race([
      ai.run(MODEL, {
        messages: [
          { role: "system", content: RULES },
          { role: "user", content: [{ type: "text", text: about }, ...photos.map((url) => ({ type: "image_url", image_url: { url } }))] },
        ],
        max_tokens: 2000, temperature: 0.2, reasoning_effort: "low",
      }),
      new Promise((_, stop) => { timer = setTimeout(() => stop(new Error("The writer took too long")), WAIT); }),
    ])) as { choices?: { message?: { content?: unknown } }[] } | null;
    return detailLines(answer?.choices?.[0]?.message?.content);
  } finally {
    clearTimeout(timer);
  }
}
