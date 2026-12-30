"use client";

import { Building2, DatabaseZap, GraduationCap, Newspaper, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { friendly } from "@/components/dashboard/RecordEditor";
import { Btn, Card, Empty, PageHeader, Spinner, inputCls, useFeedback } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { batchWrite, logActivity, revalidateSite, saveRecord, useCollection, useDocument } from "@/lib/dashboard/data";
import * as seed from "@/lib/cms/seed";
import type { OfficeContact, Stat } from "@/lib/cms/types";
import { offices as baseOffices } from "@/data/samprecData";

const SEEDABLE: { collection: string; label: string; rows: { id?: string }[] }[] = [
  { collection: "slides", label: "Home carousel slides", rows: seed.slides },
  { collection: "projects", label: "Projects", rows: seed.projects },
  { collection: "insights", label: "Insights articles", rows: seed.insights },
  { collection: "clients", label: "Clients", rows: seed.clients },
  { collection: "team", label: "Team profiles", rows: seed.team },
  { collection: "courses", label: "Academy courses", rows: seed.courses },
  { collection: "cohorts", label: "Academy cohorts", rows: seed.cohorts },
  { collection: "solutions", label: "Digitals solutions", rows: seed.solutions },
];

export default function SettingsPage() {
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const { data, loading } = useDocument("settings/site");
  const teamRows = useCollection("team").rows;
  const slideRows = useCollection("slides").rows;
  const counts = {
    slides: slideRows.length,
    projects: useCollection("projects").rows.length,
    insights: useCollection("insights").rows.length,
    clients: useCollection("clients").rows.length,
    team: teamRows.length,
    courses: useCollection("courses").rows.length,
    cohorts: useCollection("cohorts").rows.length,
    solutions: useCollection("solutions").rows.length,
  } as Record<string, number>;
  const [f, setF] = useState<Record<string, unknown>>({});
  const [stats, setStats] = useState<Stat[]>(seed.settings.stats);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [applyingFixes, setApplyingFixes] = useState(false);
  const [loadingAcademy, setLoadingAcademy] = useState(false);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [officeContacts, setOfficeContacts] = useState<OfficeContact[]>([]);

  useEffect(() => {
    if (loading) return;
    setF({ ...(data ?? {}) });
    setStats(((data?.stats as Stat[] | undefined) ?? seed.settings.stats).map((s) => ({ ...s })));
    const saved = (data?.offices as OfficeContact[] | undefined) ?? [];
    setOfficeContacts(baseOffices.map((o) => ({ id: o.id, phones: o.phones, email: o.email, ...(saved.find((x) => x.id === o.id) ?? {}) })));
  }, [data, loading]);

  if (!can(profile?.role, ["editor"])) return <Empty title="Editors only" text="Ask an administrator for the website editor role." />;
  if (loading) return <Spinner />;

  const save = async () => {
    setSaving(true);
    try {
      await saveRecord("settings", { ...f, stats: stats.filter((s) => s.value && s.label), offices: officeContacts }, "site");
      revalidateSite("settings");
      logActivity("updated", "site settings");
      toast("Site settings saved.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const importStarter = async () => {
    const todo = SEEDABLE.filter((s) => !counts[s.collection]);
    if (!todo.length) {
      await saveRecord("settings", { cmsLive: true }, "site");
      return toast("Everything is already in the dashboard.");
    }
    if (!(await confirm({ title: "Import starter content?", text: `This copies the website's current ${todo.map((t) => t.label.toLowerCase()).join(", ")} into the dashboard so you can edit them. Lists that already have records are left alone.`, confirmLabel: "Import" }))) return;
    setImporting(true);
    try {
      await batchWrite(todo.flatMap((t) => t.rows.map((r) => ({ collection: t.collection, id: String(r.id), data: r as Record<string, unknown> }))));
      await saveRecord("settings", { cmsLive: true, stats: data?.stats ?? seed.settings.stats }, "site");
      todo.forEach((t) => revalidateSite(t.collection));
      revalidateSite("settings");
      logActivity("imported", "starter content", todo.map((t) => t.label).join(", "));
      toast("Starter content imported. The website now reads from the dashboard.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setImporting(false);
    }
  };

  /**
   * The client's December 2026 corrections for content that lives in the database:
   * team order (incl. members added in the dashboard), Dr Abiodun's photo, and the
   * home slides (wording + original images). Safe to run more than once.
   */
  const applyCorrections = async () => {
    if (!(await confirm({
      title: "Apply the website corrections?",
      text: "Reorders the team (Ayodele Faleye, Dr Isaac Abiodun, Rahma, Michael, Obembe, Attai, Kola, Blessing), puts in Ayodele Faleye's full biography (Fellow, NIQS), updates the Maputo phone numbers, adds Rahma Altine Musa's profile and photo, adds Dr Abiodun's photo, changes the first home slide to \u201cEvery dollar measured\u201d and puts the original images back on the first, software and Academy slides.",
      confirmLabel: "Apply",
    }))) return;
    setApplyingFixes(true);
    try {
      const order: [RegExp, number][] = [[/faleye/i, 1], [/abiodun/i, 2], [/rahma/i, 3], [/michael/i, 4], [/obembe/i, 5], [/attai/i, 6], [/kola/i, 7], [/blessing/i, 8]];
      const ops: { collection: string; id: string; data: Record<string, unknown> }[] = [];
      let next = 9;
      const sorted = [...teamRows].sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99));
      for (const m of sorted) {
        const name = String(m.name ?? "");
        const hit = order.find(([re]) => re.test(name));
        const data: Record<string, unknown> = { order: hit ? hit[1] : next++ };
        if (/abiodun/i.test(name)) data.photo = "/team/isaac-abiodun.jpg";
        if (/faleye/i.test(name)) {
          const ayo = seed.team.find((x) => x.id === "ayodele-faleye");
          if (ayo) data.bio = ayo.bio;
        }
        if (/rahma/i.test(name)) {
          const r = seed.team.find((x) => x.id === "rahma-altine-musa");
          if (r) Object.assign(data, { name: r.name, title: r.title, bio: r.bio, credentials: r.credentials, photo: r.photo, published: true });
        }
        ops.push({ collection: "team", id: String(m.id), data });
      }
      if (!teamRows.some((m) => /rahma/i.test(String(m.name ?? "")))) {
        const r = seed.team.find((m) => m.id === "rahma-altine-musa");
        if (r) ops.push({ collection: "team", id: String(r.id), data: r as unknown as Record<string, unknown> });
      }
      if (!teamRows.some((m) => /abiodun/i.test(String(m.name ?? "")))) {
        const abiodun = seed.team.find((m) => m.id === "isaac-abiodun");
        if (abiodun) ops.push({ collection: "team", id: "isaac-abiodun", data: abiodun as unknown as Record<string, unknown> });
      }
      const slideKeys: Record<string, string> = { consultancy: "heroTower", digitals: "digitalsHero", academy: "academyHero" };
      for (const sl of slideRows) {
        const id = String(sl.id);
        const data: Record<string, unknown> = {};
        if (typeof sl.title === "string" && /naira/i.test(sl.title)) data.title = sl.title.replace(/every naira/i, "Every dollar").replace(/naira/gi, "dollar");
        if (slideKeys[id]) Object.assign(data, { imageKey: slideKeys[id], image: "", video: "" });
        if (Object.keys(data).length) ops.push({ collection: "slides", id, data });
      }
      // Maputo phone numbers (saved office contacts override the built-in ones).
      const maputo = baseOffices.find((o) => o.id === "southern-africa");
      if (maputo) {
        const saved = (data?.offices as OfficeContact[] | undefined) ?? [];
        const others = saved.filter((o) => o.id !== maputo.id);
        const mine = saved.find((o) => o.id === maputo.id);
        ops.push({ collection: "settings", id: "site", data: { offices: [...others, { ...(mine ?? { id: maputo.id, email: maputo.email }), phones: [...maputo.phones] }] } });
        setOfficeContacts((list) => list.map((o) => (o.id === maputo.id ? { ...o, phones: [...maputo.phones] } : o)));
      }
      await batchWrite(ops);
      revalidateSite("settings");
      revalidateSite("team");
      revalidateSite("slides");
      logActivity("applied", "website corrections", `${ops.length} updates`);
      toast("Corrections applied. The website updates within a minute.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setApplyingFixes(false);
    }
  };

  /** Puts the full project portfolio, client logos and team on the website. Photos and text you edited for the team are kept. */
  const loadPortfolio = async () => {
    if (!(await confirm({ title: "Load projects, clients and team?", text: `This publishes all ${seed.projects.length} projects (the 2026 portfolio plus The Address Hotel, Limi Hospital and the Ikoyi biogas facility from the old website), ${seed.clients.length} client logos and the ${seed.team.length} team members from the old website, and updates Ayodele Faleye's credentials. Anything you created yourself is not touched.`, confirmLabel: "Load" }))) return;
    setLoadingPortfolio(true);
    try {
      const teamWrites = seed.team.map((m) => {
        if (m.id === "ayodele-faleye") return { collection: "team", id: "ayodele-faleye", data: { credentials: m.credentials } as Record<string, unknown> };
        const { photo: _photo, ...rest } = m;
        void _photo;
        return { collection: "team", id: String(m.id), data: rest as unknown as Record<string, unknown> };
      });
      await batchWrite([
        ...seed.projects.map((r) => ({ collection: "projects", id: String(r.id), data: r as unknown as Record<string, unknown> })),
        ...seed.clients.map((r) => ({ collection: "clients", id: String(r.id), data: r as unknown as Record<string, unknown> })),
        ...teamWrites,
      ]);
      await saveRecord("settings", { cmsLive: true }, "site");
      revalidateSite("projects");
      revalidateSite("clients");
      revalidateSite("team");
      logActivity("loaded", "projects, clients and team", `${seed.projects.length} projects, ${seed.clients.length} clients, ${seed.team.length} team`);
      toast("Projects, client logos and team are live.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setLoadingPortfolio(false);
    }
  };

  /** Brings in the courses and testimonials from the old Samprec Academy website. Fees, dates and covers set here are kept. */
  const loadAcademy = async () => {
    const academyTestimonials = seed.testimonials.filter((t) => t.context === "academy");
    if (!(await confirm({ title: "Load the Academy courses and testimonials?", text: `This updates ${seed.courses.length} courses with the content from the old Academy website (AutoCAD and Navisworks become two courses) and publishes ${academyTestimonials.length} learner testimonials. Fees, prices, covers and courses you created yourself are not touched.`, confirmLabel: "Load Academy content" }))) return;
    setLoadingAcademy(true);
    try {
      const keep = new Set(["feeNaira", "prices", "cover", "image", "imageKey"]);
      await batchWrite([
        ...seed.courses.map((c) => ({ collection: "courses", id: String(c.id), data: Object.fromEntries(Object.entries(c).filter(([k]) => !keep.has(k))) as Record<string, unknown> })),
        { collection: "courses", id: "autocad-navisworks", data: { published: false } },
        ...academyTestimonials.map((t) => ({ collection: "testimonials", id: String(t.id), data: t as unknown as Record<string, unknown> })),
      ]);
      await saveRecord("settings", { cmsLive: true }, "site");
      revalidateSite("courses");
      revalidateSite("testimonials");
      logActivity("loaded", "Academy content", `${seed.courses.length} courses, ${academyTestimonials.length} testimonials`);
      toast("Academy courses and testimonials are live.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setLoadingAcademy(false);
    }
  };

  /** Brings in every article and approved comment from the old WordPress site, and retires the sample articles. */
  const loadInsights = async () => {
    if (!(await confirm({ title: "Load the Insights articles and comments?", text: `This publishes ${seed.insights.filter((a) => a.published).length} articles from the old website, with their cover images and ${seed.comments.length} approved reader comments, and hides the three sample articles. Articles you wrote here are not touched.`, confirmLabel: "Load Insights" }))) return;
    setLoadingInsights(true);
    try {
      await batchWrite([
        ...seed.insights.map((r) => ({ collection: "insights", id: String(r.id), data: r as unknown as Record<string, unknown> })),
        ...seed.comments.map((r) => ({ collection: "comments", id: String(r.id), data: r as unknown as Record<string, unknown> })),
        ...["naira-volatility-and-construction-budgets", "why-ppps-succeed-or-stall", "navigating-building-approvals-in-abuja"].map((id) => ({ collection: "insights", id, data: { published: false } })),
      ]);
      await saveRecord("settings", { cmsLive: true }, "site");
      revalidateSite("insights");
      revalidateSite("comments");
      logActivity("loaded", "Insights from the old website", `${seed.insights.length} articles, ${seed.comments.length} comments`);
      toast("Insights and comments are live.");
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setLoadingInsights(false);
    }
  };

  const setOffice = (id: string, patch: Partial<OfficeContact>) => setOfficeContacts((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));

  const text = (k: string, label: string, placeholder?: string) => (
    <label className="block">
      <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">{label}</span>
      <input className={inputCls} value={String(f[k] ?? "")} placeholder={placeholder} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </label>
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Settings" }, { label: "Site settings" }]}
        title="Site settings"
        description="Figures, contact details and announcements used across the website."
        actions={
          <Btn variant="primary" loading={saving} onClick={save}>
            Save settings
          </Btn>
        }
      />

      <Card className="mb-6" title="Website content source">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-limestone">
            <DatabaseZap className="size-5 text-brass" />
          </div>
          <div className="flex-1 text-[13.5px] text-graphite">
            {data?.cmsLive ? (
              <p>
                <b className="text-ok">Live.</b> The website shows what is published here. Changes appear within a minute.
              </p>
            ) : (
              <p>
                The website is still showing its built-in starter content. Import it to edit everything from here — projects,
                insights, courses, clients, the home carousel and more.
              </p>
            )}
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
              {SEEDABLE.map((s) => (
                <li key={s.collection}>
                  {s.label}: <b className="tabular-nums text-ink">{counts[s.collection]}</b>
                </li>
              ))}
            </ul>
          </div>
          <Btn variant={data?.cmsLive ? "secondary" : "copper"} loading={importing} onClick={importStarter}>
            {data?.cmsLive ? "Import anything missing" : "Import starter content"}
          </Btn>
        </div>
      </Card>

      <Card className="mb-6" title="Website corrections (December 2026)">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-limestone">
            <DatabaseZap className="size-5 text-brass" />
          </div>
          <p className="flex-1 text-[13.5px] text-graphite">
            Puts the team in the agreed order (including members added here), adds Dr Isaac Abiodun&apos;s photo, and updates the home slides: <b className="text-ink">&ldquo;Every dollar measured&rdquo;</b> and the original images. Run once after deploying.
          </p>
          <Btn variant="copper" loading={applyingFixes} onClick={applyCorrections}>
            Apply corrections
          </Btn>
        </div>
      </Card>

      <Card className="mb-6" title="Projects, clients & team">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-limestone">
            <Building2 className="size-5 text-brass" />
          </div>
          <p className="flex-1 text-[13.5px] text-graphite">
            Publishes all {seed.projects.length} projects with their photographs (the 2026 portfolio plus the three from the old website), the {seed.clients.length} client logos and the {seed.team.length} team members. Edit afterwards in <b className="text-ink">Website › Projects</b> and <b className="text-ink">Website › Team</b>.
          </p>
          <Btn variant="copper" loading={loadingPortfolio} onClick={loadPortfolio}>
            Load projects & team
          </Btn>
        </div>
      </Card>

      <Card className="mb-6" title="Insights & comments">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-limestone">
            <Newspaper className="size-5 text-brass" />
          </div>
          <p className="flex-1 text-[13.5px] text-graphite">
            Publishes the {seed.insights.filter((a) => a.published).length} articles from the old website with their cover images, and their {seed.comments.length} approved reader comments. New comments then arrive in <b className="text-ink">Website › Comments</b> for approval.
          </p>
          <Btn variant="copper" loading={loadingInsights} onClick={loadInsights}>
            Load Insights
          </Btn>
        </div>
      </Card>

      <Card className="mb-6" title="Academy courses & testimonials">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-limestone">
            <GraduationCap className="size-5 text-brass" />
          </div>
          <p className="flex-1 text-[13.5px] text-graphite">
            Copies the {seed.courses.length} courses and {seed.testimonials.filter((t) => t.context === "academy").length} learner testimonials from the old Academy website. Fees and covers you have set are kept. Edit afterwards in <b className="text-ink">Academy › Courses</b> and <b className="text-ink">Website › Testimonials</b>.
          </p>
          <Btn variant="copper" loading={loadingAcademy} onClick={loadAcademy}>
            Load Academy content
          </Btn>
        </div>
      </Card>

      <Card className="mb-6" title="Offices & contact people" action={<span className="text-[12px] text-graphite">Shown on the Contact page, one tab per country</span>}>
        <div className="grid gap-5 lg:grid-cols-3">
          {officeContacts.map((o) => {
            const base = baseOffices.find((b) => b.id === o.id)!;
            return (
              <div key={o.id} className="rounded-lg border border-rule p-4">
                <p className="text-[13.5px] font-[700] text-ink">{base.name}</p>
                <p className="mb-3 text-[12px] text-graphite">{base.city}, {base.country}</p>
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-[650] text-ink">Contact person</span>
                    <input className={inputCls} value={o.contactName ?? ""} placeholder="Full name" onChange={(e) => setOffice(o.id, { contactName: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-[650] text-ink">Title</span>
                    <input className={inputCls} value={o.contactTitle ?? ""} placeholder="e.g. Country Lead, MNIQS" onChange={(e) => setOffice(o.id, { contactTitle: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-[650] text-ink">Phones (comma-separated)</span>
                    <input className={inputCls} value={(o.phones ?? []).join(", ")} onChange={(e) => setOffice(o.id, { phones: e.target.value.split(",").map((x) => x.trim()) })} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-[650] text-ink">Email</span>
                    <input className={inputCls} value={o.email ?? ""} onChange={(e) => setOffice(o.id, { email: e.target.value })} />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] text-graphite">Leave the contact person empty to show the office without a name. Press <b>Save settings</b> to publish.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Home page figures" action={<span className="text-[12px] text-graphite">Shown under the introduction, counted up on scroll</span>}>
          <ul className="space-y-2">
            {stats.map((s, i) => (
              <li key={i} className="flex gap-2">
                <input className={`${inputCls} w-28`} value={s.value} placeholder="12" onChange={(e) => setStats(stats.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
                <input className={inputCls} value={s.label} placeholder="What the figure measures" onChange={(e) => setStats(stats.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
                <button type="button" aria-label="Remove" onClick={() => setStats(stats.filter((_, k) => k !== i))} className="rounded-lg p-2 text-graphite hover:text-risk">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          {stats.length < 4 && (
            <button type="button" onClick={() => setStats([...stats, { value: "", label: "" }])} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-[600] text-brass">
              <Plus className="size-4" /> Add figure
            </button>
          )}
          <p className="mt-3 text-[12px] text-graphite">Use real, defensible numbers — e.g. completed projects, years in practice, professionals trained.</p>
        </Card>

        <Card title="Contact & social">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("primaryPhone", "Main phone", "+234 806 557 7580")}
            {text("primaryEmail", "Main email", "info@samprecconsultants.com")}
            {text("whatsapp", "WhatsApp number", "2348065577580")}
            {text("linkedin", "LinkedIn — consultants", "https://www.linkedin.com/company/34670209/")}
            {text("instagram", "Instagram — consultants")}
            {text("facebook", "Facebook — consultants")}
            {text("x", "X (Twitter) — consultants")}
            {text("academyLinkedin", "LinkedIn — Academy", "https://www.linkedin.com/company/101213325/")}
            {text("academyInstagram", "Instagram — Academy", "https://www.instagram.com/samprecacademy")}
            {text("academyFacebook", "Facebook — Academy")}
            {text("academyX", "X (Twitter) — Academy", "https://x.com/SamprecA")}
            {text("academyThreads", "Threads — Academy", "https://www.threads.com/@samprecacademy")}
          </div>
        </Card>

        <Card title="Announcement bar" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-[1fr_280px]">
            {text("announcement", "Message", "Samprec Academy: PMP cohort opens 12 January — enrol now")}
            {text("announcementHref", "Link", "/academy/schedule")}
          </div>
          <p className="mt-2 text-[12px] text-graphite">Leave the message empty to hide the bar.</p>
        </Card>
      </div>
    </div>
  );
}
