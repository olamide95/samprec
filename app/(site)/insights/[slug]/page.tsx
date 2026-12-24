import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Figure } from "@/components/ui/Figure";
import { Markdown } from "@/components/ui/Markdown";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ReadingProgress } from "@/components/insights/ReadingProgress";
import { company, formatDate } from "@/data/samprecData";
import { imagery, type ImageKey } from "@/data/imagery";
import { pageMetadata } from "@/lib/seo";
import { getComments, getInsight, getInsights } from "@/lib/content";
import { Comments } from "@/components/insights/Comments";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getInsights()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = await getInsight(slug);
  if (!a) return { title: "Insight not found" };
  const base = pageMetadata({ title: a.title, description: a.excerpt, path: `/insights/${a.slug}` });
  return { ...base, openGraph: { ...base.openGraph, type: "article", publishedTime: a.date, authors: [a.author] } };
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const [article, all, comments] = await Promise.all([getInsight(slug), getInsights(), getComments(slug)]);
  if (!article) notFound();
  const others = all.filter((a) => a.slug !== article.slug).slice(0, 2);
  const key = (article.imageKey && article.imageKey in imagery ? article.imageKey : "boardroom") as ImageKey;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    author: { "@type": "Organization", name: article.author || company.name },
    publisher: { "@type": "Organization", name: company.name, logo: { "@type": "ImageObject", url: `${company.siteUrl}/brand/samprec-logo.png` } },
  };

  return (
    <article className="bg-chalk">
      <ReadingProgress />
      <header className="container-grid pb-12 pt-14 md:pt-20">
        <Link href="/insights" className="inline-flex items-center gap-2 text-[14px] text-graphite hover:text-ink">
          <ArrowLeft className="size-4" /> All insights
        </Link>
        <div className="mx-auto mt-12 max-w-[820px] text-center">
          <p className="t-label text-brass">{article.category}</p>
          <h1 className="t-display mt-6 text-[clamp(38px,5.4vw,76px)] text-ink">{article.title}</h1>
          <p className="t-lede mx-auto mt-7 max-w-[56ch] text-graphite">{article.excerpt}</p>
          <p className="mt-8 text-[13.5px] text-graphite-light">
            {article.author} · {formatDate(article.date)} · {article.readMinutes} min read
          </p>
        </div>
      </header>

      <div className="container-grid">
        <Figure slot={key} src={article.cover} ratio="aspect-[21/9]" priority sizes="100vw" className="rounded-[2px]" />
      </div>

      <div className="container-grid py-16 md:py-24">
        <Markdown source={article.body} className="prose-samprec mx-auto max-w-[680px]" />
        <div className="mx-auto mt-16 max-w-[680px] rounded-[2px] bg-ink p-9 text-white">
          <p className="t-label text-brass-bright">Talk to Samprec</p>
          <p className="t-title mt-3 text-[30px]">Facing this on a live project?</p>
          <div className="mt-7">
            <MagneticButton href="/contact#proposal" variant="brass">Book a consultation</MagneticButton>
          </div>
        </div>
        <Comments slug={article.slug} items={comments} />
      </div>

      {others.length > 0 && (
        <section className="border-t border-rule bg-limestone py-16">
          <div className="container-grid">
            <p className="t-label text-graphite-light">Further reading</p>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {others.map((o) => (
                <Link key={o.slug} href={`/insights/${o.slug}`} className="group border-t border-ink pt-6">
                  <p className="text-[13px] font-[600] text-brass">{o.category}</p>
                  <p className="t-title mt-3 text-[26px] text-ink group-hover:text-brass">{o.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
