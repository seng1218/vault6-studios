import type { Look } from "@/lib/festivals";

/** What drifts over the page. CSS only, never in the way of a tap, and gone for people who ask for less motion. */
const PIECES: Record<Look, { count: number; scale: number; colours: string[] }> = {
  christmas: { count: 52, scale: 1, colours: ["#fffdfa"] },
  newyear: { count: 30, scale: 1.5, colours: ["#ffd98a", "#f7ebdf", "#e0a94a", "#a9b8f0"] },
  lunar: { count: 24, scale: 2.4, colours: ["#ffc2cd", "#ff9fb0", "#ffe3e6"] },
  raya: { count: 24, scale: 1.7, colours: ["#ffd98a", "#ffe9b8", "#cfe8a0"] },
  harvest: { count: 28, scale: 1.7, colours: ["#f0c35c", "#ffe09a", "#d9a03c"] },
  national: { count: 28, scale: 1.7, colours: ["#e2384d", "#f7ebdf", "#ffd23f", "#7f9bf2"] },
  deepavali: { count: 28, scale: 1.7, colours: ["#ffb347", "#ff8fc0", "#ffd98a"] },
};

const part = (n: number) => n - Math.floor(n);

/** The same scatter each time, so the server's page and the browser's match */
function scatter(count: number, scale: number) {
  return Array.from({ length: count }, (_, i) => {
    const r1 = part(Math.sin(i * 12.9898 + 1.23) * 43758.5453), r2 = part(Math.sin(i * 78.233 + 4.56) * 24634.6345), r3 = part(Math.sin(i * 39.425 + 7.89) * 18345.1234);
    const layer = i % 3; // far and fine, crisp, near and soft
    const size = layer === 0 ? 3 + r1 * 1.4 : layer === 1 ? 4.4 + r1 * 1.8 : 6 + r1 * 2.2;
    const duration = layer === 0 ? 14 + r2 * 8 : layer === 1 ? 10 + r2 * 6 : 7.5 + r2 * 4.5;
    return {
      left: `${((i / count) * 100 + (r1 - 0.5) * 3.5).toFixed(2)}%`,
      "--size": `${(size * scale).toFixed(1)}px`,
      opacity: Number((layer === 0 ? 0.42 + r3 * 0.2 : layer === 1 ? 0.65 + r3 * 0.25 : 0.55 + r3 * 0.28).toFixed(2)),
      filter: layer === 2 ? "blur(.7px)" : undefined,
      animationDuration: `${(duration * (scale > 1 ? 1.3 : 1)).toFixed(2)}s`,
      animationDelay: `${(-r2 * duration * 1.3).toFixed(2)}s`,
      "--drift": `${Math.round((r3 - 0.5) * (layer === 2 ? 76 : 48))}px`,
      "--turn": `${Math.round((r1 - 0.5) * 900)}deg`,
    };
  });
}

export function FestivePieces({ look }: { look: Look }) {
  const { count, scale, colours } = PIECES[look];
  return (
    <div className="festive-pieces" data-look={look} aria-hidden="true">
      {scatter(count, scale).map((style, i) => <span key={i} style={{ ...style, "--colour": colours[i % colours.length] } as React.CSSProperties} />)}
    </div>
  );
}
