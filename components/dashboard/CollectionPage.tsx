"use client";

import { ArrowRightLeft, Briefcase, Globe, LayoutPanelTop, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { logActivity, patchRecord, saveRecord, type Row } from "@/lib/dashboard/data";
import { slugify, today } from "@/lib/dashboard/format";
import { CollectionView } from "./CollectionView";
import { friendly } from "./RecordEditor";
import { Btn, useFeedback } from "./ui";

/** The generic list page, plus the conversions that turn one record into another. */
export function CollectionPage({ id }: { id: string }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();

  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const toEngagement = (r: Row, from: "enquiries" | "briefs") =>
    run(async () => {
      const newId = await saveRecord("engagements", {
        title: String(r.projectType || r.solutions || r.organisation || "New engagement"),
        client: String(r.organisation || r.name || ""),
        location: r.location ?? null,
        description: [r.message, r.description, r.notes].filter(Boolean).join("\n\n") || null,
        status: "Prospect",
        stage: "Feasibility",
        risk: "Low",
        progress: 0,
        startDate: today(),
        source: `${from}/${r.id}`,
        milestones: [],
      });
      await patchRecord(from, r.id, { status: from === "enquiries" ? "Qualifying" : "Discovery", engagementId: newId });
      logActivity("converted", from, String(r.name ?? r.organisation));
      toast("Engagement created.");
      router.push(`/dashboard/engagement?id=${newId}`);
    });

  const extra: Record<string, (r: Row) => React.ReactNode> = {
    engagements: (r) => (
      <>
        <Btn size="sm" variant="primary" href={`/dashboard/engagement?id=${r.id}`}>
          <LayoutPanelTop className="size-4" /> Open workspace
        </Btn>
        <Btn
          size="sm"
          onClick={() =>
            run(async () => {
              if (!(await confirm({ title: "Create a website project?", text: "A draft project page is created from this engagement for you to add photos and publish." }))) return;
              const pid = await saveRecord("projects", {
                title: r.title,
                slug: slugify(String(r.title ?? "")),
                client: r.client,
                location: r.location,
                city: String(r.location ?? "").includes("Lagos") ? "Lagos" : "Abuja",
                sector: r.sector ?? "Commercial",
                role: "Consultant to the client",
                disciplines: r.services ?? [],
                summary: r.description ? String(r.description).split("\n")[0] : "",
                narrative: r.description ? String(r.description).split(/\n{2,}/) : [],
                highlights: [],
                status: r.status === "Completed" ? "Completed" : "Ongoing",
                year: String(r.endDate ?? r.startDate ?? "").slice(0, 4) || null,
                published: false,
                order: 10,
              });
              toast("Draft project created.");
              router.push(`/dashboard/projects?open=${pid}`);
            })
          }
        >
          <Globe className="size-4" /> Publish as project
        </Btn>
      </>
    ),
    enquiries: (r) => (
      <Btn size="sm" onClick={() => toEngagement(r, "enquiries")}>
        <Briefcase className="size-4" /> Convert to engagement
      </Btn>
    ),
    briefs: (r) => (
      <Btn size="sm" onClick={() => toEngagement(r, "briefs")}>
        <ArrowRightLeft className="size-4" /> Convert to engagement
      </Btn>
    ),
    applications: (r) => (
      <Btn
        size="sm"
        onClick={() =>
          run(async () => {
            const temp = r.availability !== "Permanent";
            const sid = await saveRecord("staff", {
              name: r.name,
              title: r.role || r.discipline,
              email: r.email,
              phone: r.phone,
              discipline: r.discipline,
              type: temp ? "Temporary" : "Permanent",
              status: temp ? "Available" : "Active",
              office: "On site",
              capacity: 100,
              rateUnit: temp ? "Day" : "Month",
              notes: [r.experience && `Experience: ${r.experience}`, r.linkedin && `Profile: ${r.linkedin}`, r.message].filter(Boolean).join("\n"),
              source: `applications/${r.id}`,
            });
            await patchRecord("applications", r.id, { status: temp ? "Talent pool" : "Hired", staffId: sid });
            toast(temp ? "Added to people as available temporary staff." : "Added to people.");
            router.push(`/dashboard/staff?open=${sid}`);
          })
        }
      >
        <UserPlus className="size-4" /> Add to people
      </Btn>
    ),
  };

  return <CollectionView id={id} extraActions={extra[id]} />;
}
