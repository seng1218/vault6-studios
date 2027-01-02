"use client";

import { useState } from "react";
import { giveVoucher, saveAutoVouchers, spendInShop, takeVoucherBack, type fetchVouchersForAdmin } from "@/app/actions/voucher-actions";
import type { fetchMembersForAdmin } from "@/app/actions/member-admin-actions";
import { VoucherTicket } from "@/components/voucher-ticket";
import { malaysianDay } from "@/lib/announcement";
import { TIER_NAMES } from "@/lib/member-profile";
import { SITE } from "@/lib/seo";
import { whatsapp } from "@/lib/shop-admin";
import { dayText } from "@/lib/store";
import { dayAhead } from "@/lib/tags";
import { AUTO_KINDS, autoForm, autoNote, checkAuto, checkVoucher, MAX_NOTE, offerText, orderText, worthText, type AutoForm, type AutoKind, type AutoVouchers, type WorthForm } from "@/lib/vouchers";
import type { Loaded, Run } from "./page";

export type Voucher = NonNullable<Awaited<ReturnType<typeof fetchVouchersForAdmin>>>["vouchers"][number];
type Member = Loaded<typeof fetchMembersForAdmin>[number];
type Who = Pick<Member, "id" | "name" | "phone">;
interface Shared { run: Run; busy: boolean }

const WORDS = ["Thank you", "Sorry for the wait", "Happy birthday"];
const short = (day: string) => dayText(day, { day: "numeric", month: "long" });

function says(v: Voucher): string {
  if (v.state === "used") return `Used ${short(malaysianDay(new Date(v.usedAt!)))}${v.orderNumber ? ` on ${v.orderNumber}` : " in the shop"}`;
  if (v.state === "paying") return `On ${v.orderNumber}, waiting for payment`;
  return v.state === "ended" ? `Ended ${short(v.until)}` : `Ready, until ${short(v.until)}`;
}

/** One voucher, with what the shop can still do about it */
export function VoucherLine({ voucher: v, member: m, showName, run, busy }: Shared & { voucher: Voucher; member: Who; showName?: boolean }) {
  const open = v.state === "ready" || v.state === "ended", worth = worthText(v);
  const text = `Hi ${m.name}, there’s a voucher in your Vault 6 account: ${offerText(v)}, until ${short(v.until)}.${v.note ? ` ${v.note}!` : ""} Log in, then press “Use it” in your cart: ${SITE}/member`;
  const chat = v.state === "ready" && whatsapp(m.phone, text);
  return (
    <li className="voucher-line" data-voucher={v.id} data-state={v.state}>
      <div>
        <p><b>{worth}</b>, {orderText(v)}{showName && <>, for <b>{m.name}</b></>}</p>
        <p style={{ fontSize: 16 }}>{says(v)}{v.note && `. “${v.note}”`}</p>
      </div>
      {open && (
        <div className="admin-row">
          {chat && <a className="btn-line" href={chat} target="_blank" rel="noopener noreferrer">Tell them</a>}
          {v.state === "ready" && v.amount !== null && <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm(`Has ${m.name} used ${worth} at your counter? It can’t be used again after this.`)) run(() => spendInShop(v.id), `${m.name}’s voucher is used.`); }}>Used in the shop</button>}
          <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm(`Take back ${worth} from ${m.name}? It disappears from their account.`)) run(() => takeVoucherBack(v.id), `The voucher is gone from ${m.name}’s account.`); }}>Take back</button>
        </div>
      )}
    </li>
  );
}

/** What a voucher takes off, and on which orders */
function WorthFields({ form: f, set }: { form: WorthForm; set: (change: Partial<WorthForm>) => void }) {
  return (
    <>
      <div className="admin-row">
        <button type="button" className="chip" aria-pressed={!f.free} onClick={() => set({ free: false })}>Money off</button>
        <button type="button" className="chip" aria-pressed={f.free} onClick={() => set({ free: true })}>Free delivery</button>
      </div>
      <div className="admin-cols">
        {!f.free && <label className="field"><span>RM off</span><input required inputMode="decimal" value={f.amount} placeholder="5" onChange={(e) => set({ amount: e.target.value })} /></label>}
        <label className="field"><span>Smallest order in RM{f.free && " (leave empty for any)"}</span><input required={!f.free} inputMode="decimal" value={f.minimum} placeholder={f.free ? "" : "60"} onChange={(e) => set({ minimum: e.target.value })} /></label>
      </div>
      <label className="admin-check"><input type="checkbox" checked={f.onSpecial} onChange={(e) => set({ onSpecial: e.target.checked })} />Also works on figures with a special price</label>
    </>
  );
}

export function GiveVoucher({ member: m, run, busy, done }: Shared & { member: Who; done: (ok: boolean) => void }) {
  const [now] = useState(() => new Date());
  const [form, setForm] = useState({ free: false, amount: "", minimum: "", onSpecial: false, until: dayAhead(now, 30), note: "" });
  const set = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));
  const checked = checkVoucher(form, now);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    done(await run(() => giveVoucher(m.id, form), `${m.name} has a voucher. Press “Tell them” to let them know.`));
  };
  return (
    <form className="admin-list" onSubmit={save} aria-label={`Voucher for ${m.name}`}>
      <WorthFields form={form} set={set} />
      <div className="admin-cols">
        <label className="field"><span>Last day</span><input type="date" required min={malaysianDay(now)} max={dayAhead(now, 366)} value={form.until} onChange={(e) => set({ until: e.target.value })} /></label>
        <label className="field"><span>Words on it, if you like</span><input maxLength={MAX_NOTE} value={form.note} onChange={(e) => set({ note: e.target.value })} /></label>
      </div>
      <div className="admin-row">{WORDS.map((note) => <button key={note} type="button" className="chip" aria-pressed={form.note === note} onClick={() => set({ note })}>{note}</button>)}</div>
      {typeof checked === "string" ? (form.amount || form.free) && <p role="status">{checked}</p> : <VoucherTicket voucher={checked} />}
      <div><button className="btn" disabled={busy || typeof checked === "string"}>Give the voucher</button></div>
    </form>
  );
}

const WHEN: Record<AutoKind, string> = {
  WELCOME: "When someone makes an account",
  AGENT: "On their first paid order",
  OPERATIVE: "On 3 paid orders, or RM 150 in all",
  DIRECTOR: "On 10 paid orders, or RM 800 in all",
};
const titleOf = (kind: AutoKind) => (kind === "WELCOME" ? "Welcome" : TIER_NAMES[kind]);
const FILTERS = { ready: "Not used yet", used: "Used", all: "All" };

export function VouchersTab({ vouchers, auto, members, run, busy }: Shared & { vouchers: Voucher[]; auto: AutoVouchers; members: Member[] }) {
  const [filter, setFilter] = useState<keyof typeof FILTERS>("ready");
  const shown = vouchers.filter((v) => filter === "all" || (filter === "used" ? v.state === "used" : v.state === "ready" || v.state === "paying"));
  return (
    <section className="admin-list">
      <h2 className="display">Vouchers</h2>
      <p style={{ maxWidth: "44em" }}>To give one to a single member, open Members and press “Give a voucher”. The ones below are given for you. Each voucher works once, one on each order, and only in Malaysia for now.</p>
      <AutoForms auto={auto} run={run} busy={busy} />
      <h3 className="display" style={{ fontSize: 28, marginTop: 12 }}>Given so far</h3>
      <div className="admin-row">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>{FILTERS[f]}</button>)}
      </div>
      {shown.length === 0 ? <p>None here.</p> : (
        <ul className="admin-card">
          {shown.map((v) => {
            const member = members.find((m) => m.id === v.userId);
            return member && <VoucherLine key={v.id} voucher={v} member={member} showName run={run} busy={busy} />;
          })}
        </ul>
      )}
    </section>
  );
}

function AutoForms({ auto, run, busy }: Shared & { auto: AutoVouchers }) {
  const [form, setForm] = useState<AutoForm>(() => autoForm(auto)), [now] = useState(() => new Date());
  const checked = checkAuto(form), same = typeof checked !== "string" && JSON.stringify(autoForm(checked)) === JSON.stringify(autoForm(auto));
  const set = (kind: AutoKind, change: Partial<AutoForm[AutoKind]>) => setForm((f) => ({ ...f, [kind]: { ...f[kind], ...change } }));
  return (
    <form className="admin-list" onSubmit={(e) => { e.preventDefault(); run(() => saveAutoVouchers(form), "Saved. Vouchers given before stay as they are."); }}>
      <div className="auto-vouchers">
        {AUTO_KINDS.map((kind) => {
          const f = form[kind];
          return (
            <fieldset key={kind} className="admin-card" style={{ alignContent: "start" }}>
              <legend className="sr-only">{titleOf(kind)} voucher</legend>
              <div>
                <h3 className="display" aria-hidden="true">{titleOf(kind)}</h3>
                <p style={{ fontSize: 16 }}>{WHEN[kind]}</p>
              </div>
              <label className="admin-check"><input type="checkbox" checked={f.on} onChange={(e) => set(kind, { on: e.target.checked })} />Give this voucher</label>
              {f.on && (
                <>
                  <WorthFields form={f} set={(change) => set(kind, change)} />
                  <label className="field"><span>Days it lasts</span><input required inputMode="numeric" value={f.days} onChange={(e) => set(kind, { days: e.target.value })} /></label>
                  {typeof checked !== "string" && <VoucherTicket voucher={{ ...checked[kind], note: autoNote(kind), until: dayAhead(now, checked[kind].days) }} />}
                </>
              )}
            </fieldset>
          );
        })}
      </div>
      {typeof checked === "string" && <p role="alert"><strong>{checked}</strong></p>}
      <p style={{ maxWidth: "44em" }}>Members get a level voucher when they reach that level from now on, not for a level they’re at already. A welcome voucher works once for each phone number.</p>
      <div><button className="btn" disabled={busy || same || typeof checked === "string"}>Save these</button></div>
    </form>
  );
}
