"use client";

import React, { useState } from "react";
import { saveHours } from "@/app/actions/hours-actions";
import { awayText, checkHours, openNow, USUAL_HOURS, type Hours } from "@/lib/store";
import type { Run } from "./page";

const GROUPS = { weekday: "Monday to Friday", weekend: "Saturday and Sunday" } as const;
type Group = keyof typeof GROUPS;

/** When people can visit the shop */
export function HoursTab({ saved, run, busy }: { saved: Hours; run: Run; busy: boolean }) {
  const [form, setForm] = useState(saved);
  const [now] = useState(() => new Date());
  const hours = checkHours(form);
  const setSpan = (group: Group, change: Partial<{ open: string; close: string }>) => setForm({ ...form, [group]: { ...USUAL_HOURS[group]!, ...form[group], ...change } });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => saveHours(form), "Your opening hours are saved.");
  };

  return (
    <section className="admin-list">
      <h2 className="display">Opening hours</h2>
      <p style={{ maxWidth: "44em" }}>Shoppers see these on your home page, your Visit us page and your contact page. The line that says whether you’re open changes by itself.</p>
      <form onSubmit={save} className="admin-list">
        {(Object.keys(GROUPS) as Group[]).map((group) => (
          <fieldset key={group} className="admin-card">
            <legend className="sr-only">{GROUPS[group]}</legend>
            <h3 className="display" aria-hidden="true">{GROUPS[group]}</h3>
            <label style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44 }}>
              <input type="checkbox" checked={form[group] !== null} onChange={(e) => setForm({ ...form, [group]: e.target.checked ? saved[group] ?? USUAL_HOURS[group] : null })} />Open
            </label>
            {form[group] && (
              <div className="admin-cols" style={{ maxWidth: 560 }}>
                <label className="field"><span>Opens</span><input required type="time" value={form[group].open} onChange={(e) => setSpan(group, { open: e.target.value })} /></label>
                <label className="field"><span>Closes</span><input required type="time" value={form[group].close} onChange={(e) => setSpan(group, { close: e.target.value })} /></label>
              </div>
            )}
          </fieldset>
        ))}
        <fieldset className="admin-card">
          <legend className="sr-only">Holiday</legend>
          <h3 className="display" aria-hidden="true">Closed for a holiday?</h3>
          <p>Your site doesn’t know about public holidays, so add them here. For one day off, choose the same day twice.</p>
          <div className="admin-cols" style={{ maxWidth: 560 }}>
            <label className="field"><span>First day closed</span><input type="date" value={form.away?.from ?? ""} onChange={(e) => setForm({ ...form, away: { from: e.target.value, to: form.away?.to || e.target.value } })} /></label>
            <label className="field"><span>Last day closed</span><input type="date" value={form.away?.to ?? ""} onChange={(e) => setForm({ ...form, away: { from: form.away?.from || e.target.value, to: e.target.value } })} /></label>
          </div>
          {form.away && <div className="admin-row"><button type="button" className="btn-line" onClick={() => setForm({ ...form, away: null })}>Remove the holiday</button></div>}
        </fieldset>
        {typeof hours === "string" ? <p role="alert"><strong>{hours}</strong></p> : <p>Right now your site would say: <strong>{openNow(hours, now).text}.</strong> {awayText(hours, now)}</p>}
        <div className="admin-row"><button className="btn" disabled={busy || typeof hours === "string" || JSON.stringify(hours) === JSON.stringify(saved)}>Save the hours</button></div>
      </form>
    </section>
  );
}
