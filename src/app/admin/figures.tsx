"use client";

import React, { useRef, useState } from "react";
import { createArtifact, deleteArtifact, soldOnShopee, updateArtifact, type ArtifactForm, type fetchArtifacts } from "@/app/actions/artifact-actions";
import { usualPrices } from "@/lib/shop-admin";
import type { Loaded, Run } from "./page";

type Row = Loaded<typeof fetchArtifacts>[number];

const EMPTY: ArtifactForm = {
  deploymentId: "V6-", name: "", series: "", category: "COLLECTIBLE", price: "RM ", status: "AVAILABLE", scale: "Non-scale", material: "PVC",
  highlights: "", imageUrls: "", condition: "MISB", manufacturer: "FuRyu", figureLine: "", inventory: 1,
};
const STATUSES = { AVAILABLE: "In stock", LIMITED: "In stock, limited", "PRE-ORDER": "Pre-order", "SOLD OUT": "Sold out" };
const CONDITIONS = {
  MISB: "MISB: factory sealed", MIB: "MIB: mint in box", BIB: "BIB: opened, back in box", "Loose - Mint": "No box, like new", "Loose - Good": "No box, good",
  "Damaged Box": "Damaged box", "Used - Acceptable": "Used, acceptable", "Parts/Repair": "For parts or repair",
};
const SCALES = ["Non-scale", "1/4", "1/6", "1/7", "1/8", "1/9", "1/12", "Pop Up Parade", "Nendoroid"];
const MATERIALS = ["PVC", "RESIN", "VINYL", "MIXED"];
const MAKERS = ["FuRyu", "Banpresto", "SEGA", "Taito", "Kotobukiya", "Alter", "Good Smile Company", "MegaHouse", "Max Factory", "FREEing", "Kadokawa", "Myethos", "Phat!", "Animester", "Bear Panda", "Other"];
const LINES = { "": "None", "BiCute Bunnies": "BiCute Bunnies", "BiCute Dark": "BiCute Dark", "BiCute Pure": "BiCute Pure", "Noodle Stopper": "Noodle Stopper", Other: "Other" };
const CATEGORIES = { COLLECTIBLE: "Figure", "HEAD SCULPT": "Head sculpt", "FULL CUSTOM": "Full custom" };

const photosOf = (urls: string) => urls.split("\n").map((u) => u.trim()).filter(Boolean);

/** What the form shows: an existing figure, a blank one, or a copy of another */
interface Editing { id: string | null; form: ArtifactForm; copyOf?: string }

export function Figures({ figures, nextNumber, run, busy }: { figures: Row[]; nextNumber: string; run: Run; busy: boolean }) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const shown = figures.filter((f) => `${f.deploymentId} ${f.name} ${f.series}`.toLowerCase().includes(words));

  const open = (next: Editing) => {
    setEditing(next);
    window.scrollTo({ top: 0 });
  };
  const formOf = (f: Row) => Object.fromEntries(Object.keys(EMPTY).map((k) => [k, f[k as keyof ArtifactForm]])) as ArtifactForm;
  // A copy is one new figure, whatever became of the first one
  const copy = (f: Row) => open({
    id: null, copyOf: f.name,
    form: { ...formOf(f), deploymentId: nextNumber, imageUrls: "", inventory: 1, status: f.status === "PRE-ORDER" ? f.status : "AVAILABLE" },
  });

  if (editing) return <FigureForm {...editing} figures={figures} run={run} busy={busy} close={() => setEditing(null)} />;

  return (
    <section className="admin-list">
      <div className="admin-row spread">
        <h2 className="display">Figures</h2>
        <button type="button" className="btn" onClick={() => open({ id: null, form: { ...EMPTY, deploymentId: nextNumber } })}>Add a figure</button>
      </div>
      <label className="field" style={{ maxWidth: 420 }}>
        <span>Find a figure</span>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {shown.length === 0 && <p>No figures found.</p>}
      {shown.map((f) => (
        <article key={f.id} className="admin-card" data-figure={f.deploymentId}>
          <div className="admin-row spread">
            <div className="admin-row" style={{ flex: "1 1 260px", flexWrap: "nowrap", minWidth: 0 }}>
              <Thumb url={photosOf(f.imageUrls)[0]} />
              <div style={{ minWidth: 0 }}>
                <h3 className="display">{f.name}</h3>
                <p>{f.deploymentId} · {f.series} · {f.price}</p>
              </div>
            </div>
            <span className="admin-tag">{f.status === "SOLD OUT" ? "Sold out" : `${STATUSES[f.status as keyof typeof STATUSES] ?? f.status}: ${f.inventory}`}</span>
            <div className="admin-row">
              {(f.status === "AVAILABLE" || f.status === "LIMITED") && f.inventory > 0 && (
                <button type="button" className="btn-line" aria-label={`Sold on Shopee: ${f.name}`} disabled={busy} onClick={() => { if (confirm(`Did ${f.name} (${f.deploymentId}) sell on Shopee? This takes one off your website stock.`)) run(() => soldOnShopee(f.id), `${f.name} updated.`); }}>Sold on Shopee</button>
              )}
              <button type="button" className="btn-line" aria-label={`Edit ${f.name}`} onClick={() => open({ id: f.id, form: formOf(f) })}>Edit</button>
              <button type="button" className="btn-line" aria-label={`Copy ${f.name}`} onClick={() => copy(f)}>Copy</button>
              <button type="button" className="btn-line" aria-label={`Delete ${f.name}`} disabled={busy} onClick={() => { if (confirm(`Delete ${f.name} (${f.deploymentId}) for good?`)) run(() => deleteArtifact(f.id), `${f.name} deleted.`); }}>Delete</button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

function Thumb({ url }: { url?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small photos only the shop sees
  return url ? <img src={url} alt="" loading="lazy" className="admin-thumb" /> : <span className="admin-thumb" />;
}

interface FormProps extends Editing { figures: Row[]; run: Run; busy: boolean; close: () => void }

function FigureForm({ id, form: start, copyOf, figures, run, busy, close }: FormProps) {
  const [form, setForm] = useState(start);
  const [uploading, setUploading] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const more = useRef<HTMLDetailsElement>(null);
  const photos = photosOf(form.imageUrls);
  const set = (change: Partial<ArtifactForm>) => setForm((f) => ({ ...f, ...change }));

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    // 01.jpg, 02.jpg, 10.jpg stay in that order
    const files = Array.from(input.files ?? []).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (files.length === 0) return;
    setUploading(true);
    await run(async () => {
      const body = new FormData();
      files.forEach((file) => body.append("files", file));
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls) return { success: false, error: data.error ?? "The photos could not be uploaded." };
      const urls = data.urls;
      setForm((f) => ({ ...f, imageUrls: [...photosOf(f.imageUrls), ...urls].join("\n") }));
      return { success: true };
    }, "Photos added. Save the figure to keep them.", false);
    input.value = "";
    setUploading(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => (id ? updateArtifact(id, form) : createArtifact(form)), `${form.name} saved.`)) close();
    else {
      if (more.current) more.current.open = true; // the listing number may be the problem
      top.current?.scrollIntoView();
    }
  };

  const text = (key: "deploymentId" | "name" | "series" | "price", label: string, more?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field"><span>{label}</span><input required value={form[key]} onChange={(e) => set({ [key]: e.target.value })} {...more} /></label>
  );
  const pick = (key: "status" | "condition" | "scale" | "material" | "manufacturer" | "figureLine" | "category", label: string, options: Record<string, string> | string[]) => {
    const all: [string, string][] = Array.isArray(options) ? options.map((o) => [o, o]) : Object.entries(options);
    // An older listing can hold a value that is no longer offered
    if (!all.some(([value]) => value === form[key])) all.unshift([form[key], form[key]]);
    return (
      <label className="field"><span>{label}</span>
        <select value={form[key]} onChange={(e) => set({ [key]: e.target.value })}>{all.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
      </label>
    );
  };

  return (
    <form onSubmit={save} className="admin-list">
      <h2 ref={top} className="display">{id ? `Edit ${start.name}` : copyOf ? `Copy of ${copyOf}` : "Add a figure"}</h2>
      {copyOf && <p>Change the name and details, check the rest, and add her own photos.</p>}
      <div className="admin-cols">
        {text("name", "Name")}
        {text("series", "Series", { list: "series" })}
        <datalist id="series">{[...new Set(figures.map((f) => f.series))].sort().map((s) => <option key={s} value={s} />)}</datalist>
        <div className="admin-list" style={{ gap: 10 }}>
          {text("price", "Price", { pattern: "RM ?[0-9,]+(\\.[0-9]{1,2})?", title: "For example RM 98" })}
          <div className="admin-row">
            {usualPrices(figures.map((f) => f.price)).map((price) => (
              <button key={price} type="button" className="chip" aria-pressed={form.price === price} onClick={() => set({ price })}>{price}</button>
            ))}
          </div>
        </div>
        {pick("manufacturer", "Maker", MAKERS)}
      </div>
      <label className="field"><span>Details, one per line</span>
        <textarea value={form.highlights} onChange={(e) => set({ highlights: e.target.value })} />
      </label>
      <label className="field"><span>Add photos (the first one is the main photo)</span>
        <input type="file" multiple accept="image/*" disabled={uploading} onChange={upload} />
      </label>
      {photos.length > 0 && (
        <div className="admin-row">
          {photos.map((url, i) => (
            <div key={url + i} style={{ display: "grid", gap: 6, justifyItems: "center" }}>
              <Thumb url={url} />
              <button type="button" className="chip" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ imageUrls: photos.filter((_, n) => n !== i).join("\n") })}>Remove</button>
            </div>
          ))}
        </div>
      )}
      {/* A closed box would hide which field the browser is complaining about */}
      <details ref={more} open={Boolean(id)} className="admin-card" onInvalidCapture={(e) => { e.currentTarget.open = true; }}>
        <summary>
          <span className="admin-label">More details</span>
          <span>{[form.deploymentId, `${STATUSES[form.status as keyof typeof STATUSES] ?? form.status}: ${Number.isNaN(form.inventory) ? "?" : form.inventory}`, form.condition, form.scale, form.material, form.figureLine].filter(Boolean).join(" · ")}</span>
        </summary>
        <div className="admin-cols">
          {text("deploymentId", "Listing number", { pattern: "V6-[A-Z0-9\\-]+", title: "Starts with V6-, for example V6-030", onChange: (e) => set({ deploymentId: e.target.value.toUpperCase() }) })}
          {pick("status", "Status", STATUSES)}
          <label className="field"><span>How many you have</span>
            <input type="number" min={0} step={1} required value={Number.isNaN(form.inventory) ? "" : form.inventory} onChange={(e) => set({ inventory: e.target.valueAsNumber })} />
          </label>
          {pick("condition", "Condition", CONDITIONS)}
          {pick("figureLine", "FuRyu line", LINES)}
          {pick("scale", "Scale", SCALES)}
          {pick("material", "Material", MATERIALS)}
          {pick("category", "Type", CATEGORIES)}
        </div>
      </details>
      <div className="admin-row">
        <button className="btn btn-big" disabled={busy || uploading}>{uploading ? "Adding photos…" : "Save figure"}</button>
        <button type="button" className="btn-line" style={{ minHeight: 58 }} onClick={close}>Cancel</button>
      </div>
    </form>
  );
}
