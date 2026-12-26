"use client";

import React, { useState } from "react";
import type { fetchArtifacts } from "@/app/actions/artifact-actions";
import { saveLines } from "@/app/actions/home-line-actions";
import { HomeLineStrip } from "@/components/home-line";
import { pageOf, toFigure } from "@/lib/figures";
import { checkLines, LINE_MAX, MOST_LINES, NEW_LINE, NEWEST, pictureOf, showLine, USUAL, type HomeLine, type HomeLines } from "@/lib/home-line";
import { PAGES } from "./announcement";
import type { Loaded, Run } from "./page";

/** Changes the lines that take turns under the machine on the home page */
export function HomeLinesForm({ saved, figures, run, busy }: { saved: HomeLines; figures: Loaded<typeof fetchArtifacts>; run: Run; busy: boolean }) {
  const [{ lines, hidden }, setForm] = useState(saved);
  const [open, setOpen] = useState<number | null>(null);
  const items = figures.map(toFigure), ready = items.filter((f) => !f.sold);
  const setLines = (next: HomeLine[]) => setForm((f) => ({ ...f, lines: next }));
  const same = (a: HomeLines) => a.hidden === hidden && a.lines.length === lines.length && a.lines.every((l, i) => (Object.keys(NEW_LINE) as (keyof HomeLine)[]).every((k) => l[k] === lines[i][k]));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const tidied = checkLines({ lines, hidden });
    if (typeof tidied !== "string") setForm(tidied);
    return run(() => saveLines({ lines, hidden }), hidden ? "The lines are now hidden from your home page." : "The lines on your home page are updated.");
  };

  return (
    <section className="admin-list">
      <h2 className="display" style={{ marginTop: 26 }}>Lines on your home page</h2>
      <p style={{ maxWidth: "44em" }}>One of these shows under the machine, and it can change each time someone opens your home page. A line about something that has sold out waits until you have it again.</p>
      <form onSubmit={save} className="admin-list">
        {lines.map((line, i) => {
          const shown = showLine(line, items);
          const set = (part: Partial<HomeLine>) => setLines(lines.map((l, n) => (n === i ? { ...l, ...part } : l)));
          const words = (key: keyof typeof LINE_MAX, label: string) => (
            <label className="field"><span>{label}</span><input required={key !== "more"} maxLength={LINE_MAX[key]} value={line[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>
          );
          const known = Object.hasOwn(NEWEST, line.about) || line.about in PAGES || ready.some((f) => pageOf(f) === line.about);
          return (
            <details key={i} open={open === i} className="admin-card" data-line onInvalidCapture={() => setOpen(i)}>
              <summary onClick={(e) => { e.preventDefault(); setOpen(open === i ? null : i); }}>
                <span className="admin-label">Line {i + 1}</span>
                <span>{shown ? shown.text : "Waiting: nothing in stock for this one"}</span>
              </summary>
              <div className="admin-list">
                <div className="admin-cols">
                  <label className="field"><span>What is it about?</span>
                    <select value={line.about} onChange={(e) => set({ about: e.target.value })}>
                      {!known && <option value={line.about}>An item that has sold out or gone</option>}
                      <optgroup label="Changes by itself">{Object.entries(NEWEST).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</optgroup>
                      <optgroup label="Pages">{Object.entries(PAGES).map(([page, name]) => <option key={page} value={page}>{name}</option>)}</optgroup>
                      <optgroup label="Items in stock">{ready.map((f) => <option key={f.id} value={pageOf(f)}>{f.name} ({f.code})</option>)}</optgroup>
                    </select>
                  </label>
                  <label className="field"><span>Picture</span>
                    <select value={line.picture === "none" || ready.some((f) => f.id === line.picture && pictureOf(f)) ? line.picture : ""} onChange={(e) => set({ picture: e.target.value })}>
                      <option value="">Goes with what it is about</option>
                      <option value="none">No picture</option>
                      <optgroup label="Always this one">{ready.filter(pictureOf).map((f) => <option key={f.id} value={f.id}>{f.name} ({f.code})</option>)}</optgroup>
                    </select>
                  </label>
                </div>
                <div className="admin-cols">
                  {words("text", "Main words, in handwriting")}
                  {words("more", "Small words (hidden on phones)")}
                  {words("button", "Words to press")}
                </div>
                <p style={{ fontSize: 15 }}>Type [name], [price] or [short line] and your shop fills in the item’s own.</p>
                {shown ? <HomeLineStrip preview line={shown} /> : <p>This line shows once you have something in stock for it.</p>}
                {lines.length > 1 && <div className="admin-row"><button type="button" className="btn-line" onClick={() => { setLines(lines.filter((_, n) => n !== i)); setOpen(null); }}>Remove line {i + 1}</button></div>}
              </div>
            </details>
          );
        })}
        <label className="field" style={{ maxWidth: 420 }}><span>On your home page</span>
          <select value={hidden ? "hide" : "show"} onChange={(e) => setForm({ lines, hidden: e.target.value === "hide" })}>
            <option value="show">Show the lines</option>
            <option value="hide">Hide them all</option>
          </select>
        </label>
        <div className="admin-row">
          <button className="btn" disabled={busy || same(saved)}>Save the lines</button>
          {lines.length < MOST_LINES && <button type="button" className="btn-line" onClick={() => { setLines([...lines, NEW_LINE]); setOpen(lines.length); }}>Add another line</button>}
          {!same(USUAL) && <button type="button" className="btn-line" onClick={() => { setForm(USUAL); setOpen(null); }}>Use the original lines</button>}
        </div>
      </form>
    </section>
  );
}
