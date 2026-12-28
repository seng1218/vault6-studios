"use client";

import React, { useState } from "react";
import type { fetchArtifacts } from "@/app/actions/artifact-actions";
import { saveDhl, savePrices, saveRates } from "@/app/actions/delivery-actions";
import { checkChange, dhlPrice, findCountry } from "@/lib/dhl";
import { toFigure } from "@/lib/figures";
import { cents, checkRates, parcelFor, PARCEL_SIZES, PARCELS, pricesOn, REGIONS, RISE_DAY, risesAfter, showCents, type DeliveryPrices, type Parcel, type Rates } from "@/lib/pricing";
import type { Loaded, Run } from "./page";

const ZONES = { west: "Peninsular Malaysia", east: "Sabah and Sarawak" };
type Zone = keyof typeof ZONES;
type Typed = Record<Zone, Record<Parcel, string>>;

const each = <T, U>(prices: Record<Zone, Record<Parcel, T>>, turn: (value: T) => U) => {
  const zone = (z: Zone) => ({ small: turn(prices[z].small), standard: turn(prices[z].standard), large: turn(prices[z].large) });
  return { west: zone("west"), east: zone("east") };
};

/** What shoppers pay for delivery inside Malaysia */
export function DeliveryTab({ saved, dhl, rates, figures, run, busy }: { saved: DeliveryPrices; dhl: { change: number; paused: boolean }; rates: Rates; figures: Loaded<typeof fetchArtifacts>; run: Run; busy: boolean }) {
  const [form, setForm] = useState<Typed>(() => each(saved, String));
  // An empty box is a mistake, not free delivery
  const prices = each(form, (typed) => (/\d/.test(typed) ? Number(typed.replace(/^\s*RM/i, "")) : NaN));
  const [now] = useState(() => new Date());
  const today = pricesOn(saved, now), rises = risesAfter(saved, now);
  const changed = JSON.stringify(prices) !== JSON.stringify(saved);
  const ready = figures.map(toFigure).filter((f) => !f.sold);
  const alone = (size: Parcel) => ready.filter((f) => parcelFor([{ ...f, quantity: 1 }]) === size);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => savePrices(prices), "Your delivery prices are saved.");
  };

  return (
    <section className="admin-list">
      <h2 className="display">Delivery prices</h2>
      <p style={{ maxWidth: "44em" }}>Your shop looks at everything in the cart, works out how big the parcel will be, and charges the price you set here. Delivery is still free from RM {REGIONS[0].freeFrom}.</p>
      {rises.length > 0 && (
        <div className="admin-card">
          <h3 className="display">Starting by themselves on {RISE_DAY}</h3>
          <ul>
            {rises.map(({ zone, size, price }) => <li key={zone + size}>{PARCELS[size].name}, {ZONES[zone]}: RM {price}. Until then, shoppers pay RM {today[zone][size]}.</li>)}
          </ul>
          <p style={{ fontSize: 15 }}>Your delivery page promises that nothing costs more before that day.</p>
        </div>
      )}
      <form onSubmit={save} className="admin-list">
        {PARCEL_SIZES.map((size) => {
          const items = alone(size);
          return (
            <fieldset key={size} className="admin-card">
              <legend className="sr-only">{PARCELS[size].name}</legend>
              <h3 className="display" aria-hidden="true">{PARCELS[size].name}</h3>
              <p>{PARCELS[size].holds}.</p>
              <div className="admin-cols" style={{ maxWidth: 560 }}>
                {(Object.keys(ZONES) as Zone[]).map((zone) => (
                  <label key={zone} className="field"><span>{ZONES[zone]}, RM</span>
                    <input required inputMode="decimal" maxLength={8} value={form[zone][size]} onChange={(e) => setForm({ ...form, [zone]: { ...form[zone], [size]: e.target.value } })} />
                  </label>
                ))}
              </div>
              {items.length > 0 && <p style={{ fontSize: 15 }}>In stock now, posted alone: {items.length > 6 ? `${items.length} items` : items.map((f) => f.name).join(", ")}.</p>}
            </fieldset>
          );
        })}
        <p style={{ maxWidth: "44em", fontSize: 15 }}>The size of a plushie or chibi figure comes from the height on its listing, so please fill that in. A keychain always counts as small.</p>
        <p style={{ maxWidth: "44em", fontSize: 15 }}>Raising a price? Your terms promise shoppers 14 days’ notice of important changes, so put it in an announcement first.</p>
        <div className="admin-row"><button className="btn" disabled={busy || !changed}>Save the prices</button></div>
      </form>
      <DhlForm dhl={dhl} run={run} busy={busy} />
      <RatesForm saved={rates} paused={dhl.paused} run={run} busy={busy} />
    </section>
  );
}

const EXAMPLES = ["JP", "AU", "GB", "US", "BR"].map((code) => findCountry(code)!);

/** What shoppers outside Malaysia and Singapore pay */
function DhlForm({ dhl, run, busy }: { dhl: { change: number; paused: boolean }; run: Run; busy: boolean }) {
  const [typed, setTyped] = useState(String(dhl.change));
  const change = checkChange(/\d/.test(typed) ? Number(typed.replace("%", "").replace("−", "-")) : NaN);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => saveDhl(change as number), "Your overseas delivery prices are saved.");
  };
  return (
    <form onSubmit={save} className="admin-card" aria-labelledby="dhl-title">
      <h3 id="dhl-title" className="display">Other countries, by DHL</h3>
      {dhl.paused && <p><strong>Orders outside Malaysia are paused, so nobody pays these yet.</strong></p>}
      <p>The price comes from DHL’s Express Easy card for people without an account, dated 22 June 2026. It goes by country and weight, and includes DHL’s fuel charge. Singapore keeps its own price, RM {REGIONS.find((r) => r.country === "SINGAPORE")!.fee}.</p>
      <label className="field" style={{ maxWidth: 270 }}><span>Add to DHL’s card, %</span>
        <input required name="dhl-change" inputMode="text" maxLength={6} value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      <p style={{ fontSize: 15 }}>5.9 is the average rise DHL has announced for 2027. If DHL gives you a discount, type a minus: -10 takes 10% off the card.</p>
      {typeof change === "string" ? <p role="alert"><strong>{change}</strong></p> : (
        <>
          <p className="admin-label">One boxed figure would cost the buyer</p>
          <ul>{EXAMPLES.map((c) => <li key={c.code}>{c.name}: RM {dhlPrice(c, [{ kg: 1.5, quantity: 1 }], change)}</li>)}</ul>
        </>
      )}
      <p style={{ fontSize: 15 }}>This counts a boxed figure as 1.5 kg. DHL goes by size when that is more: length × width × height in cm, divided by 5,000. So keep a figure’s parcel under 7,500, such as 27 × 20 × 13 cm. A bigger one costs you more than the buyer paid.</p>
      <div className="admin-row"><button className="btn" disabled={busy || typeof change === "string" || change === dhl.change}>Save the overseas prices</button></div>
    </form>
  );
}

const DOLLARS = { USD: "1 US dollar, in RM", SGD: "1 Singapore dollar, in RM" } as const;
const CODES = Object.keys(DOLLARS) as (keyof Rates)[];
const EXAMPLE = 98;

/** The exchange rates that shoppers see and pay by */
function RatesForm({ saved, paused, run, busy }: { saved: Rates; paused: boolean; run: Run; busy: boolean }) {
  const [form, setForm] = useState({ USD: String(saved.USD), SGD: String(saved.SGD) });
  const read = (typed: string) => (/\d/.test(typed) ? Number(typed.replace(/^\s*RM/i, "")) : NaN);
  const rates = checkRates({ USD: read(form.USD), SGD: read(form.SGD) });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    return run(() => saveRates(rates as Rates), "Your exchange rates are saved.");
  };
  return (
    <form onSubmit={save} className="admin-card" aria-labelledby="rates-title">
      <h3 id="rates-title" className="display">Exchange rates</h3>
      <p>Your prices stay in ringgit. These turn them into dollars, on your pages and when the buyer pays. They don’t follow the market by themselves, so check them about once a month.</p>
      {paused && <p><strong>Orders outside Malaysia are paused, so for now these only change what visitors see.</strong></p>}
      <div className="admin-cols" style={{ maxWidth: 560 }}>
        {CODES.map((code) => (
          <label key={code} className="field"><span>{DOLLARS[code]}</span>
            <input required name={`rate-${code}`} inputMode="decimal" maxLength={10} value={form[code]} onChange={(e) => setForm({ ...form, [code]: e.target.value })} />
          </label>
        ))}
      </div>
      {typeof rates === "string" ? <p role="alert"><strong>{rates}</strong></p> : <p>With these, a RM {EXAMPLE} figure shows as {CODES.map((code) => showCents(cents(EXAMPLE, code, rates), code)).join(" or ")}.</p>}
      <p style={{ fontSize: 15 }}>To find today’s rate, search “USD to MYR” or “SGD to MYR” on Google. A slightly lower number here brings you a little more, which helps cover Stripe’s fee for changing money: if Google says 4.17, 4.07 leaves you about 2.5%.</p>
      <div className="admin-row"><button className="btn" disabled={busy || typeof rates === "string" || CODES.every((code) => rates[code] === saved[code])}>Save the rates</button></div>
    </form>
  );
}
