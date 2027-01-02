"use client";

import { useState } from "react";
import { deleteMember, linkOrder, makePasswordLink, saveContact, setHidden, unlinkOrder, type fetchMembersForAdmin } from "@/app/actions/member-admin-actions";
import type { fetchOrders } from "@/app/actions/order-actions";
import { computeTier, TIER_NAMES } from "@/lib/member-profile";
import { isPickup, PAID_STATUSES, statusText, whatsapp } from "@/lib/shop-admin";
import type { Loaded, Run } from "./page";
import { GiveVoucher, VoucherLine, type Voucher } from "./vouchers";

type Member = Loaded<typeof fetchMembersForAdmin>[number];
type Order = Loaded<typeof fetchOrders>[number];
interface Shared { orders: Order[]; vouchers: Voucher[]; run: Run; busy: boolean }

const date = (day: Date | string) => new Date(day).toLocaleDateString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium" });

export function Members({ members, ...shared }: Shared & { members: Member[] }) {
  return (
    <section className="admin-list">
      <h2 className="display">Members</h2>
      {members.length === 0 && <p>Nobody has made an account yet.</p>}
      {members.map((m) => <MemberCard key={m.id} member={m} {...shared} />)}
    </section>
  );
}

const PANELS = { voucher: "Give a voucher", password: "Password help", contact: "Correct details", order: "Add an order" };
type Panel = keyof typeof PANELS;

function MemberCard({ member: m, orders, vouchers, run, busy }: Shared & { member: Member }) {
  const [open, setOpen] = useState<Panel | null>(null);
  const theirs = orders.filter((o) => o.userId === m.id), paid = theirs.filter((o) => PAID_STATUSES.includes(o.status));
  const gifts = vouchers.filter((v) => v.userId === m.id);
  const chat = whatsapp(m.phone, `Hi ${m.name}, this is Vault 6 Studios. `);
  // Only its own panel: another may have been opened while this one was saving
  const close = (panel: Panel) => (done: boolean) => { if (done) setOpen((now) => (now === panel ? null : now)); };

  const remove = () => {
    const waiting = theirs.filter((o) => o.status === "PAID" || o.status === "SHIPPED").length;
    const warning = `Delete ${m.name}’s account (${m.email}) for good? They won’t be able to log in, and what they’re watching goes too. ${theirs.length ? "Their orders stay in your Orders tab. " : ""}${waiting ? `${waiting === 1 ? "One order isn’t" : `${waiting} orders aren’t`} finished yet, so keep their contact details in mind. ` : ""}This can’t be undone.`;
    if (confirm(warning)) run(() => deleteMember(m.id), `${m.name}’s account is deleted.`);
  };
  const takeOut = (o: Order) => {
    if (confirm(`Take ${o.orderNumber} out of ${m.name}’s account? The order itself stays in your Orders tab.`)) run(() => unlinkOrder(m.id, o.orderNumber), `${o.orderNumber} is no longer in ${m.name}’s account.`);
  };

  return (
    <article className="admin-card" data-member={m.id}>
      <div className="admin-row spread">
        <h3 className="display">{m.name}</h3>
        <span className="admin-tag">{TIER_NAMES[computeTier(paid)]}</span>
      </div>
      <div className="admin-cols">
        <div>
          <p className="admin-label">Contact</p>
          <p>{m.email}</p>
          <p>{m.phone || "No phone given"}</p>
          <p>{[m.city, m.state].filter(Boolean).join(", ")}</p>
        </div>
        <div>
          <p className="admin-label">Account</p>
          <p>Joined {date(m.createdAt)}</p>
          <p>{paid.length} paid {paid.length === 1 ? "order" : "orders"}, RM {paid.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</p>
          <p>{m.hidden ? "You’ve hidden them from the public members page" : m.isPublicProfile ? `On the public members page as “${m.operativeName?.trim() || m.name}”` : "Private profile"}</p>
        </div>
        <div>
          <p className="admin-label">Watching</p>
          {m.wishlist.length === 0 && <p>Nothing yet</p>}
          <ul>{m.wishlist.map((w) => <li key={w.id}>{w.artifact.name}{w.artifact.status === "SOLD OUT" && " (sold)"}</li>)}</ul>
        </div>
      </div>
      {theirs.length > 0 && (
        <div>
          <p className="admin-label">Orders</p>
          <ul className="admin-list" style={{ gap: 6 }}>
            {theirs.map((o) => (
              <li key={o.id} className="admin-row">
                <span>{o.orderNumber}, {date(o.createdAt)}, RM {o.total.toFixed(2)}, {statusText(o.status, isPickup(o)).toLowerCase()}: {o.items.map((i) => i.artifactName).join(", ")}</span>
                <button type="button" className="text-link" style={{ cursor: "pointer" }} disabled={busy} onClick={() => takeOut(o)} aria-label={`Take ${o.orderNumber} out of this account`}>Take out</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {gifts.length > 0 && (
        <div>
          <p className="admin-label">Vouchers</p>
          <ul>{gifts.map((v) => <VoucherLine key={v.id} voucher={v} member={m} run={run} busy={busy} />)}</ul>
        </div>
      )}
      <div className="admin-row">
        {chat && <a className="btn" href={chat} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        {(Object.keys(PANELS) as Panel[]).map((p) => <button key={p} type="button" className="btn-line" aria-expanded={open === p} onClick={() => setOpen(open === p ? null : p)}>{PANELS[p]}</button>)}
        {(m.isPublicProfile || m.hidden) && (
          <button type="button" className="btn-line" disabled={busy} onClick={() => run(() => setHidden(m.id, !m.hidden), m.hidden ? `${m.name} can be on the public page again.` : `${m.name} is hidden from the public page.`)}>
            {m.hidden ? "Allow on public page" : "Hide from public page"}
          </button>
        )}
        <button type="button" className="btn-line" disabled={busy} onClick={remove}>Delete account</button>
      </div>
      {open === "voucher" && <GiveVoucher member={m} run={run} busy={busy} done={close("voucher")} />}
      {open === "password" && <PasswordHelp member={m} run={run} busy={busy} />}
      {open === "contact" && <ContactForm member={m} run={run} busy={busy} done={close("contact")} />}
      {open === "order" && <AddOrder member={m} orders={orders} run={run} busy={busy} done={close("order")} />}
    </article>
  );
}

function PasswordHelp({ member: m, run, busy }: Omit<Shared, "orders" | "vouchers"> & { member: Member }) {
  const [made, setMade] = useState<{ link: string; until: number } | null>(null);
  const make = () => run(async () => {
    const res = await makePasswordLink(m.id);
    if ("link" in res && res.link && res.until) setMade({ link: res.link, until: res.until });
    return res;
  }, "The link is ready. Now send it to them.", false);

  const until = made && new Date(made.until).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", weekday: "long", hour: "numeric", minute: "2-digit" });
  const text = made && `Hi ${m.name}, here is your link to choose a new password for Vault 6 Studios: ${made.link}\n\nIt works once, until ${until}. If you didn’t ask for this, please ignore it.`;
  const chat = text && whatsapp(m.phone, text);
  return (
    <div className="admin-list">
      <p style={{ maxWidth: "44em" }}>If {m.name} can’t log in, make a link that lets them choose a new password. Anyone who has the link can open the account, so only send it to the {m.phone ? "phone or email" : "email"} shown here, even if someone asks you to use another one.</p>
      {!made && <div><button type="button" className="btn" disabled={busy} onClick={make}>Make the link</button></div>}
      {made && text && (
        <>
          <label className="field" style={{ maxWidth: 620 }}>
            <span>Works once, until {until}</span>
            <input readOnly value={made.link} onFocus={(e) => e.target.select()} />
          </label>
          <div className="admin-row">
            {chat && <a className="btn" href={chat} target="_blank" rel="noopener noreferrer">Send to {m.phone}</a>}
            <a className={chat ? "btn-line" : "btn"} href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Your new Vault 6 password")}&body=${encodeURIComponent(text)}`}>Email it to them</a>
          </div>
        </>
      )}
    </div>
  );
}

function ContactForm({ member: m, run, busy, done }: Omit<Shared, "orders" | "vouchers"> & { member: Member; done: (ok: boolean) => void }) {
  const [form, setForm] = useState({ name: m.name, email: m.email, phone: m.phone });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.email.trim().toLowerCase() !== m.email && !confirm(`Change the email to ${form.email.trim()}? They will log in with it from now on. Please be sure it’s really ${m.name} who asked.`)) return;
    done(await run(() => saveContact(m.id, form), "Their details are saved."));
  };
  return (
    <form className="admin-list" style={{ maxWidth: 460 }} onSubmit={save}>
      <label className="field"><span>Name</span><input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label className="field"><span>Email, which they log in with</span><input required type="email" maxLength={200} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label className="field"><span>Phone</span><input type="tel" maxLength={40} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
      <div><button className="btn" disabled={busy}>Save details</button></div>
    </form>
  );
}

function AddOrder({ member: m, orders, run, busy, done }: Omit<Shared, "vouchers"> & { member: Member; done: (ok: boolean) => void }) {
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState("");
  const free = orders.filter((o) => !o.userId && PAID_STATUSES.includes(o.status));
  const likely = free.filter((o) => o.customerEmail.toLowerCase() === m.email);

  const add = async (o: Order) => {
    setProblem("");
    if (o.customerEmail.toLowerCase() !== m.email && !confirm(`${o.orderNumber} was paid for by ${o.customerName} with a different email, ${o.customerEmail}. ${m.name} will see what was in it. Add it anyway?`)) return;
    done(await run(() => linkOrder(m.id, o.orderNumber), `${o.orderNumber} is now in ${m.name}’s account.`));
  };
  const find = (e: React.FormEvent) => {
    e.preventDefault();
    const number = typed.trim().toUpperCase(), order = free.find((o) => o.orderNumber.toUpperCase() === number);
    if (order) return add(order);
    const other = orders.find((o) => o.orderNumber.toUpperCase() === number);
    setProblem(!other ? "There’s no order with that number." : other.userId === m.id ? "That order is already in this account." : other.userId ? "That order is in someone else’s account." : "That order hasn’t been paid for.");
  };
  return (
    <div className="admin-list">
      <p style={{ maxWidth: "44em" }}>For an order {m.name} paid for without logging in. It then shows in their account and counts towards their level.</p>
      {likely.map((o) => <div key={o.id}><button type="button" className="btn" disabled={busy} onClick={() => add(o)}>Add {o.orderNumber}, paid with the same email</button></div>)}
      <form className="admin-row" style={{ alignItems: "flex-end" }} onSubmit={find}>
        <label className="field"><span>Order number</span><input required maxLength={40} autoComplete="off" value={typed} onChange={(e) => { setTyped(e.target.value); setProblem(""); }} /></label>
        <button className={likely.length ? "btn-line" : "btn"} disabled={busy}>Add this order</button>
      </form>
      {problem && <p role="alert" style={{ fontWeight: 700 }}>{problem}</p>}
    </div>
  );
}
