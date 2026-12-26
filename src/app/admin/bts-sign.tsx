"use client";

import React, { useState } from "react";
import { saveSign } from "@/app/actions/sign-actions";
import { BtsSignLine } from "@/components/bts-sign";
import { SIGN, SIGN_MAX, signPicture, type BtsSign } from "@/lib/bts-sign";
import type { Figure } from "@/lib/figures";
import type { Run } from "./page";

/** Changes the line on the home page that leads to the BTS page */
export function SignForm({ saved, items, run, busy }: { saved: BtsSign; items: Figure[]; run: Run; busy: boolean }) {
  const [form, setForm] = useState(saved);
  const set = (part: Partial<BtsSign>) => setForm((f) => ({ ...f, ...part }));
  const ready = items.filter((f) => !f.sold && f.cut);
  const gone = form.item !== "" && form.item !== "none" && !ready.some((f) => f.id === form.item);
  const same = (a: BtsSign, b: BtsSign) => (Object.keys(SIGN) as (keyof BtsSign)[]).every((k) => a[k] === b[k]);
  const words = (key: "text" | "more" | "button", label: string, required = true) => (
    <label className="field"><span>{label}</span><input required={required} maxLength={SIGN_MAX[key]} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>
  );
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => saveSign(form), form.hidden ? "The BTS line is now hidden from your home page." : "The BTS line on your home page is updated.");
  };

  return (
    <form onSubmit={save} className="admin-list">
      <div className="admin-cols">
        {words("text", "Main words, in handwriting")}
        {words("more", "Small words beside them (hidden on phones)", false)}
        {words("button", "Words to press")}
      </div>
      <div className="admin-cols">
        <label className="field"><span>Picture</span>
          <select value={gone ? "" : form.item} onChange={(e) => set({ item: e.target.value })}>
            <option value="">Always my newest item</option>
            {ready.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.code})</option>)}
            <option value="none">No picture</option>
          </select>
        </label>
        <label className="field"><span>On your home page</span>
          <select value={form.hidden ? "hide" : "show"} onChange={(e) => set({ hidden: e.target.value === "hide" })}>
            <option value="show">Show the line</option>
            <option value="hide">Hide the line</option>
          </select>
        </label>
      </div>
      <div style={{ opacity: form.hidden ? .45 : 1 }}><BtsSignLine preview sign={form} picture={signPicture(form, items)} /></div>
      {!form.hidden && !items.some((f) => !f.sold) && <p>It shows once you have a BTS item in stock.</p>}
      <div className="admin-row">
        <button className="btn" disabled={busy || same(form, saved)}>Save the line</button>
        {!same(form, SIGN) && <button type="button" className="btn-line" onClick={() => setForm(SIGN)}>Use the original line</button>}
      </div>
    </form>
  );
}
