import { Fragment, type ReactNode } from "react";

/* ============================================================================
 * A small, safe Markdown renderer for CMS text. It builds React elements
 * (never raw HTML), so nothing typed in the dashboard can inject script.
 * Supports: ## / ### headings, paragraphs, - and 1. lists, > quotes,
 * ![alt](src) images, **bold**, *italic*, `code`, [links](url) and ---.
 * ========================================================================== */

const safeUrl = (u: string) => (/^(https?:|mailto:|tel:|\/|#)/i.test(u.trim()) ? u.trim() : "#");

function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={`${key}-t${i++}`}>{text.slice(last, m.index)}</Fragment>);
    const t = m[0];
    if (t.startsWith("**")) out.push(<strong key={`${key}-b${i++}`}>{inline(t.slice(2, -2), i)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={`${key}-c${i++}`}>{t.slice(1, -1)}</code>);
    else if (t.startsWith("[")) {
      const [, label, href] = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
      const url = safeUrl(href ?? "#");
      const ext = /^https?:/i.test(url);
      out.push(
        <a key={`${key}-a${i++}`} href={url} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {label}
        </a>,
      );
    } else out.push(<em key={`${key}-i${i++}`}>{inline(t.slice(1, -1), i)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(<Fragment key={`${key}-e`}>{text.slice(last)}</Fragment>);
  return out;
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = (source ?? "").replace(/\r\n/g, "\n").split(/\n{2,}/);
  const nodes: ReactNode[] = [];
  blocks.forEach((raw, bi) => {
    const block = raw.trim();
    if (!block) return;
    const lines = block.split("\n");
    if (/^###\s/.test(block)) nodes.push(<h3 key={bi}>{inline(block.replace(/^###\s+/, ""))}</h3>);
    else if (/^##\s/.test(block)) nodes.push(<h2 key={bi}>{inline(block.replace(/^##\s+/, ""))}</h2>);
    else if (/^#\s/.test(block)) nodes.push(<h2 key={bi}>{inline(block.replace(/^#\s+/, ""))}</h2>);
    else if (/^---+$/.test(block)) nodes.push(<hr key={bi} />);
    else if (lines.every((l) => /^\s*[-*]\s+/.test(l)))
      nodes.push(
        <ul key={bi}>
          {lines.map((l, i) => (
            <li key={i}>{inline(l.replace(/^\s*[-*]\s+/, ""))}</li>
          ))}
        </ul>,
      );
    else if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l)))
      nodes.push(
        <ol key={bi}>
          {lines.map((l, i) => (
            <li key={i}>{inline(l.replace(/^\s*\d+[.)]\s+/, ""))}</li>
          ))}
        </ol>,
      );
    else if (lines.every((l) => l.startsWith(">")))
      nodes.push(<blockquote key={bi}>{inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</blockquote>);
    else if (/^!\[[^\]]*\]\([^)]+\)$/.test(block)) {
      const [, alt, src] = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/) ?? [];
      nodes.push(
        <figure key={bi}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={safeUrl(src ?? "")} alt={alt ?? ""} loading="lazy" />
          {alt && <figcaption>{alt}</figcaption>}
        </figure>,
      );
    } else nodes.push(<p key={bi}>{inline(lines.join(" "))}</p>);
  });
  return <div className={className}>{nodes}</div>;
}
