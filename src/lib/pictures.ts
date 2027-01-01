/** The only kinds of file the shop's storage takes, and the ending each is saved with */
const ENDINGS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };

/** The ending for a picture, or null for anything that isn't a plain picture. An SVG or a web page could run code on the shop's own address. */
export const pictureEnding = (type: unknown): string | null => (typeof type === "string" && Object.hasOwn(ENDINGS, type) ? ENDINGS[type] : null);
