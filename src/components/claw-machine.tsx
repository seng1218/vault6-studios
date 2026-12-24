"use client";

import { useEffect, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LIFT, calm, useCart } from "@/components/cart-provider";
import { useCurrency } from "@/components/currency-provider";
import { shelfHeight, type Figure } from "@/lib/figures";

type Phase = "idle" | "down" | "grip" | "up" | "won" | "gone";

const REST = 36; // cable length when the claw waits at the top
// The machine is never narrower than this: a phone sees part of it. Worked out by the browser, so
// nothing moves when the page wakes up.
const INNER = "max(100cqw, 1120px)";

export function ClawMachine({ figures }: { figures: Figure[] }) {
  const router = useRouter();
  const { takeHome } = useCart();
  const { formatPrice } = useCurrency();
  const [pick, setPick] = useState(Math.min(5, figures.length - 1));
  const [phase, setPhase] = useState<Phase>("idle");
  const [width, setWidth] = useState(1280);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.clientWidth));
    watch.observe(el);
    const running = timers.current;
    return () => {
      watch.disconnect();
      running.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (phase !== "won") return;
    card.current?.focus({ preventScroll: true });
    // On a small phone the card can end below the screen
    card.current?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [phase]);

  if (figures.length === 0) {
    return (
      <section className="gutter fill" style={{ paddingTop: 40, paddingBottom: 70 }}>
        <h1 className="display big-title">Everyone’s gone home</h1>
        <p style={{ margin: "20px 0" }}>The machine is empty until our next figures arrive.</p>
        <Link prefetch={false} href="/collection" className="btn">Visit the cabinet</Link>
      </section>
    );
  }

  const size = (f: Figure) => {
    const h = shelfHeight(f.box!);
    return { h, w: (h * f.box!.w) / f.box!.h };
  };
  const count = figures.length;
  const chosen = figures[pick];
  const phone = width < 760;
  const gap = count > 1 ? Math.min(0.121, 0.847 / (count - 1)) : 0;
  /** Where a box stands, as a share of the machine's width */
  const x = (k: number) => 0.5 + (k - (count - 1) / 2) * gap;
  const floor = (k: number) => (k % 2 ? 134 : 96);
  const low = phase === "down" || phase === "grip";
  const gone = phase === "gone";
  const held = phase === "up" || phase === "won" || gone;
  /** How far short of the stage's full height (--stage in shop.css) the claw stops */
  const above = floor(pick) + size(chosen).h + 110;
  const carry = held && !phone ? 0.74 : x(pick);
  const pan = `min(0px, max(100cqw - ${INNER}, 50cqw - ${carry} * ${INNER}))`;
  const cable = low ? `calc(var(--stage) - ${above}px)` : gone ? "0px" : `${REST}px`;
  const open = phase === "idle" ? 12 : phase === "down" ? 16 : -4;

  const play = (k: number) => {
    if (phase !== "idle") return;
    const travels = k !== pick;
    setPick(k);
    if (calm()) return setPhase("won");
    let at = travels ? 420 : 0;
    const steps: [Phase, number][] = [["down", 850], ["grip", 320], ["up", 950], ["won", 0]];
    timers.current = steps.map(([next, lasts]) => {
      const timer = setTimeout(() => setPhase(next), at);
      at += lasts;
      return timer;
    });
  };
  const move = (by: number) => {
    if (phase === "idle") setPick(Math.max(0, Math.min(count - 1, pick + by)));
  };
  const take = () => {
    if (phase !== "won") return;
    takeHome({ id: chosen.id, deploymentId: chosen.code, name: chosen.name, price: chosen.price });
    if (calm()) return router.push("/checkout");
    // The claw carries her out of the machine before the cart opens
    setPhase("gone");
    timers.current.push(setTimeout(() => router.push("/checkout"), LIFT));
  };

  const vars = { "--move": held ? ".95s" : ".4s", "--drop": gone ? `${LIFT}ms` : held ? ".95s" : ".8s" } as React.CSSProperties;

  return (
    <>
      <section className="claw" aria-label="Claw machine" style={vars}>
        <h1 className="display gutter" data-away={held}>
          <span>Can’t choose?</span>
          <span>Let the claw.</span>
        </h1>
        <div className="claw-stage" ref={stage}>
          <div className="claw-floor" />
          <div className="claw-rail" />
          <div className="claw-pan" style={{ width: INNER, transform: `translateX(${pan})` }}>
            <div className="claw-light" style={{ left: `${carry * 100}%` }} />
            {figures.map((f, k) => {
              const { w, h } = size(f);
              const lifted = held && k === pick;
              return (
                <button
                  key={f.id}
                  type="button"
                  className="claw-box"
                  aria-label={`Pick ${f.name}`}
                  onClick={() => play(k)}
                  style={{
                    bottom: floor(k), left: `calc(${x(k) * 100}% - ${w / 2}px)`, width: w, height: h, zIndex: lifted ? 6 : k % 2 ? 1 : 3,
                    transform: lifted ? `translate(calc(${carry - x(k)} * ${INNER}), calc(${REST + above}px - ${gone ? 2 : 1} * var(--stage)))` : undefined,
                    transition: gone ? `transform ${LIFT}ms ease-in` : undefined,
                  }}
                >
                  {/* eslint-disable @next/next/no-img-element */}
                  <span className="mirror" style={{ opacity: lifted ? 0 : 0.2 }}><img src={f.box!.src} alt="" style={{ height: h }} /></span>
                  <span className="edge"><img src={f.box!.src} alt="" /></span>
                  <ViewTransition name={`box-${f.id}`} share="box" default="none"><img className="front" src={f.box!.src} alt="" /></ViewTransition>
                  <span className="dark" style={{ opacity: k === pick ? 0 : 0.4 }} />
                  {/* eslint-enable @next/next/no-img-element */}
                </button>
              );
            })}
            <div className="claw-arm" style={{ left: `${carry * 100}%` }} aria-hidden="true">
              <div className="cart" />
              <div className="cable" style={{ height: cable }} />
              <div className="hand" style={{ transform: `translateY(${gone ? `calc(${REST}px - var(--stage))` : cable})`, transition: gone ? `transform ${LIFT}ms ease-in` : undefined }}><ClawHand open={open} /></div>
            </div>
          </div>
          {(phase === "won" || gone) && (
            <div className="claw-card" role="status" tabIndex={-1} ref={card}>
              <p className="display" style={{ fontSize: "clamp(40px,4.6vw,58px)", lineHeight: 0.95 }}>{chosen.name}</p>
              <p style={{ margin: "4px 0 14px" }}>{chosen.series}</p>
              {chosen.note && <p className="note" style={{ marginBottom: 16, fontSize: 20, lineHeight: 1.5 }}>{chosen.note}</p>}
              <p className="price" style={{ marginBottom: 18, fontSize: 42, lineHeight: 1 }}>{formatPrice(chosen.price)}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button type="button" className="btn" onClick={take}>Take her home</button>
                <button type="button" className="btn-line" onClick={() => setPhase("idle")}>Put her back</button>
              </div>
              <Link prefetch={false} href={`/collection/${chosen.id}`} className="text-link" style={{ marginTop: 10 }}>Look at her first</Link>
            </div>
          )}
        </div>
        <div className="claw-controls" data-busy={phase === "won" || gone}>
          <button type="button" className="btn-line" style={{ padding: "0 15px" }} aria-label="Move claw left" onClick={() => move(-1)}><Arrow d="M8 1 L1 8 L8 15 M1 8 H22" /></button>
          <button type="button" className="btn-line" style={{ padding: "0 15px" }} aria-label="Move claw right" onClick={() => move(1)}><Arrow d="M14 1 L21 8 L14 15 M21 8 H0" /></button>
          <button type="button" className="btn" onClick={() => play(pick)}>Drop the claw</button>
        </div>
      </section>
      <section className="bar gutter">
        <p style={{ maxWidth: "33em", flex: "1 1 280px" }}>
          Every box in the machine is one we have in stock. It’s free to play and the claw always wins. You only pay if you take her home.{" "}
          <Link prefetch={false} href="/collection" className="text-link">Or browse the whole cabinet</Link>
        </p>
      </section>
    </>
  );
}

function Arrow({ d }: { d: string }) {
  return <svg aria-hidden="true" width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2"><path d={d} /></svg>;
}

function ClawHand({ open }: { open: number }) {
  const turn = (deg: number) => ({ transform: `rotate(${deg}deg)` });
  return (
    <svg width="140" height="130" viewBox="0 0 140 130" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="claw-left"><stop offset="0" stopColor="#e7ebee" /><stop offset=".45" stopColor="#8f989f" /><stop offset="1" stopColor="#3b4146" /></linearGradient>
        <linearGradient id="claw-right"><stop offset="0" stopColor="#6d757c" /><stop offset=".5" stopColor="#c4cbd1" /><stop offset="1" stopColor="#4a5157" /></linearGradient>
        <linearGradient id="claw-hub"><stop offset="0" stopColor="#33383d" /><stop offset=".22" stopColor="#eef1f3" /><stop offset=".42" stopColor="#8b949b" /><stop offset=".75" stopColor="#50575d" /><stop offset="1" stopColor="#24282c" /></linearGradient>
      </defs>
      <path d="M63 56 L77 56 L74 112 L70 118 L66 112 Z" fill="url(#claw-hub)" />
      <g className="finger" style={turn(open)}>
        <path d="M58 44 L16 62 L14 74 L24 118 L40 126 L38 119 L31 112 L25 73 L58 58 Z" fill="url(#claw-left)" />
        <path d="M57 46 L18 63 L16 73" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
        <circle cx="21" cy="68" r="4.5" fill="#23272b" stroke="#c9d0d6" strokeWidth="1.5" />
      </g>
      <g className="finger" style={turn(-open)}>
        <path d="M82 44 L124 62 L126 74 L116 118 L100 126 L102 119 L109 112 L115 73 L82 58 Z" fill="url(#claw-right)" />
        <path d="M83 46 L122 63 L124 73" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
        <circle cx="119" cy="68" r="4.5" fill="#23272b" stroke="#c9d0d6" strokeWidth="1.5" />
      </g>
      <rect x="52" y="6" width="36" height="44" rx="3" fill="url(#claw-hub)" />
      <rect x="48" y="44" width="44" height="15" rx="2" fill="url(#claw-hub)" />
      <path d="M52 16 H88 M52 21 H88 M48 48 H92" stroke="#15181a" strokeOpacity=".7" strokeWidth="1.5" />
    </svg>
  );
}
