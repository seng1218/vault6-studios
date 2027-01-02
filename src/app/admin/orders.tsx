"use client";

import React, { useState } from "react";
import { deleteOrder, updateDelivery, type fetchOrders } from "@/app/actions/order-actions";
import { isPickup, PAID_STATUSES, readyMessage, statusText } from "@/lib/shop-admin";
import { takenOff } from "@/lib/vouchers";
import type { Loaded, Run } from "./page";

type Order = Loaded<typeof fetchOrders>[number];

const money = (amount: number) => `RM ${amount.toFixed(2)}`;
const FILTERS = { send: "To do", paid: "All paid", all: "Everything" };

export function Orders({ orders, run, busy }: { orders: Order[]; run: Run; busy: boolean }) {
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  const shown = orders.filter((o) => filter === "all" || (filter === "send" ? o.status === "PAID" : PAID_STATUSES.includes(o.status)));

  return (
    <section className="admin-list">
      <h2 className="display">Orders</h2>
      <div className="admin-row">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>{FILTERS[f]}</button>
        ))}
      </div>
      {shown.length === 0 && <p>{filter === "send" ? "Nothing to do right now." : "No orders here yet."}</p>}
      {/* Remade when the stored delivery changes, so the box always starts from what is saved */}
      {shown.map((o) => <OrderCard key={`${o.id}-${o.status}-${o.trackingNumber}`} order={o} run={run} busy={busy} />)}
    </section>
  );
}

function OrderCard({ order: o, run, busy }: { order: Order; run: Run; busy: boolean }) {
  const [tracking, setTracking] = useState(o.trackingNumber ?? "");
  const paid = PAID_STATUSES.includes(o.status);
  const pickup = isPickup(o), ready = pickup && readyMessage(o);
  const sent = paid && o.status !== "PAID";

  const save = (status: string, done: string) => run(() => updateDelivery(o.id, status, tracking), done);
  const remove = () => {
    const warning = paid
      ? `${o.orderNumber} is a PAID order. Deleting it removes the buyer's address and your record of the sale for good. Delete it?`
      : `Delete ${o.orderNumber} for good?`;
    if (confirm(warning)) run(() => deleteOrder(o.id), `${o.orderNumber} deleted.`);
  };

  return (
    <article className="admin-card" data-order={o.orderNumber}>
      <div className="admin-row spread">
        <h3 className="display">{o.orderNumber}</h3>
        <span className={o.status === "PAID" ? "admin-tag now" : "admin-tag"}>{o.status === "PAID" ? pickup ? "Paid, collecting from the shop" : "Paid, to send" : statusText(o.status, pickup)}</span>
      </div>
      <ul>{o.items.map((i) => <li key={i.id}>{i.quantity} × {i.artifactName}</li>)}</ul>
      <div className="admin-cols">
        <div>
          <p className="admin-label">{pickup ? "Collecting" : "Send to"}</p>
          <p>{o.customerName}</p>
          {pickup ? <p>From your shop. Ask for the order number before you hand it over.</p> : (
            <>
              <p>{o.address}</p>
              <p>{[o.zip, o.city].filter(Boolean).join(" ")}</p>
              <p>{[o.state, o.country].filter(Boolean).join(", ")}</p>
            </>
          )}
        </div>
        <div>
          <p className="admin-label">Contact</p>
          <p>{o.phone || "No phone given"}</p>
          <p>{o.customerEmail}</p>
        </div>
        <div>
          <p className="admin-label">Payment</p>
          <p>Items {money(o.subtotal)}</p>
          <p>{pickup ? "Pickup, free" : `Delivery ${money(o.shipping)}`}</p>
          {takenOff(o) > 0 && <p>Voucher −{money(takenOff(o))}</p>}
          <p style={{ fontWeight: 700 }}>Total {money(o.total)}</p>
          <p>Transaction ID: {o.transactionId || "none"}</p>
          <p>Ordered {new Date(o.createdAt).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
      </div>
      {paid && pickup && (
        <div className="admin-list">
          {ready ? (o.status !== "COMPLETED" && <p>The buyer isn’t told automatically. When it’s packed, press “Ready to collect”, then “Message the buyer”.</p>) : <p>Their phone number doesn’t work with WhatsApp. Please email them when it’s ready.</p>}
          <div className="admin-row">
            {o.status === "PAID" && <button type="button" className="btn" disabled={busy} onClick={() => save("SHIPPED", `${o.orderNumber} is ready to collect. Now message the buyer.`)}>Ready to collect</button>}
            {o.status === "SHIPPED" && ready && <a className="btn" href={ready} target="_blank" rel="noopener noreferrer">Message the buyer</a>}
            {o.status !== "COMPLETED" && <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm(`Has the buyer collected ${o.orderNumber}?`)) save("COMPLETED", `${o.orderNumber} marked as collected.`); }}>Collected</button>}
            {sent && <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm("Mark this order as not ready?")) save("PAID", `${o.orderNumber} is back in To do.`); }}>Not ready after all</button>}
          </div>
        </div>
      )}
      {paid && !pickup && (
        <form className="admin-list" onSubmit={(e) => { e.preventDefault(); save(sent ? o.status : "SHIPPED", sent ? "Tracking number saved." : `${o.orderNumber} marked as sent.`); }}>
          <label className="field" style={{ maxWidth: 420 }}>
            <span>Tracking number</span>
            <input value={tracking} maxLength={60} autoComplete="off" onChange={(e) => setTracking(e.target.value.toUpperCase())} />
          </label>
          <div className="admin-row">
            <button className="btn" disabled={busy}>{sent ? "Save number" : "Mark as sent"}</button>
            {o.status === "SHIPPED" && <button type="button" className="btn-line" disabled={busy} onClick={() => save("COMPLETED", `${o.orderNumber} marked as delivered.`)}>Mark as delivered</button>}
            {sent && <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm("Mark this order as not sent? Its tracking number will be cleared.")) save("PAID", `${o.orderNumber} is back in To do.`); }}>Not sent after all</button>}
          </div>
          <p>The buyer isn’t told automatically. Please send them the number yourself.</p>
        </form>
      )}
      <div><button type="button" className="btn-line" disabled={busy} onClick={remove}>Delete order</button></div>
    </article>
  );
}
