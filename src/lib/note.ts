// The short handwritten line under a figure's name. It is kept as one more line of her details, like
// [note: The moustache stays on.], because lines in square brackets were never shown to shoppers.

const NOTE_LINE = /^\s*\[note:(.*)\]\s*$/i;
export const MAX_NOTE = 100;

/** Takes the note out of a listing's details. Null when the listing says nothing about one. */
export function splitNote(highlights: string): { details: string; note: string | null } {
  const lines = highlights.split("\n");
  const at = lines.findIndex((line) => NOTE_LINE.test(line));
  if (at < 0) return { details: highlights, note: null };
  return { details: lines.filter((line) => !NOTE_LINE.test(line)).join("\n"), note: NOTE_LINE.exec(lines[at])![1].trim() };
}

/** An empty note is kept too: it means the shop took the line away */
export function joinNote(details: string, note: string | null): string {
  if (note === null) return details;
  return [details.trimEnd(), `[note: ${note.replace(/\s+/g, " ").trim()}]`].filter(Boolean).join("\n");
}
