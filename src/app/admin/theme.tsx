"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveTheme } from "@/app/actions/theme-actions";
import { FestiveOrnament } from "@/components/festive-ornament";
import { festivalFor, FESTIVALS, festivalOn, nextTime, type FestivalId, type Look, type ThemeChoice } from "@/lib/festivals";
import { HOUSE, inLook } from "@/lib/look";
import type { Run } from "./page";

const dayName = (day: string) => new Date(`${day}T12:00:00+08:00`).toLocaleDateString("en-MY", { day: "numeric", month: "long", timeZone: "Asia/Kuala_Lumpur" });

/** One press dresses the whole shop */
export function ThemeTab({ saved, run, busy }: { saved: ThemeChoice; run: Run; busy: boolean }) {
  const router = useRouter();
  const [now] = useState(() => new Date());
  const showing = festivalFor(saved, now), today = festivalOn(now);

  const use = async (choice: ThemeChoice, done: string) => {
    // This page wears the theme too, so the change shows here straight away
    if (await run(() => saveTheme(choice), done)) router.refresh();
  };
  const press = (choice: ThemeChoice, done: string, label: string) => (
    <button type="button" className="btn-line" aria-pressed={saved === choice} aria-label={label} disabled={busy || saved === choice} onClick={() => use(choice, done)}>{saved === choice ? "You chose this" : "Use this"}</button>
  );

  return (
    <section className="admin-list">
      <h2 className="display">Festive theme</h2>
      <p style={{ maxWidth: "44em" }}>Press one and your whole shop changes at once: the colours, the lights under the menu, what drifts over the page, the gashapon machine and the greeting. The BTS pages stay purple.</p>
      <p style={{ maxWidth: "44em" }}><b>Shoppers see now:</b> {showing ? showing.name : "your everyday look"}.</p>

      <div className="admin-cols">
        <div className="admin-card theme-card" data-on={saved === "calendar"}>
          <h3 className="display">Follow the calendar</h3>
          <p>Each festival goes up and comes down by itself. Today that means {today ? FESTIVALS[today].name : "your everyday look"}.</p>
          {press("calendar", "Your shop follows the calendar again.", "Follow the calendar")}
        </div>
        <div className="admin-card theme-card" data-on={saved === "none"}>
          <h3 className="display">Everyday look</h3>
          <p>No festival. It stays like this until you press another.</p>
          {press("none", "Your shop has its everyday look.", "Use the everyday look")}
        </div>
      </div>

      <h3 className="display" style={{ fontSize: 28, marginTop: 12 }}>Or put one up yourself</h3>
      <p style={{ maxWidth: "44em" }}>It stays up until you press another, so remember to go back to “Follow the calendar” afterwards.</p>
      <div className="admin-cols">
        {(Object.keys(FESTIVALS) as FestivalId[]).map((id) => {
          const { name, look, hello, line } = FESTIVALS[id], next = nextTime(id, now);
          return (
            <div key={id} className="admin-card theme-card" data-on={saved === id}>
              <Swatch look={look} />
              <h4 className="display" style={{ fontSize: 26, lineHeight: 1.05 }}>{name}</h4>
              <p className="note">{hello} {line}</p>
              <p style={{ fontSize: 15 }}>{next ? `On the calendar ${dayName(next.from)} to ${dayName(next.to)}.` : "The calendar does not have its next date yet, so put it up yourself."}</p>
              {press(id, `Your shop is dressed for ${name}.`, `Use the ${name} theme`)}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The top of the machine in that theme's colours */
function Swatch({ look }: { look: Look }) {
  const paint = (name: keyof typeof HOUSE) => inLook(HOUSE[name], look);
  return (
    <div className="theme-swatch" style={{ background: `radial-gradient(circle at 50% 60%, ${paint("--v6-lit")}, ${paint("--v6-wine")} 75%)` }} aria-hidden="true">
      <svg viewBox="50 -16 220 112">
        <rect x="64" y="48" width="192" height="80" rx="18" fill={paint("--v6-lacquer-low")} stroke="#f7ebdf" strokeOpacity=".3" />
        <path d="M62 48 L74 26 H246 L258 48 Z" fill="#464d54" />
        <rect x="56" y="44" width="208" height="10" rx="2.5" fill="#585f67" />
        <FestiveOrnament look={look} />
      </svg>
    </div>
  );
}
