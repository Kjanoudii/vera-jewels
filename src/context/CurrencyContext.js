"use client";

import { createContext, useContext, useState, useEffect } from "react";

export const CURRENCIES = [
  { code: "KWD", symbol: "KD",  decimals: 3, locale: "en-KW" },
  { code: "USD", symbol: "$",   decimals: 2, locale: "en-US" },
  { code: "EUR", symbol: "€",   decimals: 2, locale: "de-DE" },
  { code: "GBP", symbol: "£",   decimals: 2, locale: "en-GB" },
  { code: "SAR", symbol: "SR",  decimals: 2, locale: "en-SA" },
  { code: "AED", symbol: "AED", decimals: 2, locale: "en-AE" },
  { code: "QAR", symbol: "QR",  decimals: 2, locale: "en-QA" },
  { code: "BHD", symbol: "BD",  decimals: 3, locale: "en-BH" },
];

const CACHE_KEY = "vj_fx_rates";
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

function loadCached() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { rates, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) return null;
    return rates;
  } catch {
    return null;
  }
}

function saveCache(rates) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ rates, ts: Date.now() }));
  } catch {}
}

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState("KWD");
  const [rates, setRates] = useState({});

  useEffect(() => {
    const cached = loadCached();
    if (cached) { setRates(cached); return; }
    fetch("https://open.er-api.com/v6/latest/KWD")
      .then((r) => r.json())
      .then((data) => {
        if (data.rates) { setRates(data.rates); saveCache(data.rates); }
      })
      .catch(() => {});
  }, []);

  function fmt(kwdAmount) {
    const n = Number(kwdAmount);
    if (!isFinite(n)) return "-";
    const cur = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
    const rate = currency === "KWD" ? 1 : (rates[currency] ?? null);
    const markup = currency === "KWD" ? 1 : 1.025;
    const value = rate ? n * rate * markup : n;
    const display = rate ? cur : CURRENCIES[0];
    const formatted = value.toLocaleString(display.locale, {
      minimumFractionDigits: display.decimals,
      maximumFractionDigits: display.decimals,
    });
    if (display.code === "USD") return `$${formatted}`;
    if (display.code === "EUR") return `€${formatted}`;
    if (display.code === "GBP") return `£${formatted}`;
    return `${formatted} ${display.symbol}`;
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencies: CURRENCIES, rates, fmt }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be inside CurrencyProvider");
  return ctx;
}
