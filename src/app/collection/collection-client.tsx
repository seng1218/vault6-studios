"use client";

/* eslint-disable @next/next/no-img-element */
import { useState, ViewTransition } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { useCurrency } from "@/components/currency-provider";
import { rememberCabinet, useRememberedCabinet } from "@/lib/cabinet-view";
import { askLink, searchFigures, shelfHeight, type Figure, type Filters } from "@/lib/figures";

const FIRST = 15;

export function CollectionClient({ figures, initialQuery }: { figures: Figure[]; initialQuery: string }) {
  const before = useRememberedCabinet();
  const [filters, setFilters] = useState<Filters>(before?.filters ?? { q: initialQuery, series: "", line: "", sort: "new" });
  const [showAll, setShowAll] = useState(before?.showAll ?? false);
  const [chosen, setChosen] = useState<string | null>(null);

  const open = (f: Figure) => {
    rememberCabinet({ filters, showAll });
    setChosen(f.id);
    if (f.photos[0]) new Image().src = f.photos[0]; // have her photo ready when the page opens
  };
  const set = (change: Partial<Filters>) => setFilters((f) => ({ ...f, ...change }));

  const found = searchFigures(figures, filters);
  const filtered = Boolean(filters.q.trim() || filters.series || filters.line);
  const more = !filtered && !showAll && found.length > FIRST;
  const shown = more ? found.slice(0, FIRST) : found;
  const sold = found.filter((f) => f.sold).length, here = found.length - sold;
  const standing = shown.filter((f) => !f.sold), gone = shown.filter((f) => f.sold);
  const allSeries = [...new Set(figures.map((f) => f.series))].sort();
  const allLines = [...new Set(figures.map((f) => f.line).filter(Boolean))];

  const count = [
    found.length === 0 ? "No figures found" : `${here} figure${here === 1 ? "" : "s"} here`,
    sold > 0 && `, ${sold} gone home`,
    more && `. Showing the ${filters.sort === "new" ? "newest" : "first"} ${FIRST}.`,
  ].filter(Boolean).join("");

  return (
    <main className="shop">
      <Header />
      <section className="gutter" style={{ paddingTop: 22, paddingBottom: 22 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "12px 40px" }}>
          <h1 className="display big-title">One of each</h1>
          <p style={{ maxWidth: "24em" }}>Most of our figures are the only one we have. When she sells, she joins the Gone home shelf at the end, and we keep her light on.</p>
        </div>
        <div className="filter-bar">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
            <label className="field" style={{ flex: "2.4 1 260px" }}>
              <span>Search</span>
              <input type="search" value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder="Try Rem or Hololive" />
            </label>
            <label className="field" style={{ flex: "1.4 1 150px" }}>
              <span>Series</span>
              <select value={filters.series} onChange={(e) => set({ series: e.target.value })}>
                <option value="">All series</option>
                {allSeries.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Sort by</span>
              <select value={filters.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })}>
                <option value="new">Newest first</option>
                <option value="low">Price, low to high</option>
                <option value="high">Price, high to low</option>
              </select>
            </label>
          </div>
          <div role="group" aria-label="Figure line" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            {["", ...allLines].map((line) => (
              <button key={line} type="button" className="chip" aria-pressed={filters.line === line} onClick={() => set({ line })}>{line || "Every line"}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 14 }}>
          <p role="status">{count}</p>
          {filtered && (
            <button type="button" className="text-link" style={{ cursor: "pointer", fontSize: 16 }} onClick={() => set({ q: "", series: "", line: "" })}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      <section aria-label="Figures" className="fill">
        {found.length === 0 ? (
          <div className="gutter" style={{ paddingTop: 36, paddingBottom: 70, background: "var(--v6-wine)" }}>
            <h2 className="display" style={{ fontSize: 46, lineHeight: 1 }}>She isn’t here yet</h2>
            <p style={{ margin: "10px 0 20px", maxWidth: "32em" }}>Nothing in the cabinet matches that. Tell us who you’re after and we’ll look for her.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a className="btn" href={askLink(filters.q.trim())} target="_blank" rel="noopener noreferrer">Ask us</a>
              <button type="button" className="btn-line" onClick={() => set({ q: "", series: "", line: "" })}>Show everyone</button>
            </div>
          </div>
        ) : (
          <div className="cabinet" data-dark={chosen !== null}>
            {standing.map((f) => <Cell key={f.id} figure={f} chosen={f.id === chosen} onOpen={() => open(f)} />)}
            {!more && (
              <div className="cell">
                <div className="cell-top lit"><p className="note" style={{ marginBottom: 130, fontSize: 25, lineHeight: 1.45, textAlign: "center", maxWidth: "7em" }}>Who should stand here?</p></div>
                <div className="shelf-edge" />
                <div className="cell-info">
                  <p className="display cell-price">Your pick</p>
                  <h2 className="display">Tell us a name</h2>
                  <p className="note" style={{ marginTop: 10, lineHeight: 1.5 }}>We’ll look for her and let you know the price.</p>
                  <a className="text-link" href={askLink()} target="_blank" rel="noopener noreferrer">Ask us</a>
                </div>
              </div>
            )}
          </div>
        )}
        {gone.length > 0 && (
          <section aria-labelledby="gone">
            <div className="gutter" style={{ paddingTop: 44, paddingBottom: 24 }}>
              <h2 id="gone" className="display" style={{ fontSize: 46, lineHeight: 1 }}>Gone home</h2>
              <p style={{ marginTop: 8, maxWidth: "32em" }}>These have found someone. If you wanted one, ask us and we’ll look for another.</p>
            </div>
            <div className="cabinet" data-short="true" data-dark={chosen !== null}>
              {gone.map((f) => <Cell key={f.id} figure={f} chosen={f.id === chosen} onOpen={() => open(f)} />)}
            </div>
          </section>
        )}
        {more && (
          <div className="gutter" style={{ paddingTop: 34, paddingBottom: 44, display: "flex", justifyContent: "center" }}>
            <button type="button" className="btn btn-big" onClick={() => setShowAll(true)}>Show the other {found.length - FIRST}</button>
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}

export function Cell({ figure: f, chosen, onOpen }: { figure: Figure; chosen: boolean; onOpen?: () => void }) {
  const { formatPrice } = useCurrency();
  const href = `/collection/${f.id}`;
  const h = f.box ? shelfHeight(f.box) : 0;
  return (
    <div className="cell" data-chosen={chosen}>
      <div className="cell-top lit">
        {!f.sold && <div className="beam glow" />}
        {f.sold ? (
          <>
            <div className="beam" />
            <span className="sold-plaque" aria-hidden="true">Gone home</span>
          </>
        ) : f.box ? (
          <Link prefetch={false} className="standing" href={href} onNavigate={onOpen} aria-label={`Look at ${f.name}`} style={{ height: h, width: Math.round((h * f.box.w) / f.box.h) }}>
            <span className="edge"><img src={f.box.src} alt="" loading="lazy" /></span>
            <ViewTransition name={`box-${f.id}`} share="box closing" default="none"><img className="front" src={f.box.src} alt="" loading="lazy" /></ViewTransition>
          </Link>
        ) : (
          <Link prefetch={false} className="standing-photo" href={href} onNavigate={onOpen} aria-label={`Look at ${f.name}`}>
            {f.photos[0] && <ViewTransition name={`box-${f.id}`} share="box" default="none"><img src={f.photos[0]} alt="" loading="lazy" /></ViewTransition>}
          </Link>
        )}
      </div>
      <div className="shelf-edge" />
      <div className="cell-info">
        <p className={`${f.sold ? "display" : "price"} cell-price`}>{f.sold ? "Sold" : formatPrice(f.price)}</p>
        <h2 className="display"><Link prefetch={false} href={href} onNavigate={onOpen}>{f.name}</Link></h2>
        <p style={{ marginTop: 4, fontSize: 15, lineHeight: 1.4 }}>{f.series}{f.version && `, ${f.version}`}{f.preorder && ". Pre-order"}</p>
        {f.note && <p className="note" style={{ marginTop: 10, lineHeight: 1.5 }}>{f.note}</p>}
        {f.sold && <a className="text-link" href={askLink(f.name)} target="_blank" rel="noopener noreferrer">Ask us to find one</a>}
      </div>
    </div>
  );
}
