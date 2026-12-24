"use client";

import React from "react";
import Link from "next/link";
import { useCurrency } from "@/components/currency-provider";

// Links here and in the cabinet don’t load ahead: each one costs server time, and the free Cloudflare plan runs out of it
const LINKS = [
  ["Delivery", "/shipping"],
  ["Track a parcel", "/tracking"],
  ["Returns", "/return-policy"],
  ["Payment", "/payment-policy"],
  ["Privacy", "/privacy-policy"],
  ["Terms", "/terms"],
  ["Contact", "/contact"],
  ["About", "/about"],
  ["Blog", "/blog"],
  ["Members", "/members"],
  ["Garage kits", "/kits"],
];

export function Footer() {
  const { currency, setCurrency } = useCurrency();

  return (
    <footer className="site-foot gutter">
      <div className="row">
        <p style={{ maxWidth: "31em" }}>
          Free delivery in Malaysia when you spend RM&nbsp;100. Under that it’s RM&nbsp;10, or RM&nbsp;15 to Sabah and Sarawak.{" "}
          <span className="note" style={{ opacity: 0.9 }}>Merry Christmas from Malaysia — every holiday parcel is packed by hand.</span>
        </p>
        <nav aria-label="Footer" className="site-nav" style={{ maxWidth: 560, columnGap: 26 }}>
          {LINKS.map(([name, href]) => <Link prefetch={false} key={href} href={href} style={{ padding: "10px 0" }}>{name}</Link>)}
        </nav>
      </div>
      <div className="row" style={{ marginTop: 26, alignItems: "center" }}>
        <p style={{ fontSize: 15 }}>
          © {new Date().getFullYear()} Vault 6 Studios by Crafted Legacies, Malaysia.<br />
          Registered under the Malaysian Consumer Protection Act 1999 and Electronic Commerce Act 2006.
        </p>
        <div role="group" aria-label="Show prices in" style={{ display: "flex", gap: 8 }}>
          {(["MYR", "SGD"] as const).map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c}</button>
          ))}
        </div>
      </div>
    </footer>
  );
}
