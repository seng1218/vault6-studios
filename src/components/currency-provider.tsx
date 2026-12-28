"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { cents, CURRENCIES, parsePrice, showCents, USUAL_RATES, type Currency, type Rates } from "@/lib/pricing";

const STORAGE_KEY = "v6_currency";

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (price: string) => string;
  rates: Rates;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: "MYR",
  setCurrency: () => {},
  formatPrice: (price) => price || "—",
  rates: USUAL_RATES,
});

export function CurrencyProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("MYR");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (CURRENCIES.includes(saved as Currency)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- what was saved can only be read in the browser
      setCurrencyState(saved as Currency);
      return;
    }
    // Search engines visit from the USA. They keep the ringgit prices that the page itself gives them.
    if (/bot|crawl|spider/i.test(navigator.userAgent)) return;
    fetch("/api/region")
      .then((res) => res.json())
      .then((data) => {
        // Cloudflare says XX or T1 when it cannot tell
        if (!["MY", "XX", "T1"].includes(data.country)) setCurrencyState(data.country === "SG" ? "SGD" : "USD");
      })
      .catch(() => {});
  }, []);

  const setCurrency = (next: Currency) => {
    setCurrencyState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  const formatPrice = (price: string) => {
    if (!price) return "—";
    const amount = parsePrice(price);
    if (isNaN(amount)) return price.trim() || "—";
    return showCents(cents(amount, currency, rates), currency);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, rates }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
