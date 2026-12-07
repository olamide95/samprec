import { Fragment } from "react";

/** Splits "plain *emphasis* plain" into segments. */
export function richSegments(text: string): { text: string; em: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((t) => (t.startsWith("*") && t.endsWith("*") ? { text: t.slice(1, -1), em: true } : { text: t, em: false }));
}

/** Renders CMS headline text where *asterisks* mark the italic phrase. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {richSegments(text).map((s, i) => (s.em ? <em key={i}>{s.text}</em> : <Fragment key={i}>{s.text}</Fragment>))}
    </>
  );
}

export const plain = (text: string) => text.replace(/\*/g, "");
