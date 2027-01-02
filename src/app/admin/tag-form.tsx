"use client";

import { useState } from "react";
import { saveTag } from "@/app/actions/artifact-actions";
import { PaperTag } from "@/components/price-tag";
import { malaysianDay } from "@/lib/announcement";
import { parsePrice } from "@/lib/pricing";
import { dayText } from "@/lib/store";
import { checkTag, dayAhead, MAX_DAYS, MAX_WORDS, ringgit, tagProblem, USUAL_WORDS, type Tag } from "@/lib/tags";
import type { Run } from "./page";

const WORDS = ["New Year price", "Weekend price", "Hard to find", "Staff favourite"];
const day = (d: string) => dayText(d, { day: "numeric", month: "long" });

/** What the list says about a tag */
export function tagSays(tag: Tag, usual: string): string {
  const problem = tagProblem(tag, usual, new Date());
  if (problem === "ended") return `Tag ended ${day(tag.until)}`;
  if (problem === "not lower") return "Tag hidden: the usual price is not higher";
  return `Tag: ${[tag.price !== null && ringgit(tag.price), tag.words && `“${tag.words}”`].filter(Boolean).join(", ")}${tag.until ? `, until ${day(tag.until)}` : ""}`;
}

interface Props { id: string; name: string; usual: string; last: boolean; tag?: Tag; run: Run; busy: boolean; close: () => void }

/** Hangs a paper tag on one listing */
export function TagForm({ id, name, usual, last, tag, run, busy, close }: Props) {
  const now = new Date(), ended = tag !== undefined && tagProblem(tag, usual, now) === "ended";
  const [form, setForm] = useState({ price: tag?.price != null ? String(tag.price) : "", words: tag?.words ?? "", until: ended ? "" : tag?.until ?? "" });
  const set = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));
  const checked = checkTag(form, usual, now), price = typeof checked === "string" ? null : checked.price;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (price !== null && price < parsePrice(usual) / 2 && !confirm(`${ringgit(price)} is less than half of the usual ${usual}. Is that right?`)) return;
    if (await run(() => saveTag(id, form), `${name} has a tag.`)) close();
  };

  return (
    <form onSubmit={save} className="tag-form" aria-label={`Tag for ${name}`}>
      <div className="admin-cols">
        <label className="field"><span>Special price in RM (leave empty for words only)</span>
          <input inputMode="decimal" value={form.price} placeholder={`Usually ${usual}`}
            onChange={(e) => set({ price: e.target.value, ...(e.target.value.trim() && !form.until && { until: dayAhead(now, 2) }) })} />
        </label>
        <label className="field"><span>Last day{form.price.trim() ? "" : " (leave empty to keep it up)"}</span>
          <input type="date" required={Boolean(form.price.trim())} min={malaysianDay(now)} max={form.price.trim() ? dayAhead(now, MAX_DAYS - 1) : undefined} value={form.until} onChange={(e) => set({ until: e.target.value })} />
        </label>
      </div>
      <label className="field"><span>Words on the tag</span>
        <input maxLength={MAX_WORDS} value={form.words} placeholder={form.price.trim() ? USUAL_WORDS : "For example Hard to find"} onChange={(e) => set({ words: e.target.value })} />
      </label>
      <div className="admin-row">
        {[...WORDS, ...(last ? ["Last one"] : [])].map((words) => <button key={words} type="button" className="chip" aria-pressed={form.words === words} onClick={() => set({ words })}>{words}</button>)}
      </div>
      {typeof checked === "string"
        ? (form.price.trim() || form.words.trim()) && <p role="status">{checked}</p>
        : (
          <div className="admin-row" style={{ gap: 18 }}>
            <PaperTag big words={checked.words || USUAL_WORDS} was={price === null ? "" : usual} price={price === null ? usual : ringgit(price)} until={price === null ? "" : checked.until} />
            <p style={{ flex: "1 1 220px" }}>
              {price === null ? `The price stays ${usual}.` : `Shoppers pay ${ringgit(price)} instead of ${usual}, in the cart as well. The usual price comes back after ${day(checked.until)}.`}
            </p>
          </div>
        )}
      {price !== null && <p style={{ fontSize: 15 }}>A sale of more than three days may need a notice to KPDN first. Please check with them.</p>}
      <div className="admin-row">
        <button className="btn" disabled={busy || typeof checked === "string"}>Hang the tag</button>
        {tag && <button type="button" className="btn-line" disabled={busy} onClick={async () => { if (await run(() => saveTag(id, null), `The tag is off ${name}.`)) close(); }}>Take the tag off</button>}
        <button type="button" className="btn-line" onClick={close}>Close</button>
      </div>
    </form>
  );
}
