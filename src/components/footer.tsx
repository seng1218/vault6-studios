"use client";

import React from "react";
import Link from "next/link";
import { useCurrency } from "@/components/currency-provider";
import { CURRENCIES } from "@/lib/pricing";
import { ADDRESS_LINE, chatLink, COMPANY, EMAIL, PHONE } from "@/lib/store";

// Links here and in the cabinet don’t load ahead: each one costs server time, and the free Cloudflare plan runs out of it
const LINKS = [
  ["Delivery", "/shipping"],
  ["Visit us", "/visit"],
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
          Free delivery in Malaysia when you spend RM&nbsp;100. Under that, it goes by the size of your parcel.
        </p>
        <nav aria-label="Footer" className="site-nav" style={{ maxWidth: 560, columnGap: 26 }}>
          {LINKS.map(([name, href]) => <Link prefetch={false} key={href} href={href} style={{ padding: "10px 0" }}>{name}</Link>)}
        </nav>
      </div>
      <div className="row" style={{ marginTop: 26, alignItems: "center" }}>
        <address style={{ fontSize: 15, fontStyle: "normal", overflowWrap: "anywhere" }}>
          © {new Date().getFullYear()} Vault 6 Studios, run by {COMPANY.name}, company number {COMPANY.number}.<br />
          <Link prefetch={false} href="/visit" className="text-link">{ADDRESS_LINE}</Link><br />
          <a href={chatLink("Hi Vault 6, ")} target="_blank" rel="noopener noreferrer" className="text-link" style={{ marginRight: 22 }}>WhatsApp {PHONE.shown}</a>
          <a href={`mailto:${EMAIL}`} className="text-link">{EMAIL}</a>
        </address>
        <div role="group" aria-label="Show prices in" style={{ display: "flex", gap: 8 }}>
          {CURRENCIES.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c}</button>
          ))}
        </div>
      </div>
    </footer>
  );
}
