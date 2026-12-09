"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type CurrencyContextValue = {
  currency: string;
  country: string | null;
  rates: Record<string, number>;
  setCurrency: (currency: string) => void;
  convert: (amount: number, fromCurrency?: string) => number;
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "EUR",
  country: null,
  rates: { EUR: 1, USD: 1.08, GBP: 0.85, NGN: 1650, CAD: 1.46, AUD: 1.62 },
  setCurrency: () => {},
  convert: (amount) => amount,
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState("EUR");
  const [country, setCountry] = useState<string | null>(null);
  const [rates, setRates] = useState<Record<string, number>>({ EUR: 1 });

  useEffect(() => {
    const saved = window.localStorage.getItem("midas_currency");
    fetch(`/api/locale${saved ? `?currency=${encodeURIComponent(saved)}` : ""}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setCountry(data.country ?? null);
        setRates(data.rates ?? { EUR: 1 });
        setCurrencyState(data.currency ?? "EUR");
      })
      .catch(() => {});
  }, []);

  const setCurrency = (next: string) => {
    setCurrencyState(next);
    window.localStorage.setItem("midas_currency", next);
  };

  const convert = (amount: number, fromCurrency = "EUR") => {
    const fromRate = rates[fromCurrency] ?? 1;
    const toRate = rates[currency] ?? 1;
    return Math.round((amount / fromRate) * toRate * 100) / 100;
  };

  const value = useMemo(
    () => ({ currency, country, rates, setCurrency, convert }),
    [currency, country, rates],
  );
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
