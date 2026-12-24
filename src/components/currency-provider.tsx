"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MYR_TO_SGD, parsePrice } from "@/lib/pricing";

type Currency = "MYR" | "SGD";

const STORAGE_KEY = "v6_currency";

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (price: string) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: "MYR",
  setCurrency: () => {},
  formatPrice: (price) => price || "—",
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("MYR");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "MYR" || saved === "SGD") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- what was saved can only be read in the browser
      setCurrencyState(saved);
      return;
    }
    fetch("/api/region")
      .then((res) => res.json())
      .then((data) => {
        if (data.country === "SG") setCurrencyState("SGD");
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
    return currency === "SGD" ? `SGD ${(amount * MYR_TO_SGD).toFixed(2)}` : `RM ${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
