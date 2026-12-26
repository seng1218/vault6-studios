"use client";
/* eslint-disable @next/next/no-img-element -- the shop's own photos, some not uploaded yet */

import React, { useEffect, useState } from "react";
import { boxSize, flatten, type Box, type Corners, type Point } from "@/lib/box";
import { shelfHeight } from "@/lib/figures";

const NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];
/** Where a box usually is in the shop's photos */
const START: Corners = [{ x: 0.16, y: 0.05 }, { x: 0.84, y: 0.05 }, { x: 0.84, y: 0.9 }, { x: 0.16, y: 0.9 }];
const ZOOM = 3, LENS = 132;
const within = (n: number) => Math.min(1, Math.max(0, n));

interface Drag { corner: number; dx: number; dy: number; w: number; h: number }
interface Flat extends Box { blob: Blob }

/** A box as it stands in the cabinet */
export function StandingBox({ box }: { box: Box }) {
  const h = shelfHeight(box);
  return (
    <div className="box-shelf" aria-hidden="true">
      <div className="cell-top lit">
        <div className="standing" style={{ height: h, width: Math.round((h * box.w) / box.h) }}>
          <span className="edge"><img src={box.src} alt="" /></span>
          <img className="front" src={box.src} alt="" />
        </div>
      </div>
      <div className="shelf-edge" />
    </div>
  );
}

function straighten(photo: ImageBitmap, corners: Corners): Promise<Blob> | null {
  const real = corners.map((p) => ({ x: p.x * photo.width, y: p.y * photo.height })) as Corners;
  const size = boxSize(real);
  if (!size) return null;
  // Shrinking the photo first keeps small print on the box smooth
  const tall = Math.max(Math.hypot(real[0].x - real[3].x, real[0].y - real[3].y), Math.hypot(real[1].x - real[2].x, real[1].y - real[2].y));
  const scale = Math.min(1, (size.h * 1.3) / tall);
  const from = document.createElement("canvas");
  from.width = Math.round(photo.width * scale);
  from.height = Math.round(photo.height * scale);
  const paper = from.getContext("2d", { willReadFrequently: true })!;
  paper.imageSmoothingQuality = "high";
  paper.fillStyle = "#fff"; // see-through photos would turn black
  paper.fillRect(0, 0, from.width, from.height);
  paper.drawImage(photo, 0, 0, from.width, from.height);
  const flat = flatten(paper.getImageData(0, 0, from.width, from.height), corners.map((p) => ({ x: p.x * from.width, y: p.y * from.height })) as Corners, size.w, size.h);
  const to = document.createElement("canvas");
  to.width = size.w;
  to.height = size.h;
  to.getContext("2d")!.putImageData(new ImageData(flat, size.w, size.h), 0, 0);
  const saved = (type: string) => new Promise<Blob>((done, fail) => to.toBlob((b) => (b ? done(b) : fail(new Error("No picture"))), type, 0.84));
  // Safari cannot make webp pictures and answers with a much bigger kind
  return saved("image/webp").then((b) => (b.type === "image/webp" ? b : saved("image/jpeg")));
}

interface ToolProps { photo: string; number: number; done: (box: Box) => void; cancel: () => void }

/** Four dots on the corners of the box front, and how she will stand on the shelf */
export function BoxTool({ photo: url, number, done, cancel }: ToolProps) {
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [corners, setCorners] = useState(START);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [flat, setFlat] = useState<Flat | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const dragging = drag !== null;
  const size = photo && boxSize(corners.map((p) => ({ x: p.x * photo.width, y: p.y * photo.height })) as Corners);

  useEffect(() => {
    let gone = false;
    fetch(url).then((res) => (res.ok ? res.blob() : Promise.reject(new Error("Photo not found")))).then((b) => createImageBitmap(b))
      .then((found) => (gone ? found.close() : setPhoto(found)), () => { if (!gone) setProblem("This photo could not be opened. Try another one."); });
    return () => { gone = true; };
  }, [url]);

  useEffect(() => {
    if (!photo || dragging) return;
    let gone = false, src = "";
    const wait = setTimeout(async () => {
      try {
        const blob = await straighten(photo, corners);
        const made = blob && boxSize(corners.map((p) => ({ x: p.x * photo.width, y: p.y * photo.height })) as Corners);
        if (gone) return;
        if (!blob || !made) return setFlat(null);
        src = URL.createObjectURL(blob);
        setFlat({ ...made, src, blob });
      } catch {
        if (!gone) setProblem("The box could not be made from this photo. Try another one.");
      }
    }, 120);
    return () => {
      gone = true;
      clearTimeout(wait);
      if (src) URL.revokeObjectURL(src);
    };
  }, [photo, corners, dragging]);

  const move = (corner: number, to: Point) => {
    setProblem("");
    setCorners((all) => all.map((p, i) => (i === corner ? { x: within(to.x), y: within(to.y) } : p)) as Corners);
  };
  const place = (e: React.PointerEvent) => {
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, w: r.width, h: r.height };
  };
  const keys = (e: React.KeyboardEvent, i: number) => {
    const step = e.shiftKey ? 0.02 : 0.002;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!by) return;
    e.preventDefault();
    move(i, { x: corners[i].x + by[0], y: corners[i].y + by[1] });
  };

  const use = async () => {
    if (!flat) return;
    setSaving(true);
    setProblem("");
    try {
      const body = new FormData();
      body.append("files", new File([flat.blob], flat.blob.type === "image/webp" ? "box.webp" : "box.jpg", { type: flat.blob.type }));
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
      if (res.ok && data.urls?.[0]) return done({ src: data.urls[0], w: flat.w, h: flat.h });
      setProblem(data.error ?? "The box could not be saved. Please try again.");
    } catch {
      setProblem("The box could not be saved. Check your internet and try again.");
    }
    setSaving(false);
  };

  const at = drag && corners[drag.corner];
  return (
    <div className="box-tool">
      <p style={{ gridColumn: "1 / -1" }}>Drag each dot to a corner of the box front. A close-up shows while you drag.</p>
      <div className="box-photo">
        <img src={url} alt={`Photo ${number}`} draggable={false} />
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><polygon points={corners.map((p) => `${p.x},${p.y}`).join(" ")} /></svg>
        {corners.map((p, i) => (
          <button
            key={NAMES[i]} type="button" className="box-dot" aria-label={`${NAMES[i]} corner. Drag it, or use the arrow keys.`} disabled={!photo || saving}
            data-held={drag?.corner === i} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} onKeyDown={(e) => keys(e, i)}
            onPointerDown={(e) => {
              if (dragging) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const from = place(e);
              setDrag({ corner: i, dx: p.x - from.x, dy: p.y - from.y, w: from.w, h: from.h });
            }}
            onPointerMove={(e) => {
              if (drag?.corner !== i) return;
              const to = place(e);
              move(i, { x: to.x + drag.dx, y: to.y + drag.dy });
            }}
            onLostPointerCapture={() => setDrag(null)}
          />
        ))}
        {drag && at && (
          <span className="box-lens" aria-hidden="true" style={{ width: LENS, height: LENS, backgroundImage: `url("${url}")`, backgroundSize: `${drag.w * ZOOM}px ${drag.h * ZOOM}px`, backgroundPosition: `${LENS / 2 - at.x * drag.w * ZOOM}px ${LENS / 2 - at.y * drag.h * ZOOM}px` }} />
        )}
      </div>
      <div className="admin-list" style={{ gap: 14, justifyItems: "start" }}>
        <p>This is how she’ll stand on the shelf:</p>
        {flat ? <StandingBox box={flat} /> : <div className="box-shelf"><div className="cell-top lit" /><div className="shelf-edge" /></div>}
        <p role="status">{problem || (photo && !size ? "The dots don’t outline a box front yet. Put each one on its own corner." : "")}</p>
        <div className="admin-row">
          <button type="button" className="btn" disabled={!flat || !size || dragging || saving} onClick={use}>{saving ? "Saving…" : "Use this box"}</button>
          <button type="button" className="btn-line" disabled={saving} onClick={cancel}>Cancel box</button>
        </div>
      </div>
    </div>
  );
}
