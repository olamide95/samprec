/* ============================================================================
 * Academy prices by country.
 * ----------------------------------------------------------------------------
 * A course has its Nigerian fee (feeNaira) and, optionally, a list of prices
 * for other countries set in the dashboard. Visitors choose their country (the
 * first visit guesses it from their connection) and see that price. Paystack
 * can charge NGN, USD, GHS, ZAR and KES — if enabled on the Paystack account;
 * any other currency is enrolled by invoice.
 * ========================================================================== */

export const COUNTRIES = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "South Africa",
  "Mozambique",
  "Rwanda",
  "Uganda",
  "Tanzania",
  "Zambia",
  "Cameroon",
  "Côte d'Ivoire",
  "Senegal",
  "Egypt",
  "United Kingdom",
  "Ireland",
  "United States",
  "Canada",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Germany",
  "Australia",
  "Rest of Africa",
  "Rest of the world",
] as const;

export const CURRENCIES = ["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR", "MZN", "RWF", "UGX", "TZS", "ZMW", "XAF", "XOF", "EGP", "CAD", "AED", "SAR", "QAR", "AUD"] as const;

/** Currencies Paystack can charge (each must be enabled on the Paystack account). */
export const PAYSTACK_CURRENCIES = ["NGN", "USD", "GHS", "ZAR", "KES"];

const AFRICA = new Set(["NG", "GH", "KE", "ZA", "MZ", "RW", "UG", "TZ", "ZM", "CM", "CI", "SN", "EG", "ET", "AO", "BJ", "BW", "BF", "BI", "CV", "CF", "TD", "KM", "CD", "CG", "DJ", "GQ", "ER", "SZ", "GA", "GM", "GN", "GW", "LS", "LR", "LY", "MG", "MW", "ML", "MR", "MU", "MA", "NA", "NE", "ST", "SC", "SL", "SO", "SS", "SD", "TG", "TN", "ZW", "DZ"]);

const BY_CODE: Record<string, string> = {
  NG: "Nigeria", GH: "Ghana", KE: "Kenya", ZA: "South Africa", MZ: "Mozambique", RW: "Rwanda", UG: "Uganda", TZ: "Tanzania", ZM: "Zambia",
  CM: "Cameroon", CI: "Côte d'Ivoire", SN: "Senegal", EG: "Egypt", GB: "United Kingdom", IE: "Ireland", US: "United States", CA: "Canada",
  AE: "United Arab Emirates", SA: "Saudi Arabia", QA: "Qatar", DE: "Germany", AU: "Australia",
};

/** Country name for a two-letter code (from the visitor's connection). */
export function countryFromCode(code?: string | null): string {
  const c = (code ?? "").toUpperCase();
  if (BY_CODE[c]) return BY_CODE[c];
  if (AFRICA.has(c)) return "Rest of Africa";
  return c ? "Rest of the world" : "Nigeria";
}

export interface Price {
  amount: number;
  currency: string;
  country: string;
}

interface Priced {
  feeNaira?: number;
  prices?: { country: string; currency: string; amount: number }[];
}

/**
 * The price a visitor from `country` pays for one seat. Falls back to the
 * regional price ("Rest of Africa" / "Rest of the world"), then to the naira fee.
 */
export function priceFor(course: Priced, country: string): Price | null {
  const list = (course.prices ?? []).filter((p) => p && p.country && p.currency && Number(p.amount) > 0);
  const exact = list.find((p) => p.country === country);
  if (exact) return { amount: Number(exact.amount), currency: exact.currency, country };
  if (country !== "Nigeria") {
    const region = BY_CODE_REGION(country);
    const regional = list.find((p) => p.country === region) ?? list.find((p) => p.country === "Rest of the world");
    if (regional) return { amount: Number(regional.amount), currency: regional.currency, country };
  }
  return course.feeNaira ? { amount: course.feeNaira, currency: "NGN", country } : null;
}

const AFRICAN_NAMES = new Set(["Nigeria", "Ghana", "Kenya", "South Africa", "Mozambique", "Rwanda", "Uganda", "Tanzania", "Zambia", "Cameroon", "Côte d'Ivoire", "Senegal", "Egypt", "Rest of Africa"]);
function BY_CODE_REGION(country: string) {
  return AFRICAN_NAMES.has(country) ? "Rest of Africa" : "Rest of the world";
}

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: currency === "NGN" ? 0 : 2, minimumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-GB")}`;
  }
}

/** Paystack wants the amount in the currency's subunit (kobo, cents, pesewas…). */
export const toSubunit = (amount: number) => Math.round(amount * 100);

export const COUNTRY_KEY = "samprec.country";
