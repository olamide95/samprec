/* ============================================================================
 * Samprec — staff dashboard data layer
 * ----------------------------------------------------------------------------
 * The shape the dashboard reads. Swap these arrays for Firestore collections of
 * the same shape (one collection per export) and every screen keeps working:
 *   commissions, valuations, enquiries, cohorts, deals, team, deadlines,
 *   cashflow.
 * Figures are in naira. Dates are ISO (yyyy-mm-dd).
 * ========================================================================== */

export type Stage =
  | "Feasibility"
  | "EIA"
  | "Approvals"
  | "BOQ"
  | "Construction"
  | "Handover";

export type CommissionStatus = "On track" | "Watch" | "At risk" | "Complete";
export type Practice = "Consultants" | "Digitals" | "Academy";

export interface Commission {
  id: string;
  title: string;
  client: string;
  sector: "Healthcare" | "Hospitality" | "Public Infrastructure" | "Commercial" | "Residential";
  city: "Abuja" | "Lagos" | "Port Harcourt";
  stage: Stage;
  contractSum: number;
  certified: number;
  variations: number;
  retentionPct: number;
  progressPct: number;
  startDate: string;
  nextValuation: string;
  lead: string;
  status: CommissionStatus;
  feeBasisPct: number;
}

export interface Valuation {
  id: string;
  commissionId: string;
  period: string;
  gross: number;
  retention: number;
  netDue: number;
  issued: string;
  due: string;
  status: "Draft" | "Issued" | "Certified" | "Paid" | "Overdue";
}

export interface Enquiry {
  id: string;
  name: string;
  organisation: string;
  practice: Practice;
  subject: string;
  received: string;
  owner: string;
  status: "New" | "Qualifying" | "Proposal sent" | "Won" | "Closed";
  value?: number;
}

export interface CohortRow {
  id: string;
  course: string;
  code: string;
  start: string;
  mode: "Classroom (Jabi)" | "Virtual" | "Blended";
  seats: number;
  enrolled: number;
  feeNaira: number;
  instructor: string;
  status: "Open" | "Few seats" | "Full" | "Running";
}

export interface Deal {
  id: string;
  client: string;
  solution: string;
  stage: "Discovery" | "Scoping" | "Proposal" | "Negotiation" | "Delivery";
  value: number;
  probability: number;
  owner: string;
  nextStep: string;
  nextDate: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  discipline: "Cost" | "Projects" | "Design" | "Digitals" | "Academy" | "Admin";
  utilisation: number;
  commissions: number;
  office: "Utako" | "Jabi";
}

export interface Deadline {
  id: string;
  date: string;
  title: string;
  kind: "Valuation" | "Tender" | "Approval" | "Cohort" | "Report" | "Payment";
  owner: string;
  commission?: string;
}

/* ---------------------------------------------------------- commissions -- */

export const commissions: Commission[] = [
  {
    id: "SC-2601",
    title: "12-Floor Limi Hospital Building",
    client: "Limi Hospital",
    sector: "Healthcare",
    city: "Abuja",
    stage: "Construction",
    contractSum: 8_450_000_000,
    certified: 5_112_000_000,
    variations: 318_400_000,
    retentionPct: 5,
    progressPct: 61,
    startDate: "2025-03-10",
    nextValuation: "2026-12-12",
    lead: "Ayodele Faleye",
    status: "On track",
    feeBasisPct: 3.2,
  },
  {
    id: "SC-2602",
    title: "The Address Hotel",
    client: "Private client",
    sector: "Hospitality",
    city: "Abuja",
    stage: "Construction",
    contractSum: 5_980_000_000,
    certified: 4_604_600_000,
    variations: 196_000_000,
    retentionPct: 5,
    progressPct: 77,
    startDate: "2024-11-04",
    nextValuation: "2026-12-08",
    lead: "Chinedu Okafor",
    status: "Watch",
    feeBasisPct: 2.9,
  },
  {
    id: "SC-2603",
    title: "Biogas System, Ikoyi Custodial Centre",
    client: "International Committee of the Red Cross",
    sector: "Public Infrastructure",
    city: "Lagos",
    stage: "Handover",
    contractSum: 742_000_000,
    certified: 704_900_000,
    variations: 21_300_000,
    retentionPct: 2.5,
    progressPct: 95,
    startDate: "2025-06-18",
    nextValuation: "2026-12-19",
    lead: "Fatima Bello",
    status: "On track",
    feeBasisPct: 4.1,
  },
  {
    id: "SC-2604",
    title: "Katampe Extension Mixed-Use Scheme",
    client: "Harmony Realty Ltd",
    sector: "Commercial",
    city: "Abuja",
    stage: "BOQ",
    contractSum: 3_120_000_000,
    certified: 0,
    variations: 0,
    retentionPct: 5,
    progressPct: 18,
    startDate: "2026-08-22",
    nextValuation: "2027-02-05",
    lead: "Chinedu Okafor",
    status: "On track",
    feeBasisPct: 3.5,
  },
  {
    id: "SC-2605",
    title: "FCT Primary Healthcare Upgrade — 6 Centres",
    client: "FCT Health Services",
    sector: "Healthcare",
    city: "Abuja",
    stage: "Approvals",
    contractSum: 1_860_000_000,
    certified: 0,
    variations: 0,
    retentionPct: 5,
    progressPct: 24,
    startDate: "2026-09-01",
    nextValuation: "2027-01-20",
    lead: "Fatima Bello",
    status: "Watch",
    feeBasisPct: 4.0,
  },
  {
    id: "SC-2606",
    title: "Guzape Residential Terraces (24 units)",
    client: "Brightwater Developments",
    sector: "Residential",
    city: "Abuja",
    stage: "Construction",
    contractSum: 2_410_000_000,
    certified: 986_000_000,
    variations: 74_500_000,
    retentionPct: 5,
    progressPct: 42,
    startDate: "2026-02-14",
    nextValuation: "2026-12-15",
    lead: "Ibrahim Yusuf",
    status: "At risk",
    feeBasisPct: 3.0,
  },
  {
    id: "SC-2607",
    title: "Lekki Logistics Park — Phase 1",
    client: "Meridian Infrastructure Partners",
    sector: "Commercial",
    city: "Lagos",
    stage: "Feasibility",
    contractSum: 6_300_000_000,
    certified: 0,
    variations: 0,
    retentionPct: 5,
    progressPct: 8,
    startDate: "2026-10-30",
    nextValuation: "2027-03-12",
    lead: "Ayodele Faleye",
    status: "On track",
    feeBasisPct: 2.4,
  },
  {
    id: "SC-2608",
    title: "Wuse Market Sanitation Works",
    client: "Abuja Municipal Area Council",
    sector: "Public Infrastructure",
    city: "Abuja",
    stage: "EIA",
    contractSum: 548_000_000,
    certified: 0,
    variations: 0,
    retentionPct: 2.5,
    progressPct: 14,
    startDate: "2026-11-11",
    nextValuation: "2027-02-27",
    lead: "Fatima Bello",
    status: "On track",
    feeBasisPct: 4.5,
  },
  {
    id: "SC-2609",
    title: "Transcorp Annexe Fit-Out",
    client: "Confidential",
    sector: "Commercial",
    city: "Abuja",
    stage: "Handover",
    contractSum: 913_000_000,
    certified: 901_200_000,
    variations: 38_900_000,
    retentionPct: 2.5,
    progressPct: 99,
    startDate: "2025-09-09",
    nextValuation: "2026-12-05",
    lead: "Ibrahim Yusuf",
    status: "Complete",
    feeBasisPct: 3.8,
  },
];

/* ----------------------------------------------------------- valuations -- */

export const valuations: Valuation[] = [
  { id: "VAL-0142", commissionId: "SC-2601", period: "Nov 2026", gross: 412_000_000, retention: 20_600_000, netDue: 391_400_000, issued: "2026-11-28", due: "2026-12-26", status: "Certified" },
  { id: "VAL-0141", commissionId: "SC-2602", period: "Nov 2026", gross: 286_500_000, retention: 14_325_000, netDue: 272_175_000, issued: "2026-11-24", due: "2026-12-22", status: "Issued" },
  { id: "VAL-0140", commissionId: "SC-2606", period: "Nov 2026", gross: 139_000_000, retention: 6_950_000, netDue: 132_050_000, issued: "2026-11-20", due: "2026-12-18", status: "Issued" },
  { id: "VAL-0139", commissionId: "SC-2603", period: "Nov 2026", gross: 61_800_000, retention: 1_545_000, netDue: 60_255_000, issued: "2026-11-18", due: "2026-12-16", status: "Certified" },
  { id: "VAL-0138", commissionId: "SC-2609", period: "Oct 2026", gross: 88_400_000, retention: 2_210_000, netDue: 86_190_000, issued: "2026-10-30", due: "2026-11-27", status: "Paid" },
  { id: "VAL-0137", commissionId: "SC-2601", period: "Oct 2026", gross: 455_000_000, retention: 22_750_000, netDue: 432_250_000, issued: "2026-10-28", due: "2026-11-25", status: "Paid" },
  { id: "VAL-0136", commissionId: "SC-2602", period: "Oct 2026", gross: 301_200_000, retention: 15_060_000, netDue: 286_140_000, issued: "2026-10-24", due: "2026-11-21", status: "Overdue" },
  { id: "VAL-0135", commissionId: "SC-2606", period: "Oct 2026", gross: 121_700_000, retention: 6_085_000, netDue: 115_615_000, issued: "2026-10-20", due: "2026-11-17", status: "Overdue" },
  { id: "VAL-0134", commissionId: "SC-2603", period: "Oct 2026", gross: 73_400_000, retention: 1_835_000, netDue: 71_565_000, issued: "2026-10-18", due: "2026-11-15", status: "Paid" },
  { id: "VAL-0143", commissionId: "SC-2601", period: "Dec 2026", gross: 398_000_000, retention: 19_900_000, netDue: 378_100_000, issued: "2026-12-02", due: "2026-12-30", status: "Draft" },
  { id: "VAL-0144", commissionId: "SC-2606", period: "Dec 2026", gross: 104_200_000, retention: 5_210_000, netDue: 98_990_000, issued: "2026-12-02", due: "2026-12-30", status: "Draft" },
  { id: "VAL-0133", commissionId: "SC-2609", period: "Sep 2026", gross: 96_100_000, retention: 2_402_500, netDue: 93_697_500, issued: "2026-09-29", due: "2026-10-27", status: "Paid" },
];

/* ------------------------------------------------------------ enquiries -- */

export const enquiries: Enquiry[] = [
  { id: "ENQ-311", name: "Hauwa Lawal", organisation: "Nile Capital Partners", practice: "Consultants", subject: "Cost plan for a 9-floor office at Central Area", received: "2026-12-02", owner: "Ayodele Faleye", status: "New", value: 42_000_000 },
  { id: "ENQ-310", name: "Emeka Nwosu", organisation: "Delta State Ministry of Works", practice: "Digitals", subject: "e-Procurement platform for the state tender board", received: "2026-12-01", owner: "Chinedu Okafor", status: "Qualifying", value: 118_000_000 },
  { id: "ENQ-309", name: "Grace Adeyemi", organisation: "Stallion Group", practice: "Academy", subject: "In-house Primavera P6 training for 18 engineers", received: "2026-11-30", owner: "Ngozi Eze", status: "Proposal sent", value: 9_600_000 },
  { id: "ENQ-308", name: "Yakubu Danjuma", organisation: "Arewa Housing Co-op", practice: "Consultants", subject: "Feasibility for 120-unit estate, Kaduna", received: "2026-11-28", owner: "Ibrahim Yusuf", status: "Qualifying", value: 27_500_000 },
  { id: "ENQ-307", name: "Sandra Okoro", organisation: "Zenith Bank (Project Finance)", practice: "Consultants", subject: "Lender's monitoring on a hospitality asset", received: "2026-11-26", owner: "Ayodele Faleye", status: "Proposal sent", value: 64_000_000 },
  { id: "ENQ-306", name: "Tunde Bakare", organisation: "Self", practice: "Academy", subject: "PMP exam preparation — January intake", received: "2026-11-25", owner: "Ngozi Eze", status: "Won", value: 450_000 },
  { id: "ENQ-305", name: "Aisha Mohammed", organisation: "FCDA", practice: "Digitals", subject: "Point cloud survey of an existing secretariat block", received: "2026-11-22", owner: "Chinedu Okafor", status: "Won", value: 38_200_000 },
  { id: "ENQ-304", name: "Peter Obi-Ani", organisation: "Crestview Hotels", practice: "Consultants", subject: "M&E cost review before tender", received: "2026-11-19", owner: "Fatima Bello", status: "Closed" },
  { id: "ENQ-303", name: "Maryam Sule", organisation: "UNDP Nigeria", practice: "Consultants", subject: "Donor-funded WASH programme, cost management", received: "2026-11-17", owner: "Fatima Bello", status: "Qualifying", value: 86_000_000 },
  { id: "ENQ-302", name: "Olumide Fashola", organisation: "Landmark Africa", practice: "Digitals", subject: "Bespoke ERP for a 40-person contracting business", received: "2026-11-14", owner: "Chinedu Okafor", status: "Proposal sent", value: 72_000_000 },
];

/* -------------------------------------------------------------- cohorts -- */

export const cohorts: CohortRow[] = [
  { id: "COH-41", course: "PMP Exam Preparation", code: "PMP", start: "2027-01-12", mode: "Blended", seats: 24, enrolled: 19, feeNaira: 450_000, instructor: "Ayodele Faleye", status: "Few seats" },
  { id: "COH-42", course: "Primavera P6 for Project Controls", code: "P6", start: "2027-01-19", mode: "Classroom (Jabi)", seats: 18, enrolled: 18, feeNaira: 320_000, instructor: "Ibrahim Yusuf", status: "Full" },
  { id: "COH-43", course: "BIM for Quantity Surveyors", code: "BIM", start: "2027-02-02", mode: "Blended", seats: 20, enrolled: 11, feeNaira: 385_000, instructor: "Chinedu Okafor", status: "Open" },
  { id: "COH-44", course: "RICS APC Preparation", code: "RICS", start: "2027-02-16", mode: "Virtual", seats: 30, enrolled: 14, feeNaira: 520_000, instructor: "Ayodele Faleye", status: "Open" },
  { id: "COH-40", course: "AutoCAD for Construction Professionals", code: "CAD", start: "2026-11-24", mode: "Classroom (Jabi)", seats: 16, enrolled: 16, feeNaira: 240_000, instructor: "Ngozi Eze", status: "Running" },
  { id: "COH-39", course: "AI Tools for the Built Environment", code: "AI", start: "2026-11-17", mode: "Virtual", seats: 40, enrolled: 33, feeNaira: 180_000, instructor: "Chinedu Okafor", status: "Running" },
  { id: "COH-45", course: "Microsoft Office for Site Reporting", code: "MSO", start: "2027-03-02", mode: "Classroom (Jabi)", seats: 20, enrolled: 4, feeNaira: 150_000, instructor: "Ngozi Eze", status: "Open" },
  { id: "COH-46", course: "Project Management Best Practice", code: "PMBP", start: "2027-03-16", mode: "Blended", seats: 25, enrolled: 7, feeNaira: 295_000, instructor: "Ibrahim Yusuf", status: "Open" },
];

/* ---------------------------------------------------------------- deals -- */

export const deals: Deal[] = [
  { id: "DG-118", client: "Delta State Ministry of Works", solution: "MDA e-Procurement", stage: "Scoping", value: 118_000_000, probability: 45, owner: "Chinedu Okafor", nextStep: "Requirements workshop with the tender board", nextDate: "2026-12-09" },
  { id: "DG-117", client: "Landmark Africa", solution: "Bespoke ERP", stage: "Proposal", value: 72_000_000, probability: 60, owner: "Chinedu Okafor", nextStep: "Present configured prototype", nextDate: "2026-12-11" },
  { id: "DG-116", client: "FCDA", solution: "Point Cloud Surveying", stage: "Delivery", value: 38_200_000, probability: 100, owner: "Ibrahim Yusuf", nextStep: "Deliver scan-to-BIM model, block C", nextDate: "2026-12-18" },
  { id: "DG-115", client: "Harmony Realty Ltd", solution: "BIM Workflows", stage: "Negotiation", value: 54_500_000, probability: 75, owner: "Chinedu Okafor", nextStep: "Agree BIM execution plan and fee", nextDate: "2026-12-10" },
  { id: "DG-114", client: "Meridian Infrastructure Partners", solution: "Digital Transformation", stage: "Discovery", value: 95_000_000, probability: 25, owner: "Ayodele Faleye", nextStep: "Readiness assessment debrief", nextDate: "2026-12-16" },
  { id: "DG-113", client: "Brightwater Developments", solution: "Bespoke ERP", stage: "Proposal", value: 46_000_000, probability: 50, owner: "Ngozi Eze", nextStep: "Revise scope after cost-code review", nextDate: "2026-12-12" },
  { id: "DG-112", client: "Kaduna State Urban Planning", solution: "MDA e-Procurement", stage: "Discovery", value: 134_000_000, probability: 20, owner: "Chinedu Okafor", nextStep: "Introductory presentation to the commissioner", nextDate: "2027-01-08" },
];

/* ----------------------------------------------------------------- team -- */

export const team: TeamMember[] = [
  { id: "ST-01", name: "Ayodele Faleye", role: "Lead Consultant", discipline: "Cost", utilisation: 92, commissions: 4, office: "Utako" },
  { id: "ST-02", name: "Chinedu Okafor", role: "Head, Samprec Digitals", discipline: "Digitals", utilisation: 88, commissions: 3, office: "Utako" },
  { id: "ST-03", name: "Fatima Bello", role: "Senior Quantity Surveyor", discipline: "Cost", utilisation: 95, commissions: 4, office: "Utako" },
  { id: "ST-04", name: "Ibrahim Yusuf", role: "Project Manager", discipline: "Projects", utilisation: 81, commissions: 3, office: "Utako" },
  { id: "ST-05", name: "Ngozi Eze", role: "Academy Manager", discipline: "Academy", utilisation: 74, commissions: 0, office: "Jabi" },
  { id: "ST-06", name: "Samuel Adeniyi", role: "Quantity Surveyor", discipline: "Cost", utilisation: 86, commissions: 3, office: "Utako" },
  { id: "ST-07", name: "Blessing Uche", role: "Design Coordinator", discipline: "Design", utilisation: 69, commissions: 2, office: "Utako" },
  { id: "ST-08", name: "Musa Garba", role: "BIM Modeller", discipline: "Digitals", utilisation: 78, commissions: 2, office: "Utako" },
  { id: "ST-09", name: "Rita Johnson", role: "Practice Administrator", discipline: "Admin", utilisation: 64, commissions: 0, office: "Utako" },
];

/* ------------------------------------------------------------ deadlines -- */

export const deadlines: Deadline[] = [
  { id: "DL-01", date: "2026-12-05", title: "Final account submission — Transcorp Annexe", kind: "Report", owner: "Ibrahim Yusuf", commission: "SC-2609" },
  { id: "DL-02", date: "2026-12-08", title: "Valuation 23 — The Address Hotel", kind: "Valuation", owner: "Chinedu Okafor", commission: "SC-2602" },
  { id: "DL-03", date: "2026-12-09", title: "Requirements workshop — Delta State tender board", kind: "Tender", owner: "Chinedu Okafor" },
  { id: "DL-04", date: "2026-12-12", title: "Valuation 19 — Limi Hospital", kind: "Valuation", owner: "Fatima Bello", commission: "SC-2601" },
  { id: "DL-05", date: "2026-12-15", title: "Valuation 09 — Guzape Terraces", kind: "Valuation", owner: "Ibrahim Yusuf", commission: "SC-2606" },
  { id: "DL-06", date: "2026-12-16", title: "Development permit resubmission — FCT PHC upgrade", kind: "Approval", owner: "Fatima Bello", commission: "SC-2605" },
  { id: "DL-07", date: "2026-12-18", title: "Scan-to-BIM delivery — FCDA block C", kind: "Report", owner: "Musa Garba" },
  { id: "DL-08", date: "2026-12-22", title: "Payment due — VAL-0141, The Address Hotel", kind: "Payment", owner: "Rita Johnson", commission: "SC-2602" },
  { id: "DL-09", date: "2027-01-12", title: "PMP cohort 41 begins", kind: "Cohort", owner: "Ngozi Eze" },
  { id: "DL-10", date: "2027-01-19", title: "Primavera P6 cohort 42 begins", kind: "Cohort", owner: "Ngozi Eze" },
];

/* ------------------------------------------------------------- cashflow -- */

export const cashflow = [
  { month: "Jan", certified: 412, invoiced: 38, received: 31 },
  { month: "Feb", certified: 468, invoiced: 42, received: 36 },
  { month: "Mar", certified: 503, invoiced: 46, received: 41 },
  { month: "Apr", certified: 487, invoiced: 44, received: 44 },
  { month: "May", certified: 561, invoiced: 51, received: 39 },
  { month: "Jun", certified: 598, invoiced: 55, received: 52 },
  { month: "Jul", certified: 634, invoiced: 58, received: 49 },
  { month: "Aug", certified: 672, invoiced: 61, received: 58 },
  { month: "Sep", certified: 711, invoiced: 65, received: 60 },
  { month: "Oct", certified: 788, invoiced: 72, received: 63 },
  { month: "Nov", certified: 821, invoiced: 75, received: 59 },
  { month: "Dec", certified: 604, invoiced: 55, received: 0 },
];

/* -------------------------------------------------------------- helpers -- */

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** Compact naira for headline figures: ₦8.45bn, ₦412m, ₦450k. */
export function nairaShort(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `₦${(n / 1_000_000_000).toFixed(2)}bn`;
  if (abs >= 1_000_000) return `₦${(n / 1_000_000).toFixed(abs >= 100_000_000 ? 0 : 1)}m`;
  if (abs >= 1_000) return `₦${(n / 1_000).toFixed(0)}k`;
  return `₦${n}`;
}

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const commissionById = (id: string) => commissions.find((c) => c.id === id);

/* --- derived portfolio figures, computed rather than hard-coded --------- */

export const portfolio = {
  get contractValue() {
    return commissions.reduce((t, c) => t + c.contractSum + c.variations, 0);
  },
  get certified() {
    return commissions.reduce((t, c) => t + c.certified, 0);
  },
  get active() {
    return commissions.filter((c) => c.status !== "Complete").length;
  },
  get atRisk() {
    return commissions.filter((c) => c.status === "At risk" || c.status === "Watch").length;
  },
  get feeIncome() {
    return commissions.reduce((t, c) => t + ((c.contractSum + c.variations) * c.feeBasisPct) / 100, 0);
  },
  get overdueValue() {
    return valuations.filter((v) => v.status === "Overdue").reduce((t, v) => t + v.netDue, 0);
  },
  get academyRevenue() {
    return cohorts.reduce((t, c) => t + c.enrolled * c.feeNaira, 0);
  },
  get academySeats() {
    return cohorts.reduce((t, c) => t + c.seats, 0);
  },
  get academyEnrolled() {
    return cohorts.reduce((t, c) => t + c.enrolled, 0);
  },
  get digitalsPipeline() {
    return deals.reduce((t, d) => t + d.value, 0);
  },
  get digitalsWeighted() {
    return deals.reduce((t, d) => t + (d.value * d.probability) / 100, 0);
  },
  get newEnquiries() {
    return enquiries.filter((e) => e.status === "New" || e.status === "Qualifying").length;
  },
  get avgUtilisation() {
    return Math.round(team.reduce((t, m) => t + m.utilisation, 0) / team.length);
  },
};

/** Commissions grouped by lifecycle stage, for the stage distribution chart. */
export const stageOrder: Stage[] = [
  "Feasibility",
  "EIA",
  "Approvals",
  "BOQ",
  "Construction",
  "Handover",
];

export const stageDistribution = stageOrder.map((stage) => ({
  stage,
  count: commissions.filter((c) => c.stage === stage).length,
  value: commissions.filter((c) => c.stage === stage).reduce((t, c) => t + c.contractSum, 0),
}));
