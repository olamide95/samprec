import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const photos = [
  { src: "/academy/training-01.jpg", alt: "Participants at work in a Samprec Academy classroom" },
  { src: "/academy/training-02.jpg", alt: "Participants receiving their certificates" },
  { src: "/academy/training-03.jpg", alt: "Group work during a procurement course" },
  { src: "/academy/training-04.jpg", alt: "Officers in a corporate training session" },
  { src: "/academy/training-05.jpg", alt: "A facilitator presenting at a ministry workshop" },
  { src: "/academy/training-06.jpg", alt: "Graduating participants with their certificates" },
  { src: "/academy/training-07.jpg", alt: "A Samprec Academy cohort" },
  { src: "/academy/training-08.jpg", alt: "A corporate cohort with Samprec Academy" },
];

/** Real photographs from past Samprec Academy trainings. */
export function TrainingGallery() {
  return (
    <section className="bg-chalk py-24 md:py-28" aria-label="Past trainings in photos">
      <div className="container-grid">
        <SectionHeading eyebrow="Past trainings in photos" title="Organisations we have already trained." />
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.map((p, i) => (
            <Reveal key={p.src} delay={(i % 4) * 0.05}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full rounded-[2px] object-cover" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
