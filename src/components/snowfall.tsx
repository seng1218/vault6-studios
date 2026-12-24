/** Delicate GPU-composited snowfall overlay for the holiday season. Pure CSS, pointer-events: none, stops under prefers-reduced-motion. */

interface Flake {
  left: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
  blur: number;
}

// Deterministic pseudo-random distribution so SSR and client hydration match with zero mismatch.
const FLAKES: Flake[] = Array.from({ length: 38 }, (_, i) => {
  const n1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const n2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
  const n3 = Math.sin(i * 39.425 + 7.89) * 18345.1234;
  const r1 = n1 - Math.floor(n1);
  const r2 = n2 - Math.floor(n2);
  const r3 = n3 - Math.floor(n3);
  const layer = i % 3; // 0 = distant fine, 1 = mid gentle, 2 = soft foreground bokeh
  const size = layer === 0 ? 2 + r1 * 1.4 : layer === 1 ? 3.2 + r1 * 1.6 : 4.8 + r1 * 2;
  const duration = layer === 0 ? 15 + r2 * 9 : layer === 1 ? 11 + r2 * 7 : 8 + r2 * 5;
  const opacity = layer === 0 ? 0.24 + r3 * 0.16 : layer === 1 ? 0.42 + r3 * 0.22 : 0.34 + r3 * 0.22;
  const drift = (r3 - 0.5) * (layer === 2 ? 72 : 44);
  return {
    left: Number(((i / 38) * 100 + (r1 - 0.5) * 4).toFixed(2)),
    size: Number(size.toFixed(1)),
    opacity: Number(opacity.toFixed(2)),
    duration: Number(duration.toFixed(2)),
    delay: Number((-r2 * duration).toFixed(2)),
    drift: Math.round(drift),
    blur: layer === 2 ? 0.8 : 0,
  };
});

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
