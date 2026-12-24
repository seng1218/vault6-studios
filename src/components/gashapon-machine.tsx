"use client";

import { useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LIFT, calm, useCart } from "@/components/cart-provider";
import type { Festival } from "@/lib/festivals";
import { useCurrency } from "@/components/currency-provider";
import { conditionText, shelfHeight, type Figure } from "@/lib/figures";

type Phase = "idle" | "turning" | "dropping" | "sealed" | "cracking" | "revealed" | "gone";

interface ChamberCapsule {
  id: number;
  cx: number;
  cy: number;
  r: number;
  rot: number;
  top: string;
  bottom: string;
  tx: number;
  ty: number;
  spin: number;
  delay: number;
}

/** Fourteen moody two-tone frosted capsules resting inside the smoked glass globe. */
const CHAMBER_CAPSULES: ChamberCapsule[] = [
  // Back layer (deeper shadow)
  { id: 1, cx: 108, cy: 130, r: 22, rot: -26, top: "#3b101d", bottom: "#17050a", tx: -10, ty: -14, spin: -38, delay: 0.04 },
  { id: 2, cx: 158, cy: 118, r: 22, rot: 14, top: "#4c1a27", bottom: "#210910", tx: 8, ty: -18, spin: 42, delay: 0.08 },
  { id: 3, cx: 210, cy: 132, r: 22, rot: 34, top: "#34121b", bottom: "#16050a", tx: 12, ty: -12, spin: 34, delay: 0.02 },
  { id: 4, cx: 132, cy: 152, r: 23, rot: -12, top: "#5a2030", bottom: "#260a12", tx: -14, ty: -16, spin: -46, delay: 0.1 },
  { id: 5, cx: 186, cy: 150, r: 23, rot: 22, top: "#411622", bottom: "#1c060c", tx: 14, ty: -15, spin: 40, delay: 0.06 },
  // Middle layer
  { id: 6, cx: 92, cy: 168, r: 23, rot: -40, top: "#531c2b", bottom: "#1e070e", tx: -8, ty: -20, spin: -52, delay: 0.03 },
  { id: 7, cx: 228, cy: 168, r: 23, rot: 46, top: "#481825", bottom: "#1b060c", tx: 9, ty: -18, spin: 48, delay: 0.09 },
  { id: 8, cx: 120, cy: 186, r: 24, rot: 18, top: "#6f2538", bottom: "#280912", tx: -12, ty: -22, spin: -44, delay: 0.05 },
  { id: 9, cx: 164, cy: 174, r: 24, rot: -20, top: "#7a3040", bottom: "#2b0b14", tx: 6, ty: -24, spin: 56, delay: 0.01 },
  { id: 10, cx: 204, cy: 186, r: 24, rot: -32, top: "#602031", bottom: "#22070f", tx: 11, ty: -20, spin: 50, delay: 0.07 },
  // Foreground layer (catches the overhead downlight)
  { id: 11, cx: 98, cy: 204, r: 24, rot: 28, top: "#823848", bottom: "#2b0a14", tx: -10, ty: -16, spin: -36, delay: 0.04 },
  { id: 12, cx: 142, cy: 208, r: 25, rot: -14, top: "#a15866", bottom: "#350d18", tx: -6, ty: -22, spin: 44, delay: 0.02 },
  { id: 13, cx: 184, cy: 209, r: 25, rot: 16, top: "#8a3c4d", bottom: "#2d0b15", tx: 10, ty: -19, spin: -48, delay: 0.06 },
  { id: 14, cx: 224, cy: 204, r: 24, rot: -28, top: "#6b2636", bottom: "#240810", tx: 8, ty: -15, spin: 38, delay: 0.08 },
];

const SHELL_PALETTES: [top: string, bottom: string][] = [
  ["#7f2b3e", "#240710"],
  ["#295946", "#10241c"],
  ["#8c3d4d", "#290a13"],
  ["#5a1d2c", "#19040a"],
  ["#964857", "#2c0b15"],
  ["#234d3d", "#0e1f18"],
];

const LAYER_SHADES: [top: string, bottom: string][][] = [
  // Back layer (deepest shadow inside the smoked dome)
  [
    ["#3b101d", "#17050a"],
    ["#1c3f32", "#0c1d17"],
    ["#4c1a27", "#210910"],
    ["#34121b", "#16050a"],
    ["#521b2a", "#1e070e"],
  ],
  // Middle layer
  [
    ["#531c2b", "#1e070e"],
    ["#255342", "#10261e"],
    ["#6f2538", "#280912"],
    ["#7a3040", "#2b0b14"],
    ["#602031", "#22070f"],
  ],
  // Foreground layer (catches the warm downlight)
  [
    ["#823848", "#2b0a14"],
    ["#2f6651", "#142d23"],
    ["#a15866", "#350d18"],
    ["#8a3c4d", "#2d0b15"],
    ["#964b5a", "#300c16"],
  ],
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function randomizeCapsules(base: ChamberCapsule[]): ChamberCapsule[] {
  return base.map((c, idx) => {
    const layer = idx < 5 ? 0 : idx < 10 ? 1 : 2;
    const shades = LAYER_SHADES[layer];
    const [top, bottom] = shades[Math.floor(Math.random() * shades.length)];
    const dx = Math.round((Math.random() - 0.5) * 10);
    const dy = Math.round((Math.random() - 0.5) * 8);
    return {
      ...c,
      cx: clamp(c.cx + dx, 88, 232),
      cy: clamp(c.cy + dy, 114, 212),
      rot: Math.round((Math.random() - 0.5) * 130),
      top,
      bottom,
      tx: Math.round((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 10)),
      ty: -Math.round(12 + Math.random() * 12),
      spin: Math.round((Math.random() < 0.5 ? -1 : 1) * (32 + Math.random() * 26)),
      delay: Number((Math.random() * 0.1).toFixed(2)),
    };
  });
}

function randomPalette(): [string, string] {
  return SHELL_PALETTES[Math.floor(Math.random() * SHELL_PALETTES.length)];
}

function buildShuffledDeck(length: number, avoidIndex: number | null): number[] {
  const deck = Array.from({ length }, (_, i) => i);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (length > 1 && avoidIndex !== null && deck[0] === avoidIndex) {
    [deck[0], deck[1]] = [deck[1], deck[0]];
  }
  return deck;
}

export function GashaponMachine({ figures, festival = null }: { figures: Figure[]; festival?: Festival | null }) {
  const router = useRouter();
  const { takeHome } = useCart();
  const { formatPrice } = useCurrency();

  // Strictly enforce ready stock only — never allow sold-out or pre-order items to be drawn.
  const ready = useMemo(
    () => figures.filter((f) => !f.sold && !f.preorder && f.stock > 0),
    [figures],
  );

  const [phase, setPhase] = useState<Phase>("idle");
  const [pick, setPick] = useState<number | null>(null);
  const [turnCount, setTurnCount] = useState(0);
  const [capsules, setCapsules] = useState<ChamberCapsule[]>(CHAMBER_CAPSULES);
  const [palette, setPalette] = useState<[string, string]>(SHELL_PALETTES[0]);
  const deckRef = useRef<number[]>([]);
  const lastPickRef = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    // Randomize the visual capsules inside the dome on each page load after hydration.
    const raf = requestAnimationFrame(() => {
      setCapsules(randomizeCapsules(CHAMBER_CAPSULES));
      setPalette(randomPalette());
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    deckRef.current = [];
    lastPickRef.current = null;
  }, [ready.length]);

  // On a phone the machine can be off screen when the button is tapped, so bring it back into view.
  useEffect(() => {
    if (phase !== "turning" && phase !== "sealed" && phase !== "revealed") return;
    if (!window.matchMedia("(max-width: 759px)").matches) return;
    stageRef.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  }, [phase]);

  useEffect(() => {
    if (phase === "sealed" || phase === "revealed") {
      cardRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  if (ready.length === 0) {
    return (
      <section className="gutter fill" style={{ paddingTop: 40, paddingBottom: 70 }}>
        <h1 className="display big-title">Everyone’s gone home</h1>
        <p style={{ margin: "20px 0" }}>The gashapon is empty until our next ready-stock figures arrive.</p>
        <Link prefetch={false} href="/collection" className="btn">Visit the cabinet</Link>
      </section>
    );
  }

  const chosen = pick !== null ? ready[pick] ?? ready[0] : null;
  const spotlightActive = phase === "sealed" || phase === "cracking" || phase === "revealed" || phase === "gone";
  const busy = phase === "turning" || phase === "dropping" || phase === "cracking" || phase === "gone";

  const drawNextIndex = () => {
    if (deckRef.current.length === 0) {
      deckRef.current = buildShuffledDeck(ready.length, lastPickRef.current);
    }
    const next = deckRef.current.shift() ?? 0;
    lastPickRef.current = next;
    return next;
  };

  const turnDial = () => {
    if (busy) return;
    clearTimers();
    const nextIndex = drawNextIndex();
    setPick(nextIndex);
    setTurnCount((n) => n + 1);
    setPalette(randomPalette());
    if (calm()) {
      setCapsules(randomizeCapsules(CHAMBER_CAPSULES));
      setPhase("sealed");
      return;
    }
    setPhase("turning");
    timers.current.push(
      setTimeout(() => {
        setCapsules(randomizeCapsules(CHAMBER_CAPSULES));
        setPhase("dropping");
      }, 920),
      setTimeout(() => setPhase("sealed"), 1560),
    );
  };

  const crackOpen = () => {
    if (phase !== "sealed" || !chosen) return;
    clearTimers();
    if (calm()) {
      setPhase("revealed");
      return;
    }
    setPhase("cracking");
    timers.current.push(setTimeout(() => setPhase("revealed"), 480));
  };

  const resetMachine = () => {
    clearTimers();
    setPhase("idle");
  };

  const take = () => {
    if (phase !== "revealed" || !chosen) return;
    takeHome({ id: chosen.id, deploymentId: chosen.code, name: chosen.name, price: chosen.price });
    if (calm()) return router.push("/checkout");
    setPhase("gone");
    timers.current.push(setTimeout(() => router.push("/checkout"), LIFT));
  };

  const onStageKey = (e: React.KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "BUTTON" || tag === "A") return;
    e.preventDefault();
    if (phase === "idle" || phase === "revealed") turnDial();
    else if (phase === "sealed") crackOpen();
  };

  const boxSize = (f: Figure) => {
    if (!f.box) return { w: 204, h: 272 };
    const h = Math.min(312, Math.max(230, shelfHeight(f.box) + 18));
    return { h, w: (h * f.box.w) / f.box.h };
  };

  const clueParts = chosen
    ? [
        chosen.condition ? conditionText(chosen.condition) : "Checked by hand",
        chosen.maker ? `by ${chosen.maker}` : null,
        "ready to ship from Malaysia",
      ].filter(Boolean)
    : [];

  const statusText = (() => {
    if (phase === "turning") return "Turning the dial…";
    if (phase === "dropping") return "A capsule dropped…";
    if (phase === "sealed") return "Sealed capsule · Click to crack it open";
    if (phase === "cracking") return "Opening…";
    if (phase === "revealed" && chosen) return `Revealed · ${chosen.name}`;
    return `${ready.length} ready-stock ${ready.length === 1 ? "figure" : "figures"} sealed inside`;
  })();

  const actionLabel = (() => {
    if (phase === "turning" || phase === "dropping") return "Turning…";
    if (phase === "sealed") return "Crack it open";
    if (phase === "cracking") return "Opening…";
    if (phase === "revealed") return "Turn again";
    return "Turn the dial";
  })();

  const onPrimaryAction = () => {
    if (phase === "sealed") crackOpen();
    else turnDial();
  };

  return (
    <>
      <section className="gasha" aria-label="Mystery gashapon machine" onKeyDown={onStageKey}>
        {festival && (
          <p className="gasha-season gutter" data-away={spotlightActive}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
            </svg>
            <span className="note"><span>{festival.hello}</span> <span>{festival.line}</span></span>
          </p>
        )}
        <h1 className="display gutter" data-away={spotlightActive}>
          <span>Can’t choose?</span>
          <span>Turn the dial.</span>
        </h1>
        <p className="gasha-lead gutter" data-away={spotlightActive}>
          Every sealed capsule holds a ready-stock figure waiting on our shelf. No sold-out pieces, no pre-orders.
        </p>

        <div
          className="gasha-stage"
          ref={stageRef}
          tabIndex={0}
          aria-label="Interactive mystery gashapon machine. Press Space or click the dial to draw a ready-stock figure."
        >
          <div className="gasha-counter" aria-hidden="true" />
          <div className="gasha-beam" data-spotlight={spotlightActive} aria-hidden="true" />

          {/* The smoked-glass collector's gashapon unit */}
          <div className="gasha-unit-wrap" data-receded={spotlightActive}>
            <GashaponUnit
              phase={phase}
              turnKey={turnCount}
              capsules={capsules}
              capsulePalette={palette}
              onDialClick={turnDial}
              disabled={busy || spotlightActive}
            />
          </div>

          {/* Spotlight centerpiece: sealed mystery capsule -> cracking -> revealed ready-stock figure */}
          {spotlightActive && chosen && (
            <div className="gasha-spotlight" data-phase={phase}>
              {(phase === "sealed" || phase === "cracking") && (
                <button
                  type="button"
                  className="gasha-capsule-btn"
                  data-cracking={phase === "cracking"}
                  onClick={crackOpen}
                  disabled={phase !== "sealed"}
                  aria-label="Crack open the mystery capsule"
                >
                  <MysteryCapsule topColor={palette[0]} bottomColor={palette[1]} cracking={phase === "cracking"} />
                  {phase === "sealed" && <span className="gasha-tap-hint">Click to unseal</span>}
                </button>
              )}

              {(phase === "revealed" || phase === "gone") && (
                <div className="gasha-figure-wrap" data-gone={phase === "gone"}>
                  {chosen.box ? (
                    (() => {
                      const { w, h } = boxSize(chosen);
                      return (
                        <div className="gasha-box" style={{ width: w, height: h }}>
                          {/* eslint-disable @next/next/no-img-element */}
                          <span className="mirror" aria-hidden="true">
                            <img src={chosen.box.src} alt="" style={{ height: h }} />
                          </span>
                          <span className="edge" aria-hidden="true">
                            <img src={chosen.box.src} alt="" />
                          </span>
                          <ViewTransition name={`box-${chosen.id}`} share="box" default="none">
                            <img className="front" src={chosen.box.src} alt={chosen.name} />
                          </ViewTransition>
                          {/* eslint-enable @next/next/no-img-element */}
                        </div>
                      );
                    })()
                  ) : chosen.photos[0] ? (
                    <div className="gasha-print">
                      {/* eslint-disable @next/next/no-img-element */}
                      <img src={chosen.photos[0]} alt={chosen.name} />
                      {/* eslint-enable @next/next/no-img-element */}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}

          {/* Desktop overlay card; also renders cleanly below the stage on mobile via CSS */}
          {spotlightActive && chosen && (
            <div className="gasha-card" role="status" tabIndex={-1} ref={cardRef}>
              {phase === "sealed" || phase === "cracking" ? (
                <>
                  <p className="gasha-eyebrow">
                    Capsule #{String(turnCount).padStart(2, "0")} · Sealed · Ready stock
                  </p>
                  <p className="display" style={{ fontSize: "clamp(40px,4.4vw,56px)", lineHeight: 0.96, marginTop: 6 }}>
                    Something is inside.
                  </p>
                  <p className="note" style={{ margin: "12px 0 20px", fontSize: 19, lineHeight: 1.5, opacity: 0.9 }}>
                    {clueParts.join(" · ")}.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    <button type="button" className="btn" onClick={crackOpen} disabled={phase !== "sealed"}>
                      {phase === "cracking" ? "Opening…" : "Crack it open"}
                    </button>
                    <button type="button" className="btn-line" onClick={resetMachine} disabled={phase !== "sealed"}>
                      Put it back
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="gasha-eyebrow">
                    Ready stock · {conditionText(chosen.condition)} · {chosen.stock === 1 ? "Last one" : `${chosen.stock} in stock`}
                  </p>
                  <p className="display" style={{ fontSize: "clamp(40px,4.6vw,58px)", lineHeight: 0.95, marginTop: 4 }}>
                    {chosen.name}
                  </p>
                  <p style={{ margin: "4px 0 14px" }}>{chosen.series}</p>
                  {chosen.note && (
                    <p className="note" style={{ marginBottom: 16, fontSize: 20, lineHeight: 1.5 }}>
                      {chosen.note}
                    </p>
                  )}
                  <p className="price" style={{ marginBottom: 18, fontSize: 42, lineHeight: 1 }}>
                    {formatPrice(chosen.price)}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    <button type="button" className="btn" onClick={take}>Take her home</button>
                    <button type="button" className="btn-line" onClick={turnDial}>Turn again</button>
                  </div>
                  <Link prefetch={false} href={`/collection/${chosen.id}`} className="text-link" style={{ marginTop: 10 }}>
                    Look at her first
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="bar gutter">
        <div className="gasha-about" style={{ maxWidth: "36em", flex: "1 1 280px" }}>
          <p className="gasha-status" aria-live="polite">
            <span className="gasha-dot" data-active={phase !== "idle"} aria-hidden="true" />
            <strong>{statusText}</strong>
          </p>
          <p style={{ fontSize: 16, opacity: 0.88 }}>
            Free to turn — every capsule holds a ready-stock figure, never sold-out items.{" "}
            <Link prefetch={false} href="/collection" className="text-link">Or browse the whole cabinet</Link>
          </p>
        </div>
        <div className="gasha-turn" data-open={phase === "revealed" || phase === "gone"}>
          <span className="gasha-keys" aria-hidden="true">
            {phase === "sealed" ? "Space to open" : "Space to turn"}
          </span>
          {phase === "revealed" && (
            <button type="button" className="btn-line" onClick={resetMachine}>
              Back to machine
            </button>
          )}
          <button type="button" className="btn" disabled={busy} onClick={onPrimaryAction}>
            {actionLabel}
          </button>
        </div>
      </section>
    </>
  );
}

/** Realistic darkroom Japanese smoked-glass & anodized-gunmetal gashapon machine. */
function GashaponUnit({
  phase,
  turnKey,
  capsules,
  capsulePalette,
  onDialClick,
  disabled,
}: {
  phase: Phase;
  turnKey: number;
  capsules: ChamberCapsule[];
  capsulePalette: [string, string];
  onDialClick: () => void;
  disabled: boolean;
}) {
  const turning = phase === "turning";
  const dropping = phase === "dropping";

  return (
    <div className="gasha-unit" data-turning={turning} data-dropping={dropping}>
      <svg
        viewBox="0 0 320 444"
        className="gasha-svg"
        role="img"
        aria-label="Smoked-glass gashapon machine filled with sealed mystery capsules"
      >
        <defs>
          <filter id="gasha-drop-shadow" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor="#090104" floodOpacity=".78" />
          </filter>
          <linearGradient id="gasha-gunmetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#161418" />
            <stop offset=".16" stopColor="#35393f" />
            <stop offset=".34" stopColor="#585f67" />
            <stop offset=".52" stopColor="#262a2f" />
            <stop offset=".78" stopColor="#464d54" />
            <stop offset="1" stopColor="#121114" />
          </linearGradient>
          <linearGradient id="gasha-lacquer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1e040c" />
            <stop offset=".18" stopColor="#4c0d1e" />
            <stop offset=".38" stopColor="#661328" />
            <stop offset=".68" stopColor="#3c0916" />
            <stop offset="1" stopColor="#190309" />
          </linearGradient>
          <linearGradient id="gasha-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef2f5" />
            <stop offset=".26" stopColor="#adb6be" />
            <stop offset=".52" stopColor="#4f575f" />
            <stop offset=".78" stopColor="#d3dbe1" />
            <stop offset="1" stopColor="#272c31" />
          </linearGradient>
          <radialGradient id="gasha-dome-bg" cx=".5" cy=".3" r=".72">
            <stop offset="0" stopColor="#3d1320" stopOpacity=".72" />
            <stop offset=".55" stopColor="#1c060d" stopOpacity=".86" />
            <stop offset="1" stopColor="#0e0206" stopOpacity=".96" />
          </radialGradient>
          <radialGradient id="gasha-lamp-glow" cx=".5" cy="0" r=".85">
            <stop offset="0" stopColor="#ffe7cb" stopOpacity=".42" />
            <stop offset=".48" stopColor="#ffbda3" stopOpacity=".12" />
            <stop offset="1" stopColor="#ffbda3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gasha-glass-glint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff3e6" stopOpacity=".24" />
            <stop offset=".1" stopColor="#fff3e6" stopOpacity=".04" />
            <stop offset=".5" stopColor="#fff3e6" stopOpacity="0" />
            <stop offset=".88" stopColor="#fff3e6" stopOpacity=".05" />
            <stop offset="1" stopColor="#fff3e6" stopOpacity=".22" />
          </linearGradient>
          <radialGradient id="gasha-chute-light" cx=".5" cy=".15" r=".8">
            <stop offset="0" stopColor="#ffe7cb" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffe7cb" stopOpacity="0" />
          </radialGradient>
          <clipPath id="gasha-chamber-clip">
            <rect x="64" y="48" width="192" height="178" rx="18" />
          </clipPath>
          <clipPath id="gasha-chute-clip">
            <rect x="108" y="352" width="104" height="54" rx="4" />
          </clipPath>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="160" cy="432" rx="112" ry="11" fill="#090104" opacity=".78" />

        <g filter="url(#gasha-drop-shadow)">
          {/* Base plinth & rubber feet */}
          <rect x="74" y="421" width="26" height="8" rx="2" fill="#141316" />
          <rect x="220" y="421" width="26" height="8" rx="2" fill="#141316" />
          <rect x="52" y="410" width="216" height="13" rx="3" fill="url(#gasha-gunmetal)" stroke="#758089" strokeOpacity=".28" strokeWidth="1" />

          {/* Lower lacquered dispenser cabinet */}
          <rect x="58" y="232" width="204" height="180" rx="5" fill="url(#gasha-lacquer)" stroke="#f7ebdf" strokeOpacity=".16" strokeWidth="1" />
          {/* Side vertical metallic trim strips */}
          <rect x="58" y="232" width="10" height="180" rx="2" fill="url(#gasha-gunmetal)" opacity=".72" />
          <rect x="252" y="232" width="10" height="180" rx="2" fill="url(#gasha-gunmetal)" opacity=".72" />
          {/* Mid collar separating globe from cabinet */}
          <rect x="54" y="224" width="212" height="14" rx="3" fill="url(#gasha-gunmetal)" stroke="#c8d1d8" strokeOpacity=".26" strokeWidth="1" />
          <line x1="60" y1="227" x2="260" y2="227" stroke="#ffffff" strokeOpacity=".22" strokeWidth="1" />

          {/* Subtle engraved collector plate */}
          <rect x="86" y="246" width="96" height="22" rx="2" fill="#18040a" stroke="#f7ebdf" strokeOpacity=".24" strokeWidth=".9" />
          <text
            x="134"
            y="261"
            textAnchor="middle"
            fill="#f7ebdf"
            fillOpacity=".82"
            fontSize="11"
            letterSpacing="1.6"
            style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
          >
            Vault 6 · Winter 06
          </text>

          {/* Token slot detail on right */}
          <rect x="206" y="246" width="32" height="28" rx="2.5" fill="url(#gasha-gunmetal)" stroke="#b6c0c8" strokeOpacity=".35" strokeWidth=".8" />
          <rect x="220" y="252" width="4" height="16" rx="1.2" fill="#0b0205" />
          <circle cx="212" cy="252" r="1.2" fill="#121417" />
          <circle cx="232" cy="252" r="1.2" fill="#121417" />

          {/* Smoked glass capsule chamber */}
          <rect x="64" y="48" width="192" height="178" rx="18" fill="url(#gasha-dome-bg)" stroke="#f7ebdf" strokeOpacity=".2" strokeWidth="1.2" />

          {/* Interior mist + 14 tumbling mysterious capsules */}
          <g clipPath="url(#gasha-chamber-clip)">
            <ellipse cx="160" cy="54" rx="88" ry="64" fill="url(#gasha-lamp-glow)" />

            {capsules.map((c) => (
              <g
                key={`${c.id}-${turning ? turnKey : 0}`}
                className="gasha-chamber-cap"
                style={
                  {
                    transformOrigin: `${c.cx}px ${c.cy}px`,
                    "--tx": `${c.tx}px`,
                    "--ty": `${c.ty}px`,
                    "--spin": `${c.spin}deg`,
                    "--delay": `${c.delay}s`,
                  } as React.CSSProperties
                }
              >
                <g transform={`translate(${c.cx} ${c.cy}) rotate(${c.rot})`}>
                  {/* Bottom opaque matte shell */}
                  <path d={`M ${-c.r} 0 A ${c.r} ${c.r} 0 0 0 ${c.r} 0 Z`} fill={c.bottom} />
                  {/* Top frosted translucent shell */}
                  <path d={`M ${-c.r} 0 A ${c.r} ${c.r} 0 0 1 ${c.r} 0 Z`} fill={c.top} fillOpacity=".88" />
                  {/* Faint shadowed mystery silhouette inside */}
                  <ellipse cx="0" cy="-5" rx={c.r * 0.36} ry={c.r * 0.28} fill="#140308" opacity=".45" />
                  {/* Equatorial seam line */}
                  <line x1={-c.r} y1="0" x2={c.r} y2="0" stroke="#f7ebdf" strokeOpacity=".28" strokeWidth="1.1" />
                  {/* Outer shell rim */}
                  <circle cx="0" cy="0" r={c.r - 0.5} fill="none" stroke="#f7ebdf" strokeOpacity=".16" strokeWidth=".8" />
                  {/* Curved specular arc */}
                  <path
                    d={`M ${-c.r * 0.58} ${-c.r * 0.32} A ${c.r * 0.72} ${c.r * 0.72} 0 0 1 ${c.r * 0.22} ${-c.r * 0.66}`}
                    fill="none"
                    stroke="#fff3e6"
                    strokeOpacity=".36"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ))}

            {/* Curved smoked-glass reflection overlay */}
            <rect x="64" y="48" width="192" height="178" rx="18" fill="url(#gasha-glass-glint)" />
            <path d="M80 64 V210" stroke="#fff6ec" strokeOpacity=".14" strokeWidth="5" strokeLinecap="round" />
            <path d="M242 74 V204" stroke="#fff6ec" strokeOpacity=".08" strokeWidth="2.5" strokeLinecap="round" />
            {/* Inner vignette along top/bottom glass edges */}
            <rect x="64" y="48" width="192" height="22" fill="#0d0206" opacity=".48" />
            <rect x="64" y="210" width="192" height="18" fill="#0d0206" opacity=".55" />
          </g>

          {/* Top machined gunmetal crown cap & lock cylinder */}
          <path d="M62 48 L74 26 H246 L258 48 Z" fill="url(#gasha-gunmetal)" stroke="#cfd7dd" strokeOpacity=".26" strokeWidth="1" />
          <rect x="56" y="44" width="208" height="10" rx="2.5" fill="url(#gasha-gunmetal)" stroke="#cfd7dd" strokeOpacity=".22" strokeWidth=".9" />
          <rect x="142" y="16" width="36" height="12" rx="2.5" fill="url(#gasha-chrome)" stroke="#1b1f23" strokeWidth=".9" />
          <circle cx="160" cy="22" r="2.2" fill="#171a1e" />

          {/* Soft winter frost & snow dusting along the crown */}
          <path
            d="M73 27 Q92 22 114 27 Q131 31 142 26 L142 30 Q126 35 108 31 Q88 33 70 31 Z"
            fill="#f7ebdf"
            fillOpacity=".84"
          />
          <path
            d="M178 26 Q196 22 218 26 Q234 25 247 28 L250 32 Q232 34 214 31 Q194 35 178 29 Z"
            fill="#f7ebdf"
            fillOpacity=".8"
          />
          <path d="M58 45 Q74 42 94 45 Q84 48 58 47 Z" fill="#f7ebdf" fillOpacity=".48" />
          <path d="M214 45 Q236 42 262 45 Q248 48 216 47 Z" fill="#f7ebdf" fillOpacity=".44" />

          {/* Tasteful darkroom pine & winter holly sprig tucked on upper-left crown */}
          <g transform="translate(86 43) rotate(-10)">
            <path d="M0 0 C-12 -10, -24 -10, -30 -3 C-21 1, -12 5, 0 2 Z" fill="#1b4d38" stroke="#0d261c" strokeWidth=".7" />
            <path d="M-2 0 C-10 -5, -18 -5, -26 -2" fill="none" stroke="#3c7d61" strokeOpacity=".65" strokeWidth=".8" />
            <path d="M2 0 C12 -11, 24 -12, 31 -5 C22 1, 13 5, 2 2 Z" fill="#235e46" stroke="#0d261c" strokeWidth=".7" />
            <path d="M4 0 C12 -5, 20 -6, 27 -3" fill="none" stroke="#4c9172" strokeOpacity=".65" strokeWidth=".8" />
            <path d="M1 1 C-4 10, -14 15, -20 12 C-12 6, -6 2, 1 1 Z" fill="#174230" stroke="#0d261c" strokeWidth=".7" />
            {/* Three winter holly berries */}
            <circle cx="-4" cy="1" r="3.4" fill="#9a1932" stroke="#2a050c" strokeWidth=".6" />
            <circle cx="4" cy="2" r="3.4" fill="#b8233f" stroke="#2a050c" strokeWidth=".6" />
            <circle cx="0" cy="-3.5" r="3.5" fill="#c92b49" stroke="#2a050c" strokeWidth=".6" />
            <circle cx="-5" cy="-0.2" r="1" fill="#ffe6dc" opacity=".7" />
            <circle cx="3" cy="0.8" r="1" fill="#ffe6dc" opacity=".7" />
            <circle cx="-1" cy="-4.7" r="1" fill="#ffe6dc" opacity=".8" />
          </g>

          {/* Recessed rotary crank dial housing */}
          <circle cx="160" cy="306" r="41" fill="#120307" stroke="#f7ebdf" strokeOpacity=".2" strokeWidth="1" />
          <circle cx="160" cy="306" r="35" fill="url(#gasha-chrome)" stroke="#171a1e" strokeWidth="1.2" />
          <circle cx="160" cy="306" r="27" fill="#1c1f24" stroke="#9aa4ac" strokeOpacity=".45" strokeWidth="1" />
          {/* Tactile knurling ticks around bezel */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="160"
              y1="274"
              x2="160"
              y2="278"
              stroke="#1b1e22"
              strokeOpacity=".65"
              strokeWidth="1.4"
              transform={`rotate(${deg} 160 306)`}
            />
          ))}

          {/* Rotating machined chrome T-bar crank */}
          <g
            key={`dial-${turnKey}`}
            className="gasha-dial-rotor"
            style={{ transformOrigin: "160px 306px" }}
          >
            <rect x="131" y="299" width="58" height="14" rx="4" fill="url(#gasha-chrome)" stroke="#16191d" strokeWidth="1" />
            <line x1="136" y1="303" x2="184" y2="303" stroke="#ffffff" strokeOpacity=".6" strokeWidth="1.2" />
            <circle cx="160" cy="306" r="9.5" fill="url(#gasha-gunmetal)" stroke="#d8e0e6" strokeWidth="1.1" />
            <circle cx="160" cy="306" r="3.2" fill="#d8e0e6" />
          </g>

          {/* Recessed pickup chute with warm tray glow */}
          <rect x="104" y="348" width="112" height="60" rx="5" fill="#100206" stroke="#c8d1d8" strokeOpacity=".28" strokeWidth="1.1" />
          <g clipPath="url(#gasha-chute-clip)">
            <rect x="108" y="352" width="104" height="54" fill="#0d0105" />
            <rect x="108" y="352" width="104" height="54" fill="url(#gasha-chute-light)" opacity={dropping ? 0.95 : 0.32} />

            {/* Dropping capsule animation inside chute */}
            {dropping && (
              <g className="gasha-drop-cap">
                <g transform="translate(160 384) rotate(-14)">
                  <path d="M -18 0 A 18 18 0 0 0 18 0 Z" fill={capsulePalette[1]} />
                  <path d="M -18 0 A 18 18 0 0 1 18 0 Z" fill={capsulePalette[0]} />
                  <line x1="-18" y1="0" x2="18" y2="0" stroke="#ffe9d6" strokeOpacity=".75" strokeWidth="1.4" />
                  <path d="M -10 -5 A 13 13 0 0 1 4 -12" fill="none" stroke="#fff6ec" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>
            )}

            {/* Smoked acrylic chute flap */}
            <rect x="108" y="352" width="104" height="46" fill="#2a0913" fillOpacity=".28" />
            <path d="M114 358 L142 396" stroke="#fff3e6" strokeOpacity=".12" strokeWidth="6" />
            <line x1="108" y1="398" x2="212" y2="398" stroke="#f7ebdf" strokeOpacity=".24" strokeWidth="1" />
          </g>
        </g>
      </svg>

      {/* Accessible invisible hit target aligned directly over the chrome rotary crank */}
      <button
        type="button"
        className="gasha-dial-hit"
        onClick={onDialClick}
        disabled={disabled}
        aria-label="Turn the gashapon dial"
        title="Turn the dial"
      />
    </div>
  );
}

/** Enlarged spotlight two-piece frosted mystery capsule that cracks cleanly open on click. */
function MysteryCapsule({
  topColor,
  bottomColor,
  cracking,
}: {
  topColor: string;
  bottomColor: string;
  cracking: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="gasha-big-cap"
      data-cracking={cracking}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="cap-core-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff4e6" stopOpacity=".92" />
          <stop offset=".45" stopColor="#ffd8bd" stopOpacity=".38" />
          <stop offset="1" stopColor="#ffd8bd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cap-top-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".24" />
          <stop offset=".45" stopColor={topColor} stopOpacity=".9" />
          <stop offset="1" stopColor="#140308" stopOpacity=".95" />
        </linearGradient>
        <linearGradient id="cap-bot-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bottomColor} />
          <stop offset=".6" stopColor="#18040a" />
          <stop offset="1" stopColor="#090104" />
        </linearGradient>
      </defs>

      {/* Warm internal light bloom revealed along the seam and on crack */}
      <circle className="cap-bloom" cx="110" cy="110" r="88" fill="url(#cap-core-glow)" />

      {/* Bottom opaque lacquer half */}
      <g className="cap-bottom">
        <path d="M 32 110 A 78 78 0 0 0 188 110 Z" fill="url(#cap-bot-shade)" stroke="#f7ebdf" strokeOpacity=".22" strokeWidth="1.2" />
        <ellipse cx="110" cy="110" rx="78" ry="8" fill="#110206" stroke="#f7ebdf" strokeOpacity=".34" strokeWidth="1" />
        <text
          x="110"
          y="156"
          textAnchor="middle"
          fill="#f7ebdf"
          fillOpacity=".32"
          fontSize="20"
          letterSpacing="2"
          style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
        >
          06
        </text>
      </g>

      {/* Equatorial mysterious light leak along the seam */}
      <ellipse className="cap-seam" cx="110" cy="110" rx="78" ry="4" fill="#fff0dc" />

      {/* Top frosted translucent half */}
      <g className="cap-top">
        <path d="M 32 110 A 78 78 0 0 1 188 110 Z" fill={topColor} fillOpacity=".86" />
        <path d="M 32 110 A 78 78 0 0 1 188 110 Z" fill="url(#cap-top-shade)" stroke="#f7ebdf" strokeOpacity=".26" strokeWidth="1.2" />
        {/* Faint enigmatic silhouette inside the frosted dome */}
        <path d="M 88 106 Q 110 56 132 106 Z" fill="#140308" opacity=".4" />
        {/* Curved glass highlight */}
        <path d="M 56 86 A 58 58 0 0 1 114 48" fill="none" stroke="#fff6ec" strokeOpacity=".5" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 134 52 A 58 58 0 0 1 154 66" fill="none" stroke="#fff6ec" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
