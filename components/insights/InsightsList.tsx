"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDate } from "@/data/samprecData";
import type { Article } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export function InsightsList({ articles }: { articles: Article[] }) {
  const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return [...articles]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((a) => (cat === "All" || a.category === cat) && (!t || `${a.title} ${a.excerpt} ${a.body}`.toLowerCase().includes(t)));
  }, [articles, cat, q]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-rule py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={cn("rounded-full px-4 py-2 text-sm font-medium", cat === c ? "bg-ink text-white" : "bg-white text-graphite ring-1 ring-rule hover:ring-ink/40")}>
              {c}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-graphite-light" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search insights…" aria-label="Search insights" className="w-full rounded-[2px] bg-white py-2 pl-10 pr-4 text-sm ring-1 ring-rule focus:outline-none focus:ring-brass md:w-72" />
        </div>
      </div>

      <ol className="mt-4">
        {list.map((a, i) => (
          <li key={a.slug} className="border-b border-rule">
            <Link href={`/insights/${a.slug}`} className="group grid gap-4 py-10 md:grid-cols-12 md:items-baseline">
              <span className="t-figure text-sm text-graphite-light md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <div className="md:col-span-7">
                {a.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.cover} alt="" loading="lazy" className="mb-5 aspect-[16/9] w-full max-w-md rounded-[2px] object-cover md:hidden" />
                )}
                <h2 className="t-title text-[26px] leading-snug transition-colors group-hover:text-brass md:text-[34px]">{a.title}</h2>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-graphite-light">{a.excerpt}</p>
              </div>
              <div className="flex gap-6 md:col-span-4 md:flex-col md:items-end md:gap-2">
                {a.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.cover} alt="" loading="lazy" className="mb-3 hidden aspect-[16/10] w-56 rounded-[2px] object-cover md:block" />
                )}
                <span className="t-label text-brass">{a.category}</span>
                <span className="font-mono text-xs text-graphite-light">{formatDate(a.date)} · {a.readMinutes} min read</span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      {list.length === 0 && <p className="py-16 text-center text-graphite-light">No insights match your search.</p>}
    </div>
  );
}
