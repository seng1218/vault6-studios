"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { shelfScale, ToySpot } from "@/components/bts-shelf";
import { useCurrency } from "@/components/currency-provider";
import { BTS_KINDS, isOf, MEMBERS, type BtsKind } from "@/lib/bts";
import { askLink, pageOf, type Figure } from "@/lib/figures";
import { REGIONS, type DeliveryPrices, type Parcel } from "@/lib/pricing";
import "./bts.css";

const KINDS = Object.keys(BTS_KINDS) as BtsKind[];
/** "From RM 6", or one price when every parcel costs the same */
const priced = (p: Record<Parcel, number>) => `${p.small < p.large ? "From " : ""}RM ${p.small}`;

/** "Jimin. Plushie, 20 cm. New with tag" */
const about = (t: Figure) => [`${BTS_KINDS[t.bts!].one}${t.cm ? `, ${t.cm} cm` : ""}`, t.condition, t.preorder && !t.sold && "Pre-order"].filter(Boolean).join(". ");
const wanted = (t: Figure) => `the BTS ${BTS_KINDS[t.bts!].one.toLowerCase()} “${t.name}”`;

export function BtsClient({ toys, prices }: { toys: Figure[]; prices: DeliveryPrices }) {
  // The choice is kept in the address, so the back button and shared links find the same shelf
  const params = useSearchParams();
  const kind = KINDS.find((k) => BTS_KINDS[k].slug === params.get("type"));
  const member = MEMBERS.find((m) => m === params.get("member")) ?? "";
  const choose = (key: "type" | "member", value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, "", next.size ? `/bts?${next}` : "/bts");
  };

  const found = toys.filter((t) => (!kind || t.bts === kind) && isOf(t.series, member)).sort((a, b) => Number(a.sold) - Number(b.sold));
  const of = (k: BtsKind) => found.filter((t) => t.bts === k);
  const plushies = of("BTS PLUSHIE"), chibis = of("BTS CHIBI"), keychains = of("BTS KEYCHAIN");
  const sold = found.filter((t) => t.sold).length;
  const chip = (key: "type" | "member", value: string, name: string, on: boolean) => (
    <button key={name} type="button" className="chip" aria-pressed={on} onClick={() => choose(key, value)}>{name}</button>
  );

  return (
    <main className="shop bts">
      <Header />
      <section className="gutter" style={{ paddingTop: 22, paddingBottom: 26 }}>
        <div className="bts-head">
          <h1 className="display big-title">BTS corner</h1>
          <p>Official plushies, chibi figures and keychains, in our own photos and with their real size.</p>
        </div>
        {toys.length > 0 && (
          <>
            <div className="filter-bar" style={{ display: "grid", gap: 16 }}>
              <div role="group" aria-labelledby="after">
                <p id="after" style={{ marginBottom: 6, fontSize: 15 }}>What are you after?</p>
                <div className="bts-chips">{chip("type", "", "Everything", !kind)}{KINDS.map((k) => chip("type", BTS_KINDS[k].slug, BTS_KINDS[k].many, kind === k))}</div>
              </div>
              <div role="group" aria-labelledby="whose">
                <p id="whose" style={{ marginBottom: 6, fontSize: 15 }}>Whose?</p>
                <div className="bts-chips">{chip("member", "", "All seven", !member)}{MEMBERS.map((m) => chip("member", m, m, member === m))}</div>
              </div>
            </div>
            <p role="status" style={{ marginTop: 14 }}>{found.length === 0 ? "Nothing here yet" : `${found.length} item${found.length === 1 ? "" : "s"}${sold ? `, ${sold} already sold` : ""}`}</p>
          </>
        )}
      </section>

      {found.length === 0 && (
        <section className="gutter fill" style={{ paddingTop: 36, paddingBottom: 60, background: "var(--v6-wine)" }}>
          <h2 className="display" style={{ fontSize: 46, lineHeight: 1 }}>{toys.length === 0 ? "Still unpacking" : "Not on the shelf yet"}</h2>
          <p style={{ margin: "10px 0 20px", maxWidth: "32em" }}>{toys.length === 0 ? "Our first BTS items will be here soon. Tell us what you’re after and we’ll look for it." : "We don’t have that one now. Tell us what you’re after and we’ll look for it."}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a className="btn" href={askLink(`BTS ${[member, kind && BTS_KINDS[kind].many.toLowerCase()].filter(Boolean).join(" ") || "merchandise"}`)} target="_blank" rel="noopener noreferrer">Ask us</a>
            {toys.length > 0 && <Link prefetch={false} href="/bts" className="btn-line">Show everything</Link>}
          </div>
        </section>
      )}

      {plushies.length > 0 && (
        <section aria-labelledby="plushies">
          <div className="gutter bts-head" style={{ paddingTop: 10, paddingBottom: 22 }}>
            <h2 id="plushies" className="display">Plushies, side by side</h2>
            <p>Each one is shown at its true size next to the others, so a big one looks big.</p>
          </div>
          <div className="toys" data-few={plushies.length < 4} style={shelfScale(plushies)}>
            {plushies.map((t) => (
              <div className="cell" key={t.id}>
                <ToySpot toy={t} href={pageOf(t)} />
                <div className="shelf-edge" />
                <div className="cell-info">
                  <Price toy={t} className="cell-price" />
                  <h3 className="display" style={{ fontSize: 31, lineHeight: 1 }}><Link prefetch={false} href={pageOf(t)}>{t.name}</Link></h3>
                  <p style={{ marginTop: 6, fontWeight: 700 }}>{t.series}</p>
                  <p style={{ fontSize: 15, lineHeight: 1.4 }}>{about(t)}</p>
                  {t.note && !t.sold && <p className="note" style={{ marginTop: 10, lineHeight: 1.5 }}>{t.note}</p>}
                  {t.sold && <Ask toy={t} />}
                </div>
              </div>
            ))}
            <div className="cell toy-ask">
              <div className="toy-spot lit" data-kind="BTS PLUSHIE"><p className="note" style={{ marginBottom: 120, padding: "0 10px", fontSize: 23, lineHeight: 1.45, textAlign: "center", maxWidth: "8em" }}>Who should sit here?</p></div>
              <div className="shelf-edge" />
              <div className="cell-info">
                <h3 className="display" style={{ fontSize: 31, lineHeight: 1 }}>Tell us who</h3>
                <p style={{ marginTop: 6, fontSize: 15, lineHeight: 1.4 }}>We’ll look for it and let you know the price.</p>
                <a className="text-link" href={askLink("a BTS plushie")} target="_blank" rel="noopener noreferrer">Ask us</a>
              </div>
            </div>
          </div>
        </section>
      )}

      {chibis.length > 0 && (
        <section aria-labelledby="chibis" className="gutter" style={{ background: "var(--v6-wine)", paddingTop: 38, paddingBottom: 36 }}>
          <div className="bts-head">
            <h2 id="chibis" className="display">Chibi figures</h2>
            <p>If it came in a mystery box, we say who’s inside.</p>
          </div>
          <div className="cubbies">{chibis.map((t) => <div key={t.id}><ToySpot toy={t} href={pageOf(t)} /><Small toy={t} /></div>)}</div>
        </section>
      )}

      {keychains.length > 0 && (
        <section aria-labelledby="keychains" className="gutter" style={{ background: "var(--v6-wine)", paddingTop: chibis.length > 0 ? 6 : 38, paddingBottom: 38 }}>
          <div className="bts-head">
            <h2 id="keychains" className="display">Keychains</h2>
            <p>When one sells, its hook stays empty.</p>
          </div>
          <div className="rail">{keychains.map((t) => <div key={t.id}><ToySpot toy={t} href={pageOf(t)} /><Small toy={t} /></div>)}</div>
        </section>
      )}

      <section className="gutter fill" aria-label="Delivery" style={{ background: "var(--v6-wine)", borderTop: "1px solid rgba(247, 235, 223, .25)", paddingTop: 26, paddingBottom: 30 }}>
        <div className="bts-post">
          <div><p>Peninsular Malaysia</p><p className="display">{priced(prices.west)} delivery</p></div>
          <div><p>Sabah and Sarawak</p><p className="display">{priced(prices.east)} delivery</p></div>
          <div><p>RM {REGIONS[0].freeFrom} and above</p><p className="display">Free delivery</p></div>
        </div>
        <Disclaimer />
      </section>
      <Footer />
    </main>
  );
}

export function Disclaimer() {
  return <p style={{ marginTop: 22, maxWidth: "46em", fontSize: 15 }}>We only sell official merchandise. Vault 6 Studios is an independent shop and isn’t connected with BTS or their company.</p>;
}

function Price({ toy, className = "" }: { toy: Figure; className?: string }) {
  const { formatPrice } = useCurrency();
  return <p className={`${toy.sold ? "display sold" : "price"} ${className}`}>{toy.sold ? "Sold" : formatPrice(toy.price)}</p>;
}

function Ask({ toy }: { toy: Figure }) {
  return <a className="text-link" href={askLink(wanted(toy))} target="_blank" rel="noopener noreferrer" aria-label={`Ask us to find another ${toy.name}`}>Ask us to find one</a>;
}

function Small({ toy: t }: { toy: Figure }) {
  return (
    <div className="toy-text">
      <Price toy={t} />
      <h3 className="display"><Link prefetch={false} href={pageOf(t)}>{t.name}</Link></h3>
      <p style={{ fontWeight: 700 }}>{t.series}</p>
      <p>{[t.cm && `${t.cm} cm`, t.condition, t.preorder && !t.sold && "Pre-order"].filter(Boolean).join(". ")}</p>
      {t.sold && <Ask toy={t} />}
    </div>
  );
}
