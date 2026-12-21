"use client";

import { Globe2 } from "lucide-react";
import { COUNTRIES, formatMoney, priceFor } from "@/lib/pricing";
import { useCountry } from "./useCountry";

/** The fee block on a course page — the price for the visitor's country, with a picker. */
export function CoursePrice({ feeNaira, prices }: { feeNaira?: number; prices?: { country: string; currency: string; amount: number }[] }) {
  const [country, setCountry] = useCountry();
  const price = priceFor({ feeNaira, prices }, country);
  const hasOthers = (prices ?? []).some((p) => p?.country);
  return (
    <div>
      <p className="t-label text-graphite-light">Fee{hasOthers ? ` · ${country}` : ""}</p>
      <p className="font-mono mt-1 text-3xl font-semibold">{price ? formatMoney(price.amount, price.currency) : "On request"}</p>
      {hasOthers && (
        <label className="mt-3 flex items-center gap-2 text-[13px] text-graphite">
          <Globe2 className="size-4 text-brass" aria-hidden />
          <span className="sr-only">Your country</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="min-w-0 flex-1 rounded-[3px] border border-rule bg-white px-2 py-1.5 text-[13px]">
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
