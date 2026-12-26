"use client";

import React, { useState } from "react";
import { fetchAnnouncementForAdmin, publishAnnouncement, takeDownAnnouncement } from "@/app/actions/announcement-actions";
import type { fetchArtifacts } from "@/app/actions/artifact-actions";
import { AnnouncementLine } from "@/components/announcement-line";
import { isShowing, LONGEST, malaysianDay } from "@/lib/announcement";
import { pageOf, toFigure } from "@/lib/figures";
import type { Loaded, Run } from "./page";

export const PAGES: Record<string, string> = { "/collection": "Your cabinet", "/bts": "BTS corner", "/shipping": "Delivery page", "/blog": "Blog" };
const longDay = (day: string) => new Date(day).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });

export function AnnouncementTab({ saved, figures, run, busy }: { saved: NonNullable<Awaited<ReturnType<typeof fetchAnnouncementForAdmin>>>; figures: Loaded<typeof fetchArtifacts>; run: Run; busy: boolean }) {
  const [form, setForm] = useState({ text: saved.text, link: saved.link, until: saved.until });
  const [today] = useState(() => malaysianDay(new Date()));
  const set = (part: Partial<typeof form>) => setForm((f) => ({ ...f, ...part }));
  const showing = isShowing(saved, new Date());
  const changed = form.text.trim() !== saved.text || form.link !== saved.link || form.until !== saved.until;
  const items = figures.map(toFigure).filter((f) => !f.sold);
  const known = !form.link || form.link in PAGES || items.some((f) => pageOf(f) === form.link);

  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => publishAnnouncement(form), "Your announcement is showing on your shop.");
  };

  return (
    <section className="admin-list">
      <div className="admin-row">
        <h2 className="display">Announcement</h2>
        <span className={`admin-tag ${showing ? "now" : ""}`}>{showing ? "Showing now" : "Not showing"}</span>
      </div>
      <p style={{ maxWidth: "44em" }}>One short line above the menu on your home page, cabinet, BTS corner, item pages and cart. {showing && (saved.until ? `This one shows until the end of ${longDay(saved.until)}.` : "This one shows until you take it down.")}</p>
      <form onSubmit={publish} className="admin-list" style={{ maxWidth: 760 }}>
        <label className="field"><span>What do you want to say?</span>
          <input required maxLength={LONGEST} value={form.text} placeholder="For example: We’re away from 5 to 9 February. Orders go out on the 10th." aria-describedby="left" onChange={(e) => set({ text: e.target.value })} />
        </label>
        <p id="left" style={{ fontSize: 15 }}>{LONGEST - form.text.length} letters left. Shorter is easier to notice.</p>
        <div className="admin-cols">
          <label className="field"><span>Link, if you want one</span>
            <select value={form.link} onChange={(e) => set({ link: e.target.value })}>
              <option value="">No link</option>
              {!known && <option value={form.link}>An item that has sold out or gone</option>}
              <optgroup label="Pages">{Object.entries(PAGES).map(([page, name]) => <option key={page} value={page}>{name}</option>)}</optgroup>
              <optgroup label="Items in stock">{items.map((f) => <option key={f.id} value={pageOf(f)}>{f.name} ({f.code})</option>)}</optgroup>
            </select>
          </label>
          <label className="field"><span>Last day, if it should end by itself</span>
            <input type="date" min={today} value={form.until} onChange={(e) => set({ until: e.target.value })} />
          </label>
        </div>
        {form.text.trim() && (
          <div className="admin-card">
            <h3 className="display">How it will look</h3>
            <AnnouncementLine text={form.text.trim()} link={form.link && <u>Have a look</u>} />
          </div>
        )}
        <div className="admin-row">
          <button className="btn btn-big" disabled={busy || (showing && !changed)}>{showing ? "Publish the change" : "Publish"}</button>
          {showing && <button type="button" className="btn-line" style={{ minHeight: 58 }} disabled={busy} onClick={() => run(takeDownAnnouncement, "The announcement is no longer on your shop. The words are kept here in case you need them again.")}>Take it down</button>}
        </div>
      </form>
    </section>
  );
}
