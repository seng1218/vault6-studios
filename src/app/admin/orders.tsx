"use client";

import React, { useState } from "react";
import { deleteOrder, updateDelivery, type fetchOrders } from "@/app/actions/order-actions";
import { ORDER_STATUS, PAID_STATUSES } from "@/lib/shop-admin";
import type { Loaded, Run } from "./page";

type Order = Loaded<typeof fetchOrders>[number];

const money = (amount: number) => `RM ${amount.toFixed(2)}`;
const FILTERS = { send: "To send", paid: "All paid", all: "Everything" };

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
      {shown.length === 0 && <p>{filter === "send" ? "Nothing to send right now." : "No orders here yet."}</p>}
      {/* Remade when the stored delivery changes, so the box always starts from what is saved */}
      {shown.map((o) => <OrderCard key={`${o.id}-${o.status}-${o.trackingNumber}`} order={o} run={run} busy={busy} />)}
    </section>
  );
}

function OrderCard({ order: o, run, busy }: { order: Order; run: Run; busy: boolean }) {
  const [tracking, setTracking] = useState(o.trackingNumber ?? "");
  const paid = PAID_STATUSES.includes(o.status);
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
        <span className={o.status === "PAID" ? "admin-tag now" : "admin-tag"}>{o.status === "PAID" ? "Paid, to send" : ORDER_STATUS[o.status] ?? o.status}</span>
      </div>
      <ul>{o.items.map((i) => <li key={i.id}>{i.quantity} × {i.artifactName}</li>)}</ul>
      <div className="admin-cols">
        <div>
          <p className="admin-label">Send to</p>
          <p>{o.customerName}</p>
          <p>{o.address}</p>
          <p>{[o.zip, o.city].filter(Boolean).join(" ")}</p>
          <p>{[o.state, o.country].filter(Boolean).join(", ")}</p>
        </div>
        <div>
          <p className="admin-label">Contact</p>
          <p>{o.phone || "No phone given"}</p>
          <p>{o.customerEmail}</p>
        </div>
        <div>
          <p className="admin-label">Payment</p>
          <p>Figures {money(o.subtotal)}</p>
          <p>Delivery {money(o.shipping)}</p>
          <p style={{ fontWeight: 700 }}>Total {money(o.total)}</p>
          <p>Transaction ID: {o.transactionId || "none"}</p>
          <p>Ordered {new Date(o.createdAt).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
      </div>
      {paid && (
        <form className="admin-list" onSubmit={(e) => { e.preventDefault(); save(sent ? o.status : "SHIPPED", sent ? "Tracking number saved." : `${o.orderNumber} marked as sent.`); }}>
          <label className="field" style={{ maxWidth: 420 }}>
            <span>Tracking number</span>
            <input value={tracking} maxLength={60} autoComplete="off" onChange={(e) => setTracking(e.target.value.toUpperCase())} />
          </label>
          <div className="admin-row">
            <button className="btn" disabled={busy}>{sent ? "Save number" : "Mark as sent"}</button>
            {o.status === "SHIPPED" && <button type="button" className="btn-line" disabled={busy} onClick={() => save("COMPLETED", `${o.orderNumber} marked as delivered.`)}>Mark as delivered</button>}
            {sent && <button type="button" className="btn-line" disabled={busy} onClick={() => { if (confirm("Mark this order as not sent? Its tracking number will be cleared.")) save("PAID", `${o.orderNumber} is back in To send.`); }}>Not sent after all</button>}
          </div>
          <p>The buyer isn’t told automatically. Please send them the number yourself.</p>
        </form>
      )}
      <div><button type="button" className="btn-line" disabled={busy} onClick={remove}>Delete order</button></div>
    </article>
  );
}
