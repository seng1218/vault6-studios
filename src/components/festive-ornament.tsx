import type { Look } from "@/lib/festivals";

const GOLD = "#e3b04b";

function Burst({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <line x1="0" y1={-r * 0.28} x2="0" y2={i % 2 ? -r * 0.66 : -r} stroke={i % 2 ? "#fff0cf" : GOLD} strokeWidth={i % 2 ? 1.2 : 1.8} />
          <circle cx="0" cy={(i % 2 ? -r * 0.66 : -r) - 2.6} r={i % 2 ? 0.9 : 1.4} fill={i % 2 ? "#fff0cf" : "#ffd98a"} />
        </g>
      ))}
      <circle r={r * 0.13} fill="#fff6e2" />
    </g>
  );
}

function Lantern({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 53)`}>
      <path d="M0 0 V9" stroke={GOLD} strokeWidth="1.2" />
      <rect x="-6" y="8" width="12" height="4" rx="1" fill={GOLD} stroke="#5a3608" strokeWidth=".6" />
      <ellipse cx="0" cy="23" rx="16" ry="12" fill="#d3202f" stroke="#5c0710" strokeWidth=".8" />
      <ellipse cx="0" cy="23" rx="9.5" ry="12" fill="none" stroke="#ffb09a" strokeOpacity=".6" strokeWidth=".9" />
      <ellipse cx="0" cy="23" rx="3.4" ry="12" fill="none" stroke="#ffb09a" strokeOpacity=".6" strokeWidth=".9" />
      <ellipse cx="0" cy="22" rx="9" ry="7" fill="#ffd08a" opacity=".3" />
      <rect x="-6" y="34" width="12" height="4" rx="1" fill={GOLD} stroke="#5a3608" strokeWidth=".6" />
      <path d="M-3 38 V50 M0 38 V53 M3 38 V50" stroke="#e8424f" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function Ketupat({ x, drop, s = 1 }: { x: number; drop: number; s?: number }) {
  const cell = 7;
  return (
    <g transform={`translate(${x} 53)`}>
      <path d={`M0 0 V${drop}`} stroke="#d8c36a" strokeWidth="1.2" />
      <g transform={`translate(0 ${drop}) scale(${s})`}>
        <path d="M-1 27 C-6 34 -5 40 -10 45 M1 27 C5 35 4 41 9 47" stroke="#8fb85a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <g transform="translate(0 14.8) rotate(45)">
          {Array.from({ length: 9 }, (_, i) => {
            const cx = (i % 3) - 1.5, cy = Math.floor(i / 3) - 1.5;
            return <rect key={i} x={cx * cell} y={cy * cell} width={cell} height={cell} fill={i % 2 ? "#e6cf62" : "#5f9a45"} stroke="#21401b" strokeWidth=".7" />;
          })}
        </g>
      </g>
    </g>
  );
}

function Paddy({ turn, length }: { turn: number; length: number }) {
  // Grains hang in pairs along the bent end of the stalk
  const at = (t: number) => ({ x: 46 * t * length, y: -34 * Math.sin(t * 2.5) * length });
  return (
    <g transform={`rotate(${turn})`}>
      <path d={`M0 0 ${Array.from({ length: 12 }, (_, i) => at((i + 1) / 12)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")}`} fill="none" stroke="#a8842f" strokeWidth="1.5" strokeLinejoin="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = at(0.42 + i * 0.07);
        return (
          <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
            <ellipse cx="-1.6" cy="3.6" rx="1.9" ry="3.8" transform="rotate(16)" fill="#f0c35c" stroke="#76520f" strokeWidth=".5" />
            <ellipse cx="2.4" cy="-2.6" rx="1.8" ry="3.4" transform="rotate(38)" fill="#d9a03c" stroke="#76520f" strokeWidth=".5" />
          </g>
        );
      })}
    </g>
  );
}

function Hibiscus() {
  return (
    <g transform="translate(88 38)">
      <path d="M-10 6 C-26 2 -34 10 -38 18 C-26 20 -14 18 -6 10 Z" fill="#2c6b45" stroke="#0f2c1b" strokeWidth=".7" />
      <path d="M10 8 C24 6 32 12 37 20 C26 21 14 19 6 12 Z" fill="#235a39" stroke="#0f2c1b" strokeWidth=".7" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path d="M0 0 C-12 -6 -13 -19 -5 -22 C-2 -24 2 -24 5 -22 C13 -19 12 -6 0 0 Z" fill="#d92038" stroke="#5c0713" strokeWidth=".8" />
          <path d="M0 -3 V-17 M-2 -5 L-6 -15 M2 -5 L6 -15" stroke="#8d0f22" strokeWidth=".8" strokeLinecap="round" />
        </g>
      ))}
      <circle r="4" fill="#7d0b1c" />
      <path d="M0 0 C5 -4 9 -9 15 -13" stroke="#ffe09a" strokeWidth="2" strokeLinecap="round" fill="none" />
      {[[10, -11], [13, -8], [16, -15], [12, -14], [17, -11]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.5" fill="#ffd23f" />)}
    </g>
  );
}

function OilLamp({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 27)`}>
      <circle cx="0" cy="-15" r="15" fill="#ffb347" opacity=".2" />
      <circle cx="0" cy="-14" r="8" fill="#ffd98a" opacity=".3" />
      <path d="M0 -24 C5 -17 5 -12 0 -9 C-5 -12 -5 -17 0 -24 Z" fill="#ffc34d" />
      <path d="M0 -18 C2.4 -14.5 2.2 -12 0 -10.5 C-2.2 -12 -2.4 -14.5 0 -18 Z" fill="#fff6dc" />
      <path d="M-15 -9 C-8 -6.5 8 -6.5 15 -9 C13 -1 7 1 0 1 C-7 1 -13 -1 -15 -9 Z" fill="#b8562a" stroke="#4a1a0a" strokeWidth=".8" />
      <path d="M-11 -4.5 C-5 -2.5 5 -2.5 11 -4.5" stroke="#ffd98a" strokeWidth="1.3" strokeDasharray=".1 3" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Sits on the crown of the gashapon machine, in its own coordinates */
export function FestiveOrnament({ look }: { look: Look }) {
  if (look === "newyear") return <><Burst x={92} y={30} r={24} /><Burst x={234} y={32} r={15} /></>;
  if (look === "lunar") return <><Lantern x={88} /><Lantern x={232} /></>;
  if (look === "raya") return <><Ketupat x={84} drop={7} /><Ketupat x={112} drop={2} s={0.7} /><Ketupat x={236} drop={5} s={0.9} /></>;
  if (look === "harvest") {
    return (
      <g transform="translate(78 50)">
        <Paddy turn={-38} length={1.05} /><Paddy turn={-14} length={1.15} /><Paddy turn={-60} length={0.8} />
        <path d="M-6 -4 L6 -8 L9 2 L-3 6 Z" fill="#b3263a" stroke="#4a0a14" strokeWidth=".7" />
        <path d="M-4 .5 L8 -3.5" stroke="#ffe09a" strokeWidth="1.2" strokeDasharray="2 1.6" />
      </g>
    );
  }
  if (look === "national") return <Hibiscus />;
  if (look === "deepavali") {
    return (
      <>
        {/* A string of marigolds along the rim */}
        {Array.from({ length: 27 }, (_, i) => {
          const x = 62 + i * 7.54, swag = Math.abs(Math.sin((i / 26) * Math.PI * 3)) * 9;
          return <circle key={i} cx={x.toFixed(1)} cy={(54 + swag).toFixed(1)} r="4.4" fill={i % 3 === 1 ? "#ffd23f" : "#f08a24"} stroke="#6b2c06" strokeWidth=".7" strokeDasharray="1.6 .8" />;
        })}
        <OilLamp x={100} /><OilLamp x={222} />
      </>
    );
  }
  return (
    <>
      {/* Snow along the crown */}
      <g fill="#f7ebdf">
        <path d="M73 27 Q92 22 114 27 Q131 31 142 26 L142 30 Q126 35 108 31 Q88 33 70 31 Z" fillOpacity=".84" />
        <path d="M178 26 Q196 22 218 26 Q234 25 247 28 L250 32 Q232 34 214 31 Q194 35 178 29 Z" fillOpacity=".8" />
        <path d="M58 45 Q74 42 94 45 Q84 48 58 47 Z" fillOpacity=".48" />
        <path d="M214 45 Q236 42 262 45 Q248 48 216 47 Z" fillOpacity=".44" />
      </g>
      {/* Holly */}
      <g transform="translate(86 43) rotate(-10)">
        <path d="M0 0 C-12 -10, -24 -10, -30 -3 C-21 1, -12 5, 0 2 Z" fill="#1b4d38" stroke="#0d261c" strokeWidth=".7" />
        <path d="M-2 0 C-10 -5, -18 -5, -26 -2" fill="none" stroke="#3c7d61" strokeOpacity=".65" strokeWidth=".8" />
        <path d="M2 0 C12 -11, 24 -12, 31 -5 C22 1, 13 5, 2 2 Z" fill="#235e46" stroke="#0d261c" strokeWidth=".7" />
        <path d="M4 0 C12 -5, 20 -6, 27 -3" fill="none" stroke="#4c9172" strokeOpacity=".65" strokeWidth=".8" />
        <path d="M1 1 C-4 10, -14 15, -20 12 C-12 6, -6 2, 1 1 Z" fill="#174230" stroke="#0d261c" strokeWidth=".7" />
        <circle cx="-4" cy="1" r="3.4" fill="#9a1932" stroke="#2a050c" strokeWidth=".6" />
        <circle cx="4" cy="2" r="3.4" fill="#b8233f" stroke="#2a050c" strokeWidth=".6" />
        <circle cx="0" cy="-3.5" r="3.5" fill="#c92b49" stroke="#2a050c" strokeWidth=".6" />
        <circle cx="-5" cy="-0.2" r="1" fill="#ffe6dc" opacity=".7" />
        <circle cx="3" cy="0.8" r="1" fill="#ffe6dc" opacity=".7" />
        <circle cx="-1" cy="-4.7" r="1" fill="#ffe6dc" opacity=".8" />
      </g>
    </>
  );
}
