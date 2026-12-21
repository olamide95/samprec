"use client";

import { useEffect, useState } from "react";
import { COUNTRY_KEY } from "@/lib/pricing";

/** The visitor's country for Academy prices: their last choice, else a guess from their connection. */
export function useCountry(): [string, (c: string) => void] {
  const [country, setCountry] = useState("Nigeria");
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(COUNTRY_KEY);
    } catch {
      saved = null;
    }
    if (saved) {
      setCountry(saved);
      return;
    }
    fetch("/api/geo")
      .then((r) => r.json())
      .then((d: { country?: string }) => d.country && setCountry(d.country))
      .catch(() => undefined);
  }, []);
  const choose = (c: string) => {
    setCountry(c);
    try {
      window.localStorage.setItem(COUNTRY_KEY, c);
    } catch {
      /* private mode */
    }
  };
  return [country, choose];
}
