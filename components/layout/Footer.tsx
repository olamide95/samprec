import Image from "next/image";
import Link from "next/link";
import { company, offices, services, telHref } from "@/data/samprecData";
import { Newsletter } from "@/components/forms/Newsletter";
import { Label, Measure } from "@/components/ui/kit";
import { affiliations } from "@/components/home/TrustStrip";
import type { SiteSettings } from "@/lib/cms/types";

const columns: { title: string; links: [string, string][] }[] = [
  {
    title: "Practice",
    links: [
      ["About the firm", "/about"],
      ["Project lifecycle", "/about#lifecycle"],
      ["Leadership", "/about#leadership"],
      ["Projects", "/projects"],
      ["Insights", "/insights"],
      ["Careers", "/careers"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "Digitals",
    links: [
      ["Overview", "/digitals"],
      ["Solutions", "/digitals/solutions"],
      ["Interactive demos", "/digitals/demos"],
      ["Readiness assessment", "/digitals/assessment"],
      ["Start a project", "/digitals/start"],
    ],
  },
  {
    title: "Academy",
    links: [
      ["Overview", "/academy"],
      ["All courses", "/academy/courses"],
      ["Schedule & intakes", "/academy/schedule"],
      ["Corporate training", "/academy/corporate"],
      ["Enrol", "/academy/enrol"],
    ],
  },
];

export function Footer({ settings }: { settings?: SiteSettings }) {
  const socials = [
    ["LinkedIn", settings?.linkedin],
    ["Instagram", settings?.instagram],
    ["X", settings?.x],
  ].filter(([, u]) => u) as [string, string][];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/65">
      <div className="container-grid">
        <div className="grid gap-x-12 gap-y-14 pb-14 pt-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Image
              src="/brand/samprec-logo-light.png"
              alt="Samprec Consultants Ltd"
              width={238}
              height={102}
              className="h-11 w-auto"
            />
            <p className="mt-7 max-w-[38ch] text-[15px] leading-[1.7]">{company.intro}</p>
            <p className="mt-5 text-[14px] text-brass-bright">
              100% indigenous ownership — registered with the Corporate Affairs Commission, Abuja.
            </p>

            <div className="mt-9 max-w-sm">
              <Label tone="light">Samprec Insights, monthly</Label>
              <div className="mt-3.5">
                <Newsletter dark />
              </div>
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} className="md:col-span-2" aria-label={col.title}>
              <Label tone="light">{col.title}</Label>
              <ul className="mt-5 space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={href + label}>
                    <Link href={href} className="text-[14.5px] transition-colors hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="md:col-span-2">
            <Label tone="light">Services</Label>
            <ul className="mt-5 space-y-2.5">
              {services.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services?tab=${s.id}`}
                    className="text-[14.5px] transition-colors hover:text-white"
                  >
                    {s.short}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Measure dark />

        <div className="grid gap-x-12 gap-y-9 py-12 md:grid-cols-12">
          {offices.map((o) => (
            <div key={o.id} className="md:col-span-6 lg:col-span-3">
              <p className="text-[15px] text-white" style={{ fontWeight: 580 }}>
                {o.name}
              </p>
              <p className="mt-2 max-w-[34ch] text-[14px] leading-snug">{o.address}</p>
              <p className="mt-2.5 flex flex-wrap gap-x-5">
                {o.phones.map((p) => (
                  <a key={p} href={telHref(p)} className="t-figure text-[13px] hover:text-white">
                    {p}
                  </a>
                ))}
              </p>
            </div>
          ))}
          <div className="md:col-span-6 lg:col-span-3">
            <p className="text-[15px] text-white" style={{ fontWeight: 580 }}>
              General enquiries
            </p>
            <a
              href={`mailto:${company.primaryEmail}`}
              className="mt-2 inline-block text-[14px] hover:text-white"
            >
              {company.primaryEmail}
            </a>
            <p className="mt-2 text-[14px]">{company.hours}</p>
          </div>
        </div>

        <Measure dark />

        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4 py-8" aria-label="Professional bodies">
          {affiliations.map((a) => (
            <li key={a.code} className="flex items-center gap-3" title={a.name}>
              <span className="flex size-10 items-center justify-center rounded-full bg-white p-1">
                <Image src={a.logo} alt={a.name} width={36} height={36} className="size-8 object-contain" />
              </span>
              <span className="text-[12.5px] text-white/60">{a.code}</span>
            </li>
          ))}
        </ul>

        <Measure dark />

        <div className="flex flex-col gap-3 py-7 text-[13px] md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {company.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/dashboard" className="transition-colors hover:text-white">
              Staff sign-in
            </Link>
            {socials.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                {label}
              </a>
            ))}
            <Link href="/sitemap.xml" className="transition-colors hover:text-white">
              Sitemap
            </Link>
            <span className="t-figure">Abuja, FCT, Nigeria</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
