"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState, ViewTransition } from "react";
import { BOX_SIDES, type Figure } from "@/lib/figures";

/** As large as the screen allows: long names shrink to stay on one line. */
export const nameSize = (name: string, largest = 300) => `min(${largest}px, max(23vw, 130px), ${(215 / Math.max(name.length, 1)).toFixed(1)}vw)`;

const HEIGHT = 350;
const VIEWS = { Front: [-6, -14], Side: [-6, -76], Back: [-4, -194], Top: [-62, -18] } as const;
type Side = keyof typeof VIEWS;
const RAD = Math.PI / 180;

/** Her real box on a turntable. Drag it, or use the buttons. */
export function BoxStage({ figure: f, leaving }: { figure: Figure; leaving: boolean }) {
  const [[rx, ry], setTurn] = useState<readonly [number, number]>([-10, -34]);
  const [side, setSide] = useState<Side | null>(null);
  const [dragging, setDragging] = useState(false);
  const last = useRef<[number, number] | null>(null);

  const { depth, notes } = BOX_SIDES[f.code];
  const H = HEIGHT, W = Math.round((H * f.box!.w) / f.box!.h), D = Math.round(H * depth);
  const picture = (name: string) => f.box!.src.replace(".webp", `-${name}.webp`);

  // The more a side faces away from the light, the darker it gets
  const shade = ([x, y, z]: number[]) => {
    const facing = (z * Math.cos(ry * RAD) - x * Math.sin(ry * RAD)) * Math.cos(rx * RAD) + y * Math.sin(rx * RAD);
    return Math.max(0, 0.5 - 0.64 * Math.max(0, facing));
  };
  const faces = [
    { alt: "Front of the box", w: W, h: H, turn: "", out: D / 2, src: f.box!.src, faces: [0, 0, 1] },
    { alt: "Side of the box", w: D, h: H, turn: "rotateY(90deg)", out: W / 2, src: picture("side"), faces: [1, 0, 0] },
    { alt: "Other side of the box", w: D, h: H, turn: "rotateY(-90deg)", out: W / 2, src: picture("side"), faces: [-1, 0, 0] },
    { alt: "Back of the box", w: W, h: H, turn: "rotateY(180deg)", out: D / 2, src: picture("back"), faces: [0, 0, -1] },
    { alt: "Top of the box", w: W, h: D, turn: "rotateX(90deg)", out: H / 2, src: picture("top"), faces: [0, -1, 0] },
    { alt: "Base of the box", w: W, h: D, turn: "rotateX(-90deg)", out: H / 2, src: null, faces: [0, 1, 0] },
  ];

  const drop = () => { last.current = null; setDragging(false); };

  return (
    <>
      <section className="stage" data-leaving={leaving}>
        <h1 className="display" style={{ fontSize: nameSize(f.name) }}>{f.name}</h1>
        <div className="stage-beam" />
        <div className="disc" style={{ opacity: Math.abs(rx) > 26 ? 0 : 1 }} />
        <div
          className="turntable"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = [e.clientX, e.clientY]; setDragging(true); }}
          onPointerMove={(e) => {
            if (!last.current) return;
            const dx = e.clientX - last.current[0], dy = e.clientY - last.current[1];
            last.current = [e.clientX, e.clientY];
            setSide(null);
            setTurn(([x, y]) => [Math.max(-75, Math.min(40, x - dy * 0.35)), y + dx * 0.5]);
          }}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <ViewTransition name={`box-${f.id}`} share="box" default="none">
          <div className="box-frame" data-box={f.id} style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2 }}>
          <div className="spin" style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transition: dragging ? "none" : "transform .8s cubic-bezier(.3,.9,.3,1)" }}>
            {faces.map((face) => (
              <div key={face.alt} className="face" role="img" aria-label={face.alt} style={{ width: face.w, height: face.h, marginLeft: -face.w / 2, marginTop: -face.h / 2, transform: `${face.turn} translateZ(${face.out}px)` }}>
                {face.src && <img src={face.src} alt="" draggable={false} />}
                <span style={{ opacity: shade(face.faces).toFixed(2) }} />
              </div>
            ))}
          </div>
          </div>
          </ViewTransition>
        </div>
      </section>
      <section className="gutter" style={{ paddingTop: 22, paddingBottom: 22, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 32px" }}>
        <p style={{ flex: "1 1 280px" }}>Drag her round. {side ? notes[side] : "These are photos of our actual box."}</p>
        <div role="group" aria-label="Turn the box" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {(Object.keys(VIEWS) as Side[]).map((name) => (
            <button key={name} type="button" className="chip" style={{ minWidth: 74 }} aria-pressed={side === name} onClick={() => { setTurn(VIEWS[name]); setSide(name); }}>{name}</button>
          ))}
        </div>
      </section>
    </>
  );
}
