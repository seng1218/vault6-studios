"use client";
/* eslint-disable @next/next/no-img-element -- the shop's own photos */

import React from "react";
import Link from "next/link";
import type { BtsKind } from "@/lib/bts";
import type { Figure } from "@/lib/figures";

type Toy = Pick<Figure, "name" | "photos" | "cut" | "cm" | "sold"> & { bts: BtsKind | null };

const MARKS = [10, 20, 30, 40, 50, 60, 70, 80, 90];

/** Sizes one shelf so that every plushie on it is drawn to the same scale, and the biggest still fits */
export function shelfScale(toys: Toy[]): React.CSSProperties {
  const sized = toys.filter((t) => t.cm && t.cut);
  const tallest = Math.max(25, ...sized.map((t) => t.cm!));
  const widest = Math.max(1, ...sized.map((t) => (t.cm! * t.cut!.w) / t.cut!.h));
  return { "--tall": tallest, "--wide": widest.toFixed(2) } as React.CSSProperties;
}

/** The spot a toy stands in, sits in or hangs from. Without a cut-out its first photo is framed. */
export function ToySpot({ toy: t, href }: { toy: Toy; href?: string }) {
  const hung = t.bts === "BTS KEYCHAIN", measured = t.bts === "BTS PLUSHIE";
  const picture = t.sold ? <span className="toy-gone note">Found<br />a home</span>
    : t.cut ? <img className="toy" src={t.cut.src} alt="" width={t.cut.w} height={t.cut.h} loading="lazy" style={measured && t.cm ? { height: `calc(${t.cm} * var(--cm))` } : undefined} />
    : t.photos[0] ? <img className="toy-photo" src={t.photos[0]} alt="" loading="lazy" /> : null;
  return (
    <div className={`toy-spot ${hung ? "hung" : "lit"}`} data-kind={t.bts}>
      {measured && <div className="toy-marks" aria-hidden="true">{MARKS.map((cm) => <span key={cm} style={{ bottom: `calc(${cm} * var(--cm))` }}><b>{cm} cm</b></span>)}</div>}
      {hung && <span className="toy-hook" aria-hidden="true" />}
      {href && !t.sold ? <Link prefetch={false} href={href} aria-label={`Look at ${t.name}`} className="toy-link">{picture}</Link> : picture}
    </div>
  );
}
