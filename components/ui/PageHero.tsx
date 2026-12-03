import type { ReactNode } from "react";
import { Figure } from "./Figure";
import { Label, Measure } from "./kit";
import type { ImageKey } from "@/data/imagery";
import { cn } from "@/lib/utils";

interface Props {
  /** Accepted for compatibility; no longer printed. */
  index?: string;
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  aside?: ReactNode;
  /** When given, the hero becomes a photographic band. */
  image?: ImageKey;
  /** Force the dark treatment even without an image. */
  dark?: boolean;
}

export function PageHero({ eyebrow, title, intro, aside, image, dark }: Props) {
  const onDark = Boolean(image) || dark;

  const content = (
    <div className="container-grid relative grid gap-x-12 gap-y-10 py-20 md:grid-cols-12 md:py-28">
      <div className="md:col-span-7">
        <Label tone={onDark ? "brass" : "brass"}>{eyebrow}</Label>
        <h1
          className={cn(
            "t-display mt-6 text-[clamp(40px,7vw,86px)]",
            onDark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h1>
      </div>
      <div className="md:col-span-5 md:self-end">
        <p className={cn("t-lede max-w-[48ch]", onDark ? "text-white/70" : "text-graphite")}>
          {intro}
        </p>
        {aside && <div className="mt-8">{aside}</div>}
      </div>
    </div>
  );

  if (image) {
    return (
      <section className="relative isolate bg-ink">
        <Figure
          slot={image}
          tone="deep"
          muted
          priority
          className="absolute inset-0 size-full"
          imgClassName="scale-[1.02]"
          sizes="100vw"
        />
        <div className="relative">{content}</div>
        <div className="container-grid relative">
          <Measure dark />
        </div>
      </section>
    );
  }

  return (
    <section className={cn("relative", dark ? "bg-ink" : "bg-limestone")}>
      {content}
      <div className="container-grid">
        <Measure dark={dark} />
      </div>
    </section>
  );
}
