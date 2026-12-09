import { DEFAULT_CURRENCY } from "./money";

export const SUPPORTED_CURRENCIES = ["EUR", "USD", "GBP", "NGN", "CAD", "AUD"] as const;
export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

/**
 * Base rates are units of local currency per 1 EUR. They are only a safety
 * fallback: the live service refreshes from a public FX endpoint and caches.
 */
const FALLBACK_RATES: Record<CurrencyCode, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  NGN: 1650,
  CAD: 1.46,
  AUD: 1.62,
};

const COUNTRY_CURRENCY: Record<string, CurrencyCode> = {
  NG: "NGN",
  GB: "GBP",
  IE: "EUR",
  FR: "EUR",
  DE: "EUR",
  IT: "EUR",
  ES: "EUR",
  NL: "EUR",
  PT: "EUR",
  BE: "EUR",
  AT: "EUR",
  GR: "EUR",
  US: "USD",
  CA: "CAD",
  AU: "AUD",
};

const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let cache: { rates: Record<CurrencyCode, number>; fetchedAt: number } | null = null;

export function currencyForCountry(country: string | null | undefined): CurrencyCode {
  const code = String(country || "").trim().toUpperCase();
  if (COUNTRY_CURRENCY[code]) return COUNTRY_CURRENCY[code];
  if (EU_COUNTRIES.has(code)) return "EUR";
  return "USD";
}

export function countryFromHeaders(headers: Headers): string | null {
  return (
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    null
  );
}

export async function getRates(): Promise<Record<CurrencyCode, number>> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) return cache.rates;
  try {
    const response = await fetch("https://api.frankfurter.app/latest?from=EUR", {
      signal: AbortSignal.timeout(5000),
    } as RequestInit);
    if (response.ok) {
      const json = (await response.json()) as { rates?: Record<string, number> };
      cache = {
        rates: {
          EUR: 1,
          USD: json.rates?.USD ?? FALLBACK_RATES.USD,
          GBP: json.rates?.GBP ?? FALLBACK_RATES.GBP,
          NGN: FALLBACK_RATES.NGN, // frankfurter does not publish NGN
          CAD: json.rates?.CAD ?? FALLBACK_RATES.CAD,
          AUD: json.rates?.AUD ?? FALLBACK_RATES.AUD,
        },
        fetchedAt: Date.now(),
      };
      return cache.rates;
    }
  } catch {
    /* fall through to cached/fallback rates */
  }
  return cache?.rates ?? FALLBACK_RATES;
}

export async function convertFromEur(
  amountEur: number,
  currency: CurrencyCode | string,
): Promise<number> {
  const code = (SUPPORTED_CURRENCIES as readonly string[]).includes(String(currency))
    ? (currency as CurrencyCode)
    : (DEFAULT_CURRENCY as CurrencyCode);
  const rates = await getRates();
  return Math.round(amountEur * (rates[code] ?? 1) * 100) / 100;
}
