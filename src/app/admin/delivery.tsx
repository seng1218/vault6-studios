"use client";

import React, { useState } from "react";
import type { fetchArtifacts } from "@/app/actions/artifact-actions";
import { savePrices } from "@/app/actions/delivery-actions";
import { toFigure } from "@/lib/figures";
import { parcelFor, PARCEL_SIZES, PARCELS, pricesOn, REGIONS, RISE_DAY, risesAfter, type DeliveryPrices, type Parcel } from "@/lib/pricing";
import type { Loaded, Run } from "./page";

const ZONES = { west: "Peninsular Malaysia", east: "Sabah and Sarawak" };
type Zone = keyof typeof ZONES;
type Typed = Record<Zone, Record<Parcel, string>>;

const each = <T, U>(prices: Record<Zone, Record<Parcel, T>>, turn: (value: T) => U) => {
  const zone = (z: Zone) => ({ small: turn(prices[z].small), standard: turn(prices[z].standard), large: turn(prices[z].large) });
  return { west: zone("west"), east: zone("east") };
};

/** What shoppers pay for delivery inside Malaysia */
export function DeliveryTab({ saved, figures, run, busy }: { saved: DeliveryPrices; figures: Loaded<typeof fetchArtifacts>; run: Run; busy: boolean }) {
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
    </section>
  );
}
