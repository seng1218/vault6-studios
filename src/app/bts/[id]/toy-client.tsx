"use client";
/* eslint-disable @next/next/no-img-element -- the shop's own photos */

import React from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AskAbout } from "@/components/ask-about";
import { useCurrency } from "@/components/currency-provider";
import { PhotoStage, useTake, WatchButton } from "@/app/collection/[id]/artifact-client";
import { BTS_KINDS, EVERYONE } from "@/lib/bts";
import { askLink, type Figure } from "@/lib/figures";
import { Disclaimer } from "../bts-client";
import "../bts.css";

const PHONE = 15, MUG = 9.5;

function stockText({ sold, preorder, stock }: Figure) {
  if (sold) return "This one has found a home.";
  if (preorder) return "Pre-order. It comes to us from overseas first, so allow extra time.";
  return stock === 1 ? "Only one here." : `${stock} in stock.`;
}

export function ToyClient({ toy: t, watching }: { toy: Figure; watching: boolean | null }) {
  const { formatPrice } = useCurrency();
  const { inCart, leaving, take } = useTake(t);
  const kind = BTS_KINDS[t.bts!].one;
  const rows = [
    ["Condition", t.condition],
    [t.series === EVERYONE ? "Members" : "Member", t.series],
    ["Height", t.cm && `${t.cm} cm`],
    ["Made by", t.maker !== "Unknown" && t.maker],
    ["Collection", t.line],
    ["Item number", t.code],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <main className="shop bts">
      <Header />
      <PhotoStage figure={t} leaving={leaving} />

      <section className="gutter" style={{ background: "var(--v6-wine)", paddingTop: 34, paddingBottom: 42, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 56px" }}>
        {t.note && <p className="note" style={{ fontSize: 25, lineHeight: 1.45, flex: "1.2 1 300px", maxWidth: "17em" }}>{t.note}</p>}
        <div style={{ flex: "1 1 230px" }}>
          <p style={{ fontWeight: 700, fontSize: 19 }}>BTS {kind.toLowerCase()}, {t.series === EVERYONE ? "all seven members" : t.series}{t.cm && `, ${t.cm} cm`}</p>
          <p style={{ marginTop: 2 }}>Official. {stockText(t)}</p>
          <AskAbout figure={t} her="it" />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 18px" }}>
          {t.sold ? (
            <>
              <p className="display" style={{ fontSize: 60, lineHeight: 1, marginRight: 8 }}>Sold</p>
              <a className="btn btn-big" href={askLink(`the BTS ${kind.toLowerCase()} “${t.name}”`)} target="_blank" rel="noopener noreferrer">Ask us to find one</a>
            </>
          ) : (
            <>
              <p className="price" style={{ fontSize: 60, lineHeight: 1, marginRight: 8 }}>{formatPrice(t.price)}</p>
              <button type="button" className="btn btn-big" onClick={take}>{inCart && !leaving ? "Go to your cart" : "Take it home"}</button>
              <WatchButton figure={t} her="it" watching={watching} />
            </>
          )}
        </div>
      </section>

      <section className="gutter fill" style={{ background: "var(--v6-wine)", paddingBottom: 52 }}>
        <div className="bts-about">
          {t.cm && t.cut && <HowBig toy={t} cm={t.cm} />}
          <div style={{ flex: "1 1 320px", minWidth: 0 }}>
            <h2 className="display">What you’ll get</h2>
            <dl className="bts-rows" style={{ marginTop: 10 }}>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
            {t.highlights.length > 0 && (
              <ul style={{ marginTop: 22, listStyle: "disc", paddingLeft: "1.1em" }}>{t.highlights.map((h, i) => <li key={i} style={{ marginTop: 4 }}>{h}</li>)}</ul>
            )}
          </div>
        </div>
        <Disclaimer />
        <p style={{ marginTop: 14 }}><Link prefetch={false} href="/bts" className="text-link">Back to the BTS corner</Link></p>
      </section>
      <Footer />
    </main>
  );
}

function HowBig({ toy, cm }: { toy: Figure; cm: number }) {
  const cut = toy.cut!, scale = { "--tall": Math.max(cm, PHONE), "--wide": ((cm * cut.w) / cut.h + 7.5 + 11.5).toFixed(2) } as React.CSSProperties;
  const high = (size: number) => ({ height: `calc(${size} * var(--cm))` });
  return (
    <div className="bts-big" style={scale}>
      <h2 className="display">How big is it?</h2>
      <div className="bts-size" role="img" aria-label={`${cm} cm tall, next to a phone of ${PHONE} cm and a mug of ${MUG} cm`}>
        <figure><img src={cut.src} alt="" width={cut.w} height={cut.h} style={high(cm)} /><figcaption>{cm} cm</figcaption></figure>
        <figure><svg style={high(PHONE)} viewBox="0 0 75 150"><rect x="2" y="2" width="71" height="146" rx="11" fill="#1d0f35" stroke="#e6daf8" strokeWidth="4" /><circle cx="37" cy="15" r="4" fill="#e6daf8" /></svg><figcaption>A phone</figcaption></figure>
        <figure><svg style={high(MUG)} viewBox="0 0 115 95"><path d="M78 24h12a17 17 0 0 1 0 40H78" fill="none" stroke="#f3e6ff" strokeWidth="9" /><rect width="82" height="95" rx="9" fill="#f3e6ff" /></svg><figcaption>A mug</figcaption></figure>
      </div>
    </div>
  );
}
