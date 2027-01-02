"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { fetchAnnouncementForAdmin } from "@/app/actions/announcement-actions";
import { fetchLinesForAdmin } from "@/app/actions/home-line-actions";
import { fetchHoursForAdmin } from "@/app/actions/hours-actions";
import { fetchDhlForAdmin, fetchPricesForAdmin, fetchRatesForAdmin } from "@/app/actions/delivery-actions";
import { fetchThemeForAdmin } from "@/app/actions/theme-actions";
import { fetchArtifacts, fetchTagsForAdmin } from "@/app/actions/artifact-actions";
import { fetchOrders } from "@/app/actions/order-actions";
import { fetchMembersForAdmin } from "@/app/actions/member-admin-actions";
import { fetchVouchersForAdmin } from "@/app/actions/voucher-actions";
import { verifyOmniKey, checkAdminAuth, logoutAdmin, isTOTPConfigured } from "@/app/actions/auth-actions";
import { ADMIN_DENIED } from "@/lib/admin-denied";
import { SHELF_CODES, toFigure } from "@/lib/figures";
import { nextListingNumber, stockTotals } from "@/lib/shop-admin";
import { AnnouncementTab } from "./announcement";
import { DeliveryTab } from "./delivery";
import { HoursTab } from "./hours";
import { HomeLinesForm } from "./home-lines";
import { Figures } from "./figures";
import { Members } from "./members";
import { Orders } from "./orders";
import { Security } from "./security";
import { ThemeTab } from "./theme";
import { VouchersTab } from "./vouchers";

/** The list an admin action sends back when it works */
export type Loaded<T extends () => Promise<{ data?: unknown[] } | object>> = Extract<Awaited<ReturnType<T>>, { data: unknown[] }>["data"];

type Result = { success: boolean; error?: string; /** Shown instead of the usual message */ note?: string };
/** Runs an admin action, says how it went, and reloads the lists. True when it worked. */
export type Run = (action: () => Promise<Result>, done: string, reload?: boolean) => Promise<boolean>;

const TABS = { orders: "Orders", figures: "Figures", bts: "BTS merch", announcement: "Announcement", theme: "Festive theme", delivery: "Delivery", hours: "Opening hours", members: "Members", vouchers: "Vouchers", security: "Login security" };
type Tab = keyof typeof TABS;

interface Data {
  figures: Loaded<typeof fetchArtifacts>;
  orders: Loaded<typeof fetchOrders>;
  members: Loaded<typeof fetchMembersForAdmin>;
  announcement: NonNullable<Awaited<ReturnType<typeof fetchAnnouncementForAdmin>>>;
  lines: NonNullable<Awaited<ReturnType<typeof fetchLinesForAdmin>>>;
  prices: NonNullable<Awaited<ReturnType<typeof fetchPricesForAdmin>>>;
  dhl: NonNullable<Awaited<ReturnType<typeof fetchDhlForAdmin>>>;
  rates: NonNullable<Awaited<ReturnType<typeof fetchRatesForAdmin>>>;
  theme: NonNullable<Awaited<ReturnType<typeof fetchThemeForAdmin>>>;
  hours: NonNullable<Awaited<ReturnType<typeof fetchHoursForAdmin>>>;
  tags: NonNullable<Awaited<ReturnType<typeof fetchTagsForAdmin>>>;
  vouchers: NonNullable<Awaited<ReturnType<typeof fetchVouchersForAdmin>>>;
  twoStep: boolean;
}

export default function AdminPage() {
  /** Undefined until we know whether this browser is logged in */
  const [signedIn, setSignedIn] = useState<boolean>();
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>("orders");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const signOut = (why = "") => {
    setSignedIn(false);
    setData(null);
    setTab("orders");
    setMessage(why);
  };

  const load = async () => {
    if (!(await checkAdminAuth())) return signOut("You have been logged out. Please log in again.");
    const [figures, orders, members, twoStep, announcement, lines, prices, theme, dhl, rates, hours, tags, vouchers] = await Promise.all([fetchArtifacts(), fetchOrders(), fetchMembersForAdmin(), isTOTPConfigured(), fetchAnnouncementForAdmin(), fetchLinesForAdmin(), fetchPricesForAdmin(), fetchThemeForAdmin(), fetchDhlForAdmin(), fetchRatesForAdmin(), fetchHoursForAdmin(), fetchTagsForAdmin(), fetchVouchersForAdmin()]);
    if (!("data" in figures && figures.data && "data" in orders && orders.data && "data" in members && members.data && announcement && lines && prices && theme && dhl && rates && hours && tags && vouchers)) {
      return setMessage("Some of the shop’s records could not be loaded. Please press Refresh.");
    }
    setData({ figures: figures.data, orders: orders.data, members: members.data, twoStep, announcement, lines, prices, theme, dhl, rates, hours, tags, vouchers });
  };

  const run: Run = async (action, done, reload = true) => {
    setBusy(true);
    setMessage("");
    try {
      const res = await action();
      if (!res.success) {
        if (res.error === ADMIN_DENIED.error) signOut("You have been logged out. Please log in again.");
        else setMessage(res.error ?? "That did not work. Please try again.");
        return false;
      }
      setMessage(res.note ?? done);
      if (reload) await load();
      return true;
    } catch {
      setMessage("The shop could not be reached. Please press Refresh to see what was saved.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    checkAdminAuth().then((yes) => { setSignedIn(yes); if (yes) return load(); }).catch(() => setMessage("The shop could not be reached. Please reload the page."));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the page opens
  }, []);

  const stock = stockTotals((data?.figures ?? []).map((f) => ({ ...f, price: toFigure(f).price })));
  // Numbers of deleted figures stay taken: old orders still point at them
  const nextNumber = nextListingNumber([
    ...SHELF_CODES,
    ...(data?.figures ?? []).map((f) => f.deploymentId),
    ...(data?.orders ?? []).flatMap((o) => o.items.map((i) => i.artifactId)),
  ]);
  const toSend = data?.orders.filter((o) => o.status === "PAID").length ?? 0;

  return (
    <main className="shop">
      <Header />
      <div className="gutter fill admin">
        <div className="admin-row spread">
          <h1 className="display">{signedIn ? "Your shop" : "Admin"}</h1>
          {signedIn && (
            <div className="admin-row">
              <button type="button" className="btn-line" disabled={busy} onClick={() => run(async () => ({ success: true }), "")}>Refresh</button>
              <button type="button" className="btn-line" onClick={async () => { await logoutAdmin(); signOut(); }}>Log out</button>
            </div>
          )}
        </div>

        <div role="status" className="admin-status">{message && <p className="admin-message">{message}</p>}</div>

        {signedIn === false && <Login onDone={() => { setSignedIn(true); setMessage(""); return load(); }} />}
        {signedIn && !data && !message && <p>Loading…</p>}

        {data && (
          <>
            <div className="admin-cols">
              <Count value={toSend} label={toSend === 1 ? "paid order to do" : "paid orders to do"} />
              <Count value={stock.units} label={`items in stock, across ${stock.listings} listings`} />
              <Count value={`RM ${stock.value.toLocaleString("en-MY")}`} label="worth of stock" />
            </div>
            <nav aria-label="Admin" className="admin-row">
              {(Object.keys(TABS) as Tab[]).map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={tab === t} onClick={() => { setTab(t); setMessage(""); }}>{TABS[t]}</button>
              ))}
            </nav>
            {tab === "orders" && <Orders orders={data.orders} run={run} busy={busy} />}
            {tab === "figures" && <Figures figures={data.figures} tags={data.tags} nextNumber={nextNumber} run={run} busy={busy} />}
            {tab === "bts" && <Figures bts figures={data.figures} tags={data.tags} nextNumber={nextNumber} run={run} busy={busy} />}
            {tab === "announcement" && <AnnouncementTab key={JSON.stringify(data.announcement)} saved={data.announcement} figures={data.figures} run={run} busy={busy} />}
            {tab === "announcement" && <HomeLinesForm saved={data.lines} figures={data.figures} run={run} busy={busy} />}
            {tab === "theme" && <ThemeTab saved={data.theme} run={run} busy={busy} />}
            {tab === "delivery" && <DeliveryTab key={JSON.stringify([data.prices, data.dhl, data.rates])} saved={data.prices} dhl={data.dhl} rates={data.rates} figures={data.figures} run={run} busy={busy} />}
            {tab === "hours" && <HoursTab key={JSON.stringify(data.hours)} saved={data.hours} run={run} busy={busy} />}
            {tab === "members" && <Members members={data.members} orders={data.orders} vouchers={data.vouchers.vouchers} run={run} busy={busy} />}
            {tab === "vouchers" && <VouchersTab key={JSON.stringify(data.vouchers.auto)} {...data.vouchers} members={data.members} run={run} busy={busy} />}
            {tab === "security" && <Security on={data.twoStep} run={run} busy={busy} />}
          </>
        )}
      </div>
    </main>
  );
}

function Count({ value, label }: { value: number | string; label: string }) {
  return <div className="admin-card" style={{ gap: 4 }}><p className="admin-count">{value}</p><p>{label}</p></div>;
}

function Login({ onDone }: { onDone: () => Promise<void> }) {
  const [key, setKey] = useState("");
  const [code, setCode] = useState("");
  const [askCode, setAskCode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await verifyOmniKey(key, askCode ? code : undefined);
      if (res.success) return await onDone();
      if (res.requireTOTP) setAskCode(true);
      else setError(res.error ?? "Could not log you in.");
    } catch {
      setError("The shop could not be reached. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="admin-list" style={{ maxWidth: 460 }}>
      {error && <p role="alert" className="admin-message">{error}</p>}
      {askCode ? (
        <label className="field" key="code"><span>6-digit code from your authenticator app</span>
          <input required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        </label>
      ) : (
        <label className="field" key="key"><span>Admin key</span>
          <input required type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} />
        </label>
      )}
      <div className="admin-row">
        <button className="btn btn-big" disabled={busy}>{busy ? "Checking…" : "Log in"}</button>
        {askCode && <button type="button" className="btn-line" style={{ minHeight: 58 }} onClick={() => { setAskCode(false); setCode(""); setError(""); }}>Back</button>}
      </div>
    </form>
  );
}
