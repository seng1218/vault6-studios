"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Currency = "MYR" | "SGD";

// Display-only conversion; keep in step with the checkout page
const MYR_TO_SGD = 0.304;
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
    const amount = parseFloat(price.replace(/[^0-9.]/g, ""));
    if (isNaN(amount)) return price.trim() || "—";
    return currency === "SGD" ? `SGD ${(amount * MYR_TO_SGD).toFixed(2)}` : `MYR ${amount.toFixed(2)}`;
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
