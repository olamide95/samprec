"use client";

import { useState } from "react";
import { formatDate } from "@/data/samprecData";
import type { ArticleComment } from "@/lib/cms/types";

/** Approved reader comments plus a form. New comments wait for approval in Website › Comments. */
export function Comments({ slug, items }: { slug: string; items: ArticleComment[] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || body.trim().length < 2) return;
    setState("sending");
    try {
      const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase/client")]);
      await addDoc(collection(db(), "comments"), {
        articleSlug: slug,
        name: name.trim().slice(0, 80),
        email: email.trim().slice(0, 200),
        body: body.trim().slice(0, 3000),
        date: new Date().toISOString().slice(0, 10),
        status: "New",
        published: false,
        createdAt: serverTimestamp(),
      });
      setState("sent");
      setBody("");
    } catch {
      setState("error");
    }
  };

  const field = "w-full rounded-[2px] bg-white px-4 py-3 text-[15px] ring-1 ring-rule focus:outline-none focus:ring-brass";

  return (
    <section className="mx-auto mt-16 max-w-[680px]" aria-labelledby="comments-title">
      <h2 id="comments-title" className="t-title text-[28px] text-ink">
        {items.length ? `${items.length} comment${items.length === 1 ? "" : "s"}` : "Comments"}
      </h2>
      {items.length > 0 && (
        <ol className="mt-6 divide-y divide-rule border-y border-rule">
          {items.map((c) => (
            <li key={c.id ?? `${c.name}-${c.date}`} className="flex gap-4 py-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-limestone text-[13px] font-[650] text-brass" aria-hidden>
                {c.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <div>
                <p className="text-[14px] font-[650] text-ink">
                  {c.name} <span className="ml-2 font-normal text-graphite-light">{formatDate(c.date)}</span>
                </p>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-graphite">{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-[2px] bg-limestone p-6">
        <p className="text-[15px] font-[650] text-ink">Leave a comment</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className={field} />
          <input type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (not published)" aria-label="Email" className={field} />
        </div>
        <textarea required rows={4} maxLength={3000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Your comment" aria-label="Your comment" className={field} />
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={state === "sending"} className="rounded-[2px] bg-ink px-6 py-3 text-[14px] font-[600] text-white hover:bg-brass disabled:opacity-60">
            {state === "sending" ? "Sending…" : "Post comment"}
          </button>
          {state === "sent" && <p className="text-[14px] text-ok">Thank you — your comment will appear once it is approved.</p>}
          {state === "error" && <p className="text-[14px] text-risk">Sorry, that didn’t go through. Please try again.</p>}
        </div>
      </form>
    </section>
  );
}
