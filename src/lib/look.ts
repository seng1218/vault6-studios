import type { Look } from "./festivals.ts";

/** The shop's everyday reds, by the names globals.css gives them. A theme turns each to its own colour and keeps it just as dark, so words stay easy to read. */
export const HOUSE = {
  "--v6-ink": "#22040b",
  "--v6-wine": "#470816",
  "--v6-cherry": "#6d1024",
  "--v6-surface": "#38060f",
  "--v6-surface-sm": "#300610",
  "--v6-surface-xs": "#2a050d",
  "--v6-field": "#30060f",
  "--v6-field-on": "#3a0712",
  "--v6-on-light": "#2a0710",
  "--v6-lit": "#8a1a30",
  "--v6-stage": "#5a0e20",
  "--v6-deep": "#120207",
  "--v6-counter": "#290610",
  "--v6-edge": "#9d515b",
  "--v6-edge-low": "#4d1420",
  "--v6-sky": "#8f4327",
  "--v6-sky-low": "#471414",
  "--v6-ribbon": "#9e223a",
  "--v6-lacquer": "#661328",
  "--v6-lacquer-mid": "#4c0d1e",
  "--v6-lacquer-low": "#1e040c",
} as const;

/** hue: what the shop's red becomes; second: what its green becomes. Degrees on the OKLCH wheel. */
const LOOKS: Record<Look, { hue: number; second: number; strength: number; lights: [string, string, string, string] } | { hue: null; lights: [string, string, string, string] }> = {
  christmas: { hue: null, lights: ["#ffeed6", "#408c6a", "#ffe2c4", "#d24a62"] },
  newyear: { hue: 285, second: 85, strength: 0.55, lights: ["#ffeed6", "#e3b04b", "#ffe2c4", "#a9b8f0"] },
  lunar: { hue: 27, second: 80, strength: 1.35, lights: ["#ffd23f", "#ff5a4d", "#ffd23f", "#ff9fb0"] },
  raya: { hue: 158, second: 92, strength: 0.72, lights: ["#ffd98a", "#8fd18a", "#ffeed6", "#e3b04b"] },
  harvest: { hue: 58, second: 130, strength: 0.72, lights: ["#f0c35c", "#d9502f", "#ffeed6", "#8fb85a"] },
  national: { hue: 264, second: 22, strength: 1.1, lights: ["#ffd23f", "#e2384d", "#ffffff", "#7f9bf2"] },
  deepavali: { hue: 345, second: 60, strength: 1.05, lights: ["#ffb347", "#ff6fb0", "#ffd98a", "#ff8a3d"] },
};

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function toOklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const p = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z, q = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  return { l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z, c: Math.hypot(p, q), h: ((Math.atan2(q, p) * 180) / Math.PI + 360) % 360 };
}

function toHex(l: number, c: number, h: number): string {
  const p = c * Math.cos((h * Math.PI) / 180), q = c * Math.sin((h * Math.PI) / 180);
  const x = (l + 0.3963377774 * p + 0.2158037573 * q) ** 3, y = (l - 0.1055613458 * p - 0.0638541728 * q) ** 3, z = (l - 0.0894841775 * p - 1.291485548 * q) ** 3;
  const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
  // A colour the screen cannot show gets a little greyer, never lighter
  if (c > 0.002 && rgb.some((v) => v < -0.0005 || v > 1.0005)) return toHex(l, c * 0.96, h);
  return `#${rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** One of the shop's reds or greens, in the colours of that look */
export function inLook(hex: string, look: Look | null): string {
  const to = look && LOOKS[look];
  if (!to || to.hue === null) return hex;
  const { l, c, h } = toOklch(hex);
  const green = h > 90 && h < 220;
  return toHex(l, c * (green ? 1.2 : to.strength), green ? to.second : to.hue);
}

/** What the whole site is painted with, for the page's outermost element. Nothing on an everyday page. */
export function lookColours(look: Look | null): Record<string, string> {
  if (!look) return {};
  const lights = Object.fromEntries(LOOKS[look].lights.map((colour, i) => [`--light-${i + 1}`, colour]));
  if (LOOKS[look].hue === null) return lights;
  return { ...lights, ...Object.fromEntries(Object.entries(HOUSE).map(([name, hex]) => [name, inLook(hex, look)])) };
}
