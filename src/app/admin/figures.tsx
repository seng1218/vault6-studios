"use client";

import React, { useRef, useState } from "react";
import { createArtifact, deleteArtifact, soldOnShopee, updateArtifact, type ArtifactForm, type fetchArtifacts } from "@/app/actions/artifact-actions";
import { writeDetails } from "@/app/actions/describe-actions";
import { joinPhotos, splitPhotos } from "@/lib/box";
import { BTS_CONDITIONS, BTS_KINDS, btsKind, EVERYONE, heightOf, MEMBERS, type BtsKind } from "@/lib/bts";
import { MAX_PHOTOS } from "@/lib/describe";
import { saleNote, toFigure } from "@/lib/figures";
import { joinNote, MAX_NOTE, splitNote } from "@/lib/note";
import { linesOf, settledLine, usualPrices } from "@/lib/shop-admin";
import { BoxTool, StandingBox } from "./box-tool";
import { cutOut, ToyPreview } from "./cut-tool";
import type { Loaded, Run } from "./page";
import type { Tags } from "@/lib/tags";
import { TagForm, tagSays } from "./tag-form";

type Row = Loaded<typeof fetchArtifacts>[number];

/** The short line is saved with the details, and typed in its own box */
type Draft = ArtifactForm & { note: string };

const EMPTY: Draft = {
  deploymentId: "V6-", name: "", series: "", category: "COLLECTIBLE", price: "RM ", status: "AVAILABLE", scale: "Non-scale", material: "PVC",
  highlights: "", imageUrls: "", condition: "MISB", manufacturer: "FuRyu", figureLine: "", inventory: 1, note: "",
};
const emptyToy = (kind: BtsKind): Draft => ({ ...EMPTY, category: kind, scale: "", material: BTS_KINDS[kind].material, condition: "New with tag", manufacturer: "" });
const KINDS = Object.keys(BTS_KINDS) as BtsKind[];
const STATUSES = { AVAILABLE: "In stock", LIMITED: "In stock, limited", "PRE-ORDER": "Pre-order", "SOLD OUT": "Sold out" };
const CONDITIONS = {
  MISB: "MISB: factory sealed", MIB: "MIB: mint in box", BIB: "BIB: opened, back in box", "Loose - Mint": "No box, like new", "Loose - Good": "No box, good",
  "Damaged Box": "Damaged box", "Used - Acceptable": "Used, acceptable", "Parts/Repair": "For parts or repair",
};
const SCALES = ["Non-scale", "1/4", "1/6", "1/7", "1/8", "1/9", "1/12", "Pop Up Parade", "Nendoroid"];
const MATERIALS = ["PVC", "RESIN", "VINYL", "MIXED"];
const MAKERS = ["FuRyu", "Banpresto", "SEGA", "Taito", "Kotobukiya", "Alter", "Good Smile Company", "MegaHouse", "Max Factory", "FREEing", "Kadokawa", "Myethos", "Phat!", "Animester", "Bear Panda", "Other"];
const CATEGORIES = { COLLECTIBLE: "Figure", "HEAD SCULPT": "Head sculpt", "FULL CUSTOM": "Full custom" };

const photosOf = (urls: string) => splitPhotos(urls).photos;

/** A small copy of a photo, which is all the details writer needs */
async function shrink(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Photo not found");
  const photo = await createImageBitmap(await res.blob());
  const scale = Math.min(1, 1000 / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  const paper = canvas.getContext("2d")!;
  paper.fillStyle = "#fff"; // see-through photos would turn black
  paper.fillRect(0, 0, canvas.width, canvas.height);
  paper.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

/** What the form shows: an existing figure, a blank one, or a copy of another */
interface Editing { id: string | null; form: Draft; copyOf?: string }

/** One section of the admin page: the anime figures, or the BTS merch. Each has its own list, words and add form. */
export function Figures({ figures: all, tags, bts = false, nextNumber, run, busy }: { figures: Row[]; tags: Tags; bts?: boolean; nextNumber: string; run: Run; busy: boolean }) {
  const figures = all.filter((f) => Boolean(btsKind(f.category)) === bts);
  const [kind, setKind] = useState<BtsKind | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [search, setSearch] = useState("");
  /** The listing whose tag is being written, and whether only tagged ones are listed */
  const [tagging, setTagging] = useState<string | null>(null);
  const [onlyTagged, setOnlyTagged] = useState(false);
  const tagged = figures.filter((f) => tags[f.id]);
  const words = search.trim().toLowerCase();
  const shown = figures.filter((f) => (!kind || f.category === kind) && (!onlyTagged || tagged.length === 0 || tags[f.id]) && `${f.deploymentId} ${f.name} ${f.series}`.toLowerCase().includes(words));

  const open = (next: Editing) => {
    if (!next.id) { // so that the new one is in view once it is saved
      setKind(null);
      setSearch("");
      setOnlyTagged(false);
    }
    setEditing(next);
    window.scrollTo({ top: 0 });
  };
  // Older figures have their line and note in lib/figures.ts, so the form shows what shoppers see
  const formOf = (f: Row) => ({ ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, f[k as keyof ArtifactForm]])), figureLine: toFigure(f).line, highlights: splitNote(f.highlights).details, note: saleNote(f) }) as Draft;
  // A copy is one new figure, whatever became of the first one
  const copy = (f: Row) => open({
    id: null, copyOf: f.name,
    form: { ...formOf(f), deploymentId: nextNumber, imageUrls: "", note: "", inventory: 1, status: f.status === "PRE-ORDER" ? f.status : "AVAILABLE" },
  });

  if (editing) return <FigureForm {...editing} figures={figures} run={run} busy={busy} close={() => setEditing(null)} />;

  return (
    <section className="admin-list">
      <div className="admin-row spread">
        <h2 className="display">{bts ? "BTS merch" : "Figures"}</h2>
        <div className="admin-row">
          {bts
            ? KINDS.map((k) => <button key={k} type="button" className="btn" onClick={() => open({ id: null, form: { ...emptyToy(k), deploymentId: nextNumber } })}>Add a {BTS_KINDS[k].one.toLowerCase()}</button>)
            : <button type="button" className="btn" onClick={() => open({ id: null, form: { ...EMPTY, deploymentId: nextNumber } })}>Add a figure</button>}
        </div>
      </div>
      {figures.length > 0 && (
        <label className="field" style={{ maxWidth: 420 }}>
          <span>{bts ? "Find an item by name, member or number" : "Find a figure"}</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      )}
      {bts && figures.length > 0 && (
        <div role="group" aria-label="Show" className="admin-row">
          <button type="button" className="chip" aria-pressed={!kind} onClick={() => setKind(null)}>Everything ({figures.length})</button>
          {KINDS.map((k) => <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{BTS_KINDS[k].many} ({figures.filter((f) => f.category === k).length})</button>)}
        </div>
      )}
      {tagged.length > 0 && <div><button type="button" className="chip" aria-pressed={onlyTagged} onClick={() => setOnlyTagged(!onlyTagged)}>With a tag ({tagged.length})</button></div>}
      {shown.length === 0 && <p>{bts && figures.length === 0 ? "No BTS merch yet. Press one of the buttons above to add your first item." : bts ? "No items found." : "No figures found."}</p>}
      {shown.map((f) => (
        <article key={f.id} className="admin-card" data-figure={f.deploymentId}>
          <div className="admin-row spread">
            <div className="admin-row" style={{ flex: "1 1 260px", flexWrap: "nowrap", minWidth: 0 }}>
              <Listed urls={f.imageUrls} />
              <div style={{ minWidth: 0 }}>
                <h3 className="display">{f.name}</h3>
                <p>{[f.deploymentId, bts && BTS_KINDS[btsKind(f.category)!].one, f.series, bts && f.scale, f.price].filter(Boolean).join(" · ")}</p>
                {tags[f.id] && <p><strong>{tagSays(tags[f.id], f.price)}</strong></p>}
              </div>
            </div>
            <span className="admin-tag">{f.status === "SOLD OUT" ? "Sold out" : `${STATUSES[f.status as keyof typeof STATUSES] ?? f.status}: ${f.inventory}`}</span>
            <div className="admin-row">
              {(f.status === "AVAILABLE" || f.status === "LIMITED") && f.inventory > 0 && (
                <button type="button" className="btn-line" aria-label={`Sold on Shopee or in the shop: ${f.name}`} disabled={busy} onClick={() => { if (confirm(`Did ${f.name} (${f.deploymentId}) sell on Shopee or in your shop? This takes one off your website stock.`)) run(() => soldOnShopee(f.id), `${f.name} updated.`); }}>Sold on Shopee or in the shop</button>
              )}
              {(f.status !== "SOLD OUT" || tags[f.id]) && <button type="button" className="btn-line" aria-label={`Tag for ${f.name}`} aria-expanded={tagging === f.id} onClick={() => setTagging(tagging === f.id ? null : f.id)}>{tags[f.id] ? "Change the tag" : "Add a tag"}</button>}
              <button type="button" className="btn-line" aria-label={`Edit ${f.name}`} onClick={() => open({ id: f.id, form: formOf(f) })}>Edit</button>
              <button type="button" className="btn-line" aria-label={`Copy ${f.name}`} onClick={() => copy(f)}>Copy</button>
              <button type="button" className="btn-line" aria-label={`Delete ${f.name}`} disabled={busy} onClick={() => { if (confirm(`Delete ${f.name} (${f.deploymentId}) for good?`)) run(() => deleteArtifact(f.id), `${f.name} deleted.`); }}>Delete</button>
            </div>
          </div>
          {tagging === f.id && <TagForm id={f.id} name={f.name} usual={f.price} last={f.status !== "PRE-ORDER" && f.inventory === 1} tag={tags[f.id]} run={run} busy={busy} close={() => setTagging(null)} />}
        </article>
      ))}
    </section>
  );
}

/** A BTS item is shown cut out, as on its page */
function Listed({ urls }: { urls: string }) {
  const { photos, box } = splitPhotos(urls);
  // eslint-disable-next-line @next/next/no-img-element -- small photos only the shop sees
  return box?.cut ? <img src={box.src} alt="" loading="lazy" className="admin-thumb cut" /> : <Thumb url={photos[0]} />;
}

function Thumb({ url }: { url?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small photos only the shop sees
  return url ? <img src={url} alt="" loading="lazy" className="admin-thumb" /> : <span className="admin-thumb" />;
}

interface FormProps extends Editing { figures: Row[]; run: Run; busy: boolean; close: () => void }

function FigureForm({ id, form: start, copyOf, figures, run, busy, close }: FormProps) {
  const [form, setForm] = useState(start);
  const [uploading, setUploading] = useState(false);
  const [writing, setWriting] = useState(false);
  const [wrote, setWrote] = useState("");
  /** The photo her box is being cut out of */
  const [cutting, setCutting] = useState<string | null>(null);
  /** The photo a BTS item is being cut out of, and how that went */
  const [snipping, setSnipping] = useState<string | null>(null);
  const [snipped, setSnipped] = useState("");
  const [replaced, setReplaced] = useState<Pick<Draft, "highlights" | "note"> | null>(null);
  // The last short line the writer made. Any other one was typed by the shop.
  const drafted = useRef("");
  // What the form says now, for steps that finish later
  const latest = useRef(start);
  const top = useRef<HTMLHeadingElement>(null);
  const more = useRef<HTMLDetailsElement>(null);
  const { photos, box: ownBox } = splitPhotos(form.imageUrls);
  const shelfBox = toFigure({ id: id ?? "", ...form }).box;
  // BTS items have their own words, and only their own section's names and prices are offered
  const bts = btsKind(form.category), her = bts ? "its" : "her";
  const onShow = figures.map((f) => toFigure(f));
  const set = (change: Partial<Draft>) => {
    latest.current = { ...latest.current, ...change };
    setForm(latest.current);
  };

  const snip = async (url: string) => {
    setSnipping(url);
    setSnipped("Cutting it out of the photo. This can take up to a minute the first time.");
    try {
      const cut = await cutOut(url);
      set({ imageUrls: joinPhotos(photosOf(latest.current.imageUrls), cut) });
      setSnipped("");
    } catch (error) {
      setSnipped(error instanceof Error ? error.message : "The cut-out could not be made. Please try again.");
    }
    setSnipping(null);
  };

  const write = async (urls: string[], onlyNote = false) => {
    const { name, series, category } = latest.current;
    setWriting(true);
    setWrote(`Looking at ${her} photos. This can take up to a minute, and you can fill in the rest meanwhile.`);
    setReplaced(null);
    let result: Awaited<ReturnType<typeof writeDetails>>;
    try {
      result = await writeDetails(name, series, await Promise.all(urls.slice(0, MAX_PHOTOS).map(shrink)), Boolean(btsKind(category)));
    } catch {
      result = { error: "The details could not be written this time. Try again, or type them yourself." };
    }
    setWriting(false);
    if (!result.details) return setWrote(result.error ?? "");
    const { highlights, note } = latest.current;
    const fresh = result.note && (onlyNote || !note.trim() || note === drafted.current) ? result.note : note;
    if (onlyNote && !result.note) return setWrote("The short line could not be written this time. Try again, or type it yourself.");
    set({ note: fresh, ...(!onlyNote && { highlights: result.details }) });
    if (fresh === result.note) drafted.current = fresh;
    setReplaced(highlights.trim() || note.trim() ? { highlights, note } : null);
    setWrote(`Written from ${her} photos. Please read it before you save, as it can get small things wrong.`);
  };

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    // 01.jpg, 02.jpg, 10.jpg stay in that order
    const files = Array.from(input.files ?? []).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (files.length === 0) return;
    setUploading(true);
    let added: string[] = [];
    await run(async () => {
      const body = new FormData();
      files.forEach((file) => body.append("files", file));
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls) return { success: false, error: data.error ?? "The photos could not be uploaded." };
      added = data.urls;
      const had = splitPhotos(latest.current.imageUrls);
      set({ imageUrls: joinPhotos([...had.photos, ...added], had.box) });
      return { success: true };
    }, `Photos added. Save the ${bts ? "item" : "figure"} to keep them.`, false);
    input.value = "";
    setUploading(false);
    // Words the shop typed are never replaced without being asked. A copy starts with another figure's words.
    const { highlights, imageUrls } = latest.current;
    const untouched = !highlights.trim() || (copyOf !== undefined && highlights === start.highlights);
    await Promise.all([
      added.length > 0 && bts && !splitPhotos(imageUrls).box && snip(added[0]),
      added.length > 0 && untouched && write(photosOf(imageUrls)),
    ]);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { note, ...rest } = form;
    // A line the shop did not change stays where it is
    const kept = note.trim() === saleNote({ id: id ?? "", ...rest });
    const ready = { ...rest, highlights: joinNote(rest.highlights, kept ? null : note), figureLine: settledLine(form.figureLine, linesOf(onShow)) };
    if (await run(() => (id ? updateArtifact(id, ready) : createArtifact(ready)), `${form.name} saved.`)) close();
    else {
      if (more.current) more.current.open = true; // the listing number may be the problem
      top.current?.scrollIntoView();
    }
  };

  const text = (key: "deploymentId" | "name" | "series" | "price", label: string, more?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field"><span>{label}</span><input required value={form[key]} onChange={(e) => set({ [key]: key === "deploymentId" ? e.target.value.toUpperCase() : e.target.value })}
      onBlur={(e) => { if (key === "price" && /^\s*[\d,.]+\s*$/.test(e.target.value)) set({ price: `RM ${e.target.value.trim()}` }); }} {...more} /></label>
  );
  const pick = (key: "status" | "condition" | "scale" | "material" | "manufacturer" | "category", label: string, options: Record<string, string> | string[]) => {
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
      <h2 ref={top} className="display">{id ? `Edit ${start.name}` : copyOf ? `Copy of ${copyOf}` : bts ? `Add a ${BTS_KINDS[bts].one.toLowerCase()}` : "Add a figure"}</h2>
      {copyOf && <p>Change the name, check the rest, and add {her} own photos. The details are then written again for {bts ? "it" : "her"}.</p>}
      {bts && (
        <div role="group" aria-label="What is it?" className="admin-row">
          {KINDS.map((kind) => <button key={kind} type="button" className="chip" aria-pressed={bts === kind} onClick={() => set({ category: kind, material: BTS_KINDS[kind].material })}>{BTS_KINDS[kind].one}</button>)}
        </div>
      )}
      <div className="admin-cols">
        {text("name", "Name", bts ? { placeholder: "For example Donut break" } : undefined)}
        {bts ? (
          <>
            <label className="field"><span>Whose is it?</span>
              <select required value={form.series} onChange={(e) => set({ series: e.target.value })}>
                <option value="" disabled>Choose a name</option>
                {[...new Set([...MEMBERS, EVERYONE, form.series])].filter(Boolean).map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label className="field"><span>How tall is it, in cm?</span>
              <input type="number" required min={1} max={200} step={0.1} inputMode="decimal" value={heightOf(form.scale) ?? ""} onChange={(e) => set({ scale: e.target.value ? `${Math.round(e.target.valueAsNumber * 10) / 10} cm` : "" })} />
            </label>
            {pick("condition", "Condition", BTS_CONDITIONS)}
          </>
        ) : (
          <>
            {text("series", "Series", { list: "series" })}
            <datalist id="series">{[...new Set(figures.map((f) => f.series))].sort().map((s) => <option key={s} value={s} />)}</datalist>
          </>
        )}
        <div className="admin-list" style={{ gap: 10 }}>
          {text("price", "Price", { pattern: "RM ?[0-9,]+(\\.[0-9]{1,2})?", title: "For example RM 98" })}
          <div className="admin-row">
            {usualPrices(figures.map((f) => f.price)).map((price) => (
              <button key={price} type="button" className="chip" aria-pressed={form.price === price} onClick={() => set({ price })}>{price}</button>
            ))}
          </div>
        </div>
        {!bts && pick("manufacturer", "Maker", MAKERS)}
      </div>
      <label className="field"><span>Add photos (the first one is the main photo)</span>
        <input type="file" multiple accept="image/*" disabled={uploading || writing || snipping !== null} onChange={upload} />
      </label>
      {photos.length > 0 && (
        <div className="admin-row">
          {photos.map((url, i) => (
            <div key={url + i} style={{ display: "grid", gap: 6, justifyItems: "center" }}>
              <Thumb url={url} />
              <button type="button" className="chip" aria-label={`Remove photo ${i + 1}`} disabled={cutting === url || snipping === url} onClick={() => set({ imageUrls: joinPhotos(photos.filter((_, n) => n !== i), ownBox) })}>Remove</button>
            </div>
          ))}
        </div>
      )}
      {bts && (photos.length > 0 || ownBox) && (
        <div className="admin-card">
          <h3 className="display">On your BTS page</h3>
          <div className="admin-row" style={{ alignItems: "center", gap: 20 }}>
            <ToyPreview kind={bts} cut={ownBox?.cut ? ownBox : null} photo={photos[0]} cm={heightOf(form.scale)} />
            <div className="admin-list" style={{ gap: 12, flex: "1 1 240px" }}>
              <p>{ownBox?.cut ? "This is how it looks on the shelf. If a part is missing or something extra is there, cut it out of another photo." : "Without a cut-out, your page shows the first photo in a white frame."}</p>
              {photos.length > 1 && <p>Tap a photo to cut the item out of it:</p>}
              <div className="admin-row">
                {photos.length > 1 && photos.map((url, i) => <button key={url + i} type="button" className="box-pick" aria-label={`Cut it out of photo ${i + 1}`} aria-pressed={url === snipping} disabled={snipping !== null || uploading} onClick={() => snip(url)}><Thumb url={url} /></button>)}
                {photos.length === 1 && <button type="button" className="btn-line" disabled={snipping !== null || uploading} onClick={() => snip(photos[0])}>{ownBox ? "Cut it out again" : "Cut it out of the photo"}</button>}
                {ownBox && !snipping && <button type="button" className="btn-line" onClick={() => set({ imageUrls: joinPhotos(photos, null) })}>Remove the cut-out</button>}
              </div>
              <p role="status">{snipped}</p>
            </div>
          </div>
        </div>
      )}
      {!bts && (photos.length > 0 || ownBox) && (
        <div className="admin-card">
          <h3 className="display">Her box on the shelf</h3>
          {cutting === null ? (
            <div className="admin-row" style={{ alignItems: "flex-end", gap: 20 }}>
              {shelfBox && <StandingBox box={shelfBox} />}
              <div className="admin-list" style={{ gap: 12, flex: "1 1 240px" }}>
                <p>{shelfBox ? "This is how she stands in your cabinet." : "Without this, your cabinet shows her first photo in a white frame. You need one photo with the whole front of the box in it."}</p>
                <div className="admin-row">
                  {photos.length > 0 && <button type="button" className="btn-line" onClick={() => setCutting(photos[0])}>{shelfBox ? "Make her box again" : "Stand her box on the shelf"}</button>}
                  {ownBox && <button type="button" className="btn-line" onClick={() => set({ imageUrls: joinPhotos(photos, null) })}>Remove this box</button>}
                </div>
              </div>
            </div>
          ) : (
            <div className="admin-list" style={{ gap: 14 }}>
              {photos.length > 1 && (
                <>
                  <p>Tap the photo that shows the whole front of the box.</p>
                  <div className="admin-row">
                    {photos.map((url, i) => (
                      <button key={url + i} type="button" className="box-pick" aria-label={`Use photo ${i + 1}`} aria-pressed={url === cutting} onClick={() => setCutting(url)}><Thumb url={url} /></button>
                    ))}
                  </div>
                </>
              )}
              <BoxTool
                key={cutting} photo={cutting} number={photos.indexOf(cutting) + 1} cancel={() => setCutting(null)}
                done={(box) => { set({ imageUrls: joinPhotos(photosOf(latest.current.imageUrls), box) }); setCutting(null); }}
              />
            </div>
          )}
        </div>
      )}
      <div className="admin-list" style={{ gap: 10 }}>
        <label className="field"><span>Details, one per line</span>
          <textarea value={form.highlights} readOnly={writing} aria-describedby="wrote" placeholder={writing ? "" : "Add photos and this is written for you, or type it yourself."} onChange={(e) => set({ highlights: e.target.value })} />
        </label>
        <label className="field"><span>Short line under {her} name</span>
          <input value={form.note} maxLength={MAX_NOTE} readOnly={writing} placeholder={bts ? "For example: Not sharing. Don’t ask." : "For example: The moustache stays on."} aria-describedby="note-use" onChange={(e) => set({ note: e.target.value })} />
        </label>
        <p id="note-use">Shoppers see it in handwriting, {bts ? "with plushies on the BTS page and on its own page" : "in the cabinet and on her page"}. Leave it empty if you don’t want one.</p>
        <div className="admin-row">
          <button type="button" className="btn-line" disabled={writing || uploading || photos.length === 0} onClick={() => write(photos)}>{writing ? "Writing…" : form.highlights.trim() ? `Write it again from ${her} photos` : `Write it from ${her} photos`}</button>
          {form.highlights.trim() && !writing && <button type="button" className="btn-line" disabled={uploading || photos.length === 0} onClick={() => write(photos, true)}>Write only the short line</button>}
          {replaced !== null && !writing && <button type="button" className="btn-line" onClick={() => { set(replaced); setReplaced(null); setWrote("The earlier words are back."); }}>Put the old words back</button>}
        </div>
        <p id="wrote" role="status">{wrote}</p>
      </div>
      {/* A closed box would hide which field the browser is complaining about */}
      <details ref={more} open={Boolean(id)} className="admin-card" onInvalidCapture={(e) => { e.currentTarget.open = true; }}>
        <summary>
          <span className="admin-label">More details</span>
          <span>{[form.deploymentId, `${STATUSES[form.status as keyof typeof STATUSES] ?? form.status}: ${Number.isNaN(form.inventory) ? "?" : form.inventory}`, form.condition, form.scale, form.material, form.figureLine].filter(Boolean).join(" · ")}</span>
        </summary>
        <div className="admin-cols">
          {text("deploymentId", "Listing number", { pattern: "V6-[A-Z0-9\\-]+", title: "Starts with V6-, for example V6-030" })}
          {pick("status", "Status", STATUSES)}
          <label className="field"><span>How many you have</span>
            <input type="number" min={0} step={1} required value={Number.isNaN(form.inventory) ? "" : form.inventory} onChange={(e) => set({ inventory: e.target.valueAsNumber })} />
          </label>
          {bts ? (
            <label className="field"><span>Maker, if the tag says</span>
              <input value={form.manufacturer === "Unknown" ? "" : form.manufacturer} maxLength={60} list="makers" onChange={(e) => set({ manufacturer: e.target.value })} />
              <datalist id="makers">{[...new Set(figures.map((f) => f.manufacturer))].filter((m) => m && m !== "Unknown").map((m) => <option key={m} value={m} />)}</datalist>
            </label>
          ) : (
            <>
              {pick("condition", "Condition", CONDITIONS)}
              {pick("scale", "Scale", SCALES)}
              {pick("material", "Material", MATERIALS)}
              {pick("category", "Type", CATEGORIES)}
            </>
          )}
        </div>
        <div className="admin-list" style={{ gap: 10, marginTop: 18 }}>
          <label className="field" style={{ maxWidth: 420 }}><span>{bts ? "Collection, if the tag or box names one" : "Figure line, if the box has one"}</span>
            <input value={form.figureLine} maxLength={40} list="lines" placeholder={bts ? "" : "For example Relax time"} aria-describedby="line-use" onChange={(e) => set({ figureLine: e.target.value })} />
          </label>
          <datalist id="lines">{linesOf(onShow).map((line) => <option key={line} value={line} />)}</datalist>
          <div className="admin-row">
            {linesOf(onShow, bts ? undefined : form.manufacturer).map((line) => (
              <button key={line} type="button" className="chip" aria-pressed={form.figureLine === line} onClick={() => set({ figureLine: form.figureLine === line ? "" : line })}>{line}</button>
            ))}
          </div>
          <p id="line-use">{bts ? "It shows on the item’s own page." : "Shoppers get a button for each line in your cabinet, and it shows on her page."} Leave it empty if there isn’t one.</p>
        </div>
      </details>
      <div className="admin-row">
        <button className="btn btn-big" disabled={busy || uploading || writing || cutting !== null || snipping !== null}>{cutting !== null ? "Finish her box first" : snipping ? "Cutting it out…" : uploading ? "Adding photos…" : writing ? "Writing the details…" : bts ? "Save item" : "Save figure"}</button>
        <button type="button" className="btn-line" style={{ minHeight: 58 }} onClick={close}>Cancel</button>
      </div>
    </form>
  );
}
