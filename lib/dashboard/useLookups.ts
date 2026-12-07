"use client";

import { useMemo } from "react";
import { useCollection, type Row } from "./data";

/** Realtime maps of id → record for each referenced collection (max 4). */
export function useLookups(collections: string[]) {
  const names = [...collections, null, null, null, null].slice(0, 4) as (string | null)[];
  const a = useCollection(names[0]);
  const b = useCollection(names[1]);
  const c = useCollection(names[2]);
  const d = useCollection(names[3]);
  return useMemo(() => {
    const out: Record<string, Map<string, Row>> = {};
    [a, b, c, d].forEach((res, i) => {
      const n = names[i];
      if (n) out[n] = new Map(res.rows.map((r) => [r.id, r]));
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.rows, b.rows, c.rows, d.rows, names.join("|")]);
}
