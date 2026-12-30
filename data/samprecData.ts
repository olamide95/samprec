/* ============================================================================
 * Samprec Consultants Limited — typed content layer
 * ----------------------------------------------------------------------------
 * Every page reads from this file. Edit copy, add projects, courses or
 * articles here — no component changes required. Optional `image` fields
 * point at files in /public (see README "Drop-in assets").
 * ========================================================================== */

import { courses, learningPaths } from "./academyData";
import { digitalSolutions } from "./digitalsData";

export * from "./academyData";
export * from "./digitalsData";

/* ---------------------------------------------------------------- Types -- */

export type Pillar = "corporate" | "digitals" | "academy";

export interface Office {
  id: string;
  name: string;
  role: string;
  country: string;
  city: string;
  address: string;
  phones: string[];
  email: string;
  hours: string;
  mapQuery: string;
  /** Contact person shown on the contact page (set in Dashboard › Site settings). */
  contactName?: string;
  contactTitle?: string;
  contactPhoto?: string;
}

export interface Leader {
  name: string;
  title: string;
  credentials: { code: string; label: string }[];
  bio: string[];
  image?: string;
}

export interface Service {
  id: string;
  index: string;
  title: string;
  short: string;
  summary: string;
  deliverables: string[];
  outcomes: string[];
  lifecycleStages: number[]; // indexes into `lifecycle`
}

export type ProjectSector = string;

export interface Project {
  slug: string;
  title: string;
  location: string;
  city: string;
  sector: ProjectSector;
  client: string;
  role: string;
  disciplines: string[];
  summary: string;
  narrative: string[];
  /** What was built / the scope, one item per line. */
  scope?: string[];
  /** "Samprec value addition" — how the firm added value. */
  valueAdded?: string[];
  highlights: { label: string; value: string }[];
  image?: string;
  gallery?: string[];
  status?: "Completed" | "Ongoing";
  featured: boolean;
}

export interface Article {
  slug: string;
  title: string;
  category: "Construction Economics" | "PPP & Finance" | "Regulation & Approvals";
  excerpt: string;
  author: string;
  date: string; // ISO
  readMinutes: number;
  body: { heading?: string; paragraphs: string[] }[];
}

export interface LifecycleStage {
  index: string;
  title: string;
  short: string;
  description: string;
  activities: string[];
}

/* -------------------------------------------------------------- Company -- */

export const company = {
  name: "Samprec Consultants Limited",
  shortName: "Samprec",
  domain: "samprecconsultants.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://samprecconsultants.com",
  tagline: "Cost, project and digital consultancy for the Nigerian built environment.",
  intro:
    "Samprec Consultants Limited was founded to meet the growing need for environmentally responsive and economic designs, project management and construction in the Nigerian building industry.",
  about:
    "The firm offers Quantity Surveying, Project Management, Mechanical and Electrical Cost Management, PPP advisory consultancy services, trainings and construction to all sectors of the construction industry. The ultimate satisfaction of our clients informed the choice of our team, which is highly professional and imaginative.",
  ownership:
    "100% indigenous Nigerian ownership, duly registered with the Corporate Affairs Commission, Abuja.",
  vision:
    "To become the leading one-stop firm offering comprehensive consultancy services in the construction industry through innovation, commitment to excellence and ethical professionalism.",
  primaryEmail: "info@samprecconsultants.com",
  primaryPhone: "+234 806 557 7580",
  whatsapp: "2348065577580",
  /** Public social pages. Can be changed in Dashboard › Settings › Contact & social. */
  socials: {
    linkedin: "https://www.linkedin.com/company/34670209/",
    academyLinkedin: "https://www.linkedin.com/company/101213325/",
    academyInstagram: "https://www.instagram.com/samprecacademy",
    academyX: "https://x.com/SamprecA",
    academyThreads: "https://www.threads.com/@samprecacademy",
  },
  hours: "Monday – Saturday, 9:00 AM – 5:00 PM",
  subdomains: {
    academy: "https://academy.samprecconsultants.com",
    digitals: "https://digitals.samprecconsultants.com",
  },
} as const;

export const offices: Office[] = [
  {
    id: "abuja",
    name: "Main Office",
    role: "Head office",
    country: "Nigeria",
    city: "Abuja",
    address: "Plot 22, I.T. Igbani Street, Jabi District, Abuja, Nigeria",
    phones: ["+234 806 557 7580", "+234 805 798 7769"],
    email: "info@samprecconsultants.com",
    hours: "Mon – Sat, 9:00 AM – 5:00 PM (WAT)",
    mapQuery: "Plot 22 I.T. Igbani Street, Jabi, Abuja",
  },
  {
    id: "north-america",
    name: "North America Office",
    role: "North America",
    country: "United States",
    city: "Indianapolis",
    address: "8940 Alderwood Street C, Indianapolis, IN 46237, USA",
    phones: ["+1 361 228 0556", "+1 361 228 6544"],
    email: "info@samprecconsultants.com",
    hours: "",
    mapQuery: "8940 Alderwood Street, Indianapolis, IN 46237",
  },
  {
    id: "southern-africa",
    name: "Southern & Eastern Africa Office",
    role: "Southern & Eastern Africa",
    country: "Mozambique",
    city: "Maputo",
    address: "Avenida Mao Tse Tung 418, 7.º andar 14, Sommerschield, Maputo, Mozambique",
    phones: ["+258 85 948 0278", "+258 86 916 9563"],
    email: "info@samprecconsultants.com",
    hours: "",
    mapQuery: "Avenida Mao Tse Tung 418, Maputo",
  },
];

export const leader: Leader = {
  name: "Ayodele Faleye",
  title: "Lead Consultant",
  credentials: [
    { code: "FNIQS", label: "Fellow, Nigerian Institute of Quantity Surveyors" },
    { code: "MRICS", label: "Member, Royal Institution of Chartered Surveyors" },
    { code: "PMP", label: "Project Management Professional (PMI)" },
    { code: "LEED Green Associate", label: "LEED Green Associate (USGBC)" },
  ],
  bio: [
    "QS Faleye is a Chartered Quantity Surveyor with the Royal Institution of Chartered Surveyors, UK, Fellow of the Nigerian Institute of Quantity Surveyors, a certified Project Management Professional with Project Management Institute, and LEED Green Associate with US Green Building Council. He is presently the Managing Partner of Samprec Consultants Ltd, a Project Management firm based in Abuja and Lagos, Nigeria.",
    "He currently serves as Senior Quantity Surveyor Retainer, with the United Nations Organization for Project Services (UNOPS) in Ghana Multi-Country Office. He became the first Young QS in Africa to receive African Association of Quantity Surveyors (AAQS) Africa’s Young QS Achiever Award in October 2020. As a result of his love for the profession, he presently serves as the Assistant Secretary for International Cost Engineering Council (ICEC) Region 3 (Africa), and member of the RICS Global Professional Group panel for construction.",
    "QS Faleye obtained his first degree in Quantity Surveying from Obafemi Awolowo University, Ile-Ife, Nigeria in 2012 and graduated with a Second Class Honour, Upper Division. He has his Master’s Degree in Project Management at Ahmadu Bello University in 2021.",
    "He is a past Chairman of the Young Quantity Surveyors Forum in Nigeria and has provided strategic support to professional organizations in Zambia, Ghana, Kenya, Tanzania and Mozambique on how to build young professionals fora. He has equally served in various committees, facilitated learning and development programmes, and volunteered as a Resource Person, both at the local Chapters and National levels.",
    "He equally has experience in procurement and anti-corruption project design and implementation with a contract background and the use of standards like FIDIC, ICE, JCT, NRM, BESMM4, and ICMS3 to aid transparency on projects. He has served as Procurement Audit Consultant for the Federal Government of Nigeria through the Bureau of Public Procurement (BPP) on more than 250 public sector projects towards taming corruption and increasing transparency and accountability on projects. He is versatile in urban development in conflict and post-conflict periods, currently providing procurement, project, and cost management services in Nigeria and other Anglophone West African countries for UNOPS.",
  ],
};

export const clientTypes = [
  "Private Developers",
  "Government",
  "Agencies",
  "Financial Institutions",
  "Private Builders",
  "Donor Agencies",
] as const;

export const differentiators = [
  { title: "Client image", text: "Projects that positively and uniquely communicate the image of our clients." },
  { title: "Professionalism", text: "Chartered, certified practitioners accountable to recognised standards." },
  { title: "Timely delivery", text: "Programme discipline from feasibility through to handover." },
  { title: "Cutting-edge design", text: "Design management that challenges the brief and the budget." },
  { title: "Socially responsive", text: "Excellent, socially responsive designs for the communities they serve." },
  { title: "Green by default", text: "Environment-friendly, green design embedded at every stage." },
] as const;

/* ------------------------------------------------------------ Lifecycle -- */

export const lifecycle: LifecycleStage[] = [
  {
    index: "01",
    title: "Feasibility",
    short: "Is the project viable?",
    description:
      "We test the commercial, technical and financial case for a capital project before a single drawing is commissioned.",
    activities: ["Feasibility studies of capital projects", "Order-of-cost estimates", "Cost modelling & options appraisal", "Funding and PPP structuring review"],
  },
  {
    index: "02",
    title: "EIA",
    short: "Environmental impact",
    description:
      "Environmental management consultancy that surfaces impacts early, so mitigation is designed in rather than bolted on.",
    activities: ["Environmental scoping", "Impact assessment coordination", "Green design and LEED alignment", "Mitigation cost planning"],
  },
  {
    index: "03",
    title: "Approvals",
    short: "Permits & sign-off",
    description:
      "We coordinate the documentation and stakeholder engagement needed to move a project through regulatory approval.",
    activities: ["Approval documentation", "Design management across disciplines", "Authority engagement", "Approval programme tracking"],
  },
  {
    index: "04",
    title: "Contract & Procurement Structuring",
    short: "Structure, document, tender",
    description:
      "Procurement strategy, bills of quantities, cost plans and contract documentation that give clients and bidders a single, defensible baseline.",
    activities: ["Bills of quantities preparation", "Pre-tender cost plans", "Contract documentation", "Procurement & tender evaluation"],
  },
  {
    index: "05",
    title: "Post Contract Management",
    short: "Control, value, report",
    description:
      "Post-contract cost and project control across building fabric and mechanical & electrical installations.",
    activities: ["Contract administration", "Valuations & variations", "Post-contract M&E financial management", "Site supervision & progress reporting"],
  },
  {
    index: "06",
    title: "Handover",
    short: "Close out & operate",
    description:
      "Final accounts, commissioning and a clean transition into facility management and operation.",
    activities: ["Final account settlement", "Commissioning oversight", "Handover documentation", "Facility management planning"],
  },
];

/* ------------------------------------------------------------- Services -- */

export const services: Service[] = [
  {
    id: "quantity-surveying",
    index: "01",
    title: "Quantity Surveying & Cost Management",
    short: "Quantity Surveying",
    summary:
      "Independent cost advice from first estimate to final account — so every naira in a capital project is planned, measured and accounted for.",
    deliverables: [
      "Feasibility studies of capital projects",
      "Cost modelling and cost planning",
      "Bills of quantities",
      "Contract documentation",
      "Contract administration",
      "Valuations, variations and final accounts",
    ],
    outcomes: ["Defensible budgets", "Competitive tenders", "Controlled variations"],
    lifecycleStages: [0, 3, 4, 5],
  },
  {
    id: "project-management",
    index: "02",
    title: "Project & Programme Management",
    short: "Project Management",
    summary:
      "Single-point leadership of the client's interest across design, procurement and construction — holding time, cost and quality to account.",
    deliverables: [
      "Project briefing and execution planning",
      "Programme management across multiple projects",
      "Consultant and contractor coordination",
      "Risk and change management",
      "Progress and cost reporting",
      "Construction management",
    ],
    outcomes: ["One accountable lead", "Programme certainty", "Transparent reporting"],
    lifecycleStages: [0, 2, 4, 5],
  },
  {
    id: "mechanical-electrical",
    index: "03",
    title: "M&E Cost & Engineering Management",
    short: "M&E Cost Management",
    summary:
      "Specialist cost management of mechanical and electrical installations — often the most volatile share of a building budget.",
    deliverables: [
      "Procurement advice on M&E installation",
      "Preliminary estimates and cost plans on M&E installation",
      "Bills of quantities preparation and costing of M&E installation",
      "Evaluation and costing of design alternatives",
      "Post-contract financial management of M&E installation",
    ],
    outcomes: ["Right-sized services", "Value-engineered options", "No M&E surprises"],
    lifecycleStages: [3, 4],
  },
  {
    id: "design-management",
    index: "04",
    title: "Architectural, Civil & Structural Design Management",
    short: "Design Management",
    summary:
      "We coordinate architectural, civil and structural design so that what is drawn can be approved, priced and built.",
    deliverables: [
      "Architectural design and management",
      "Civil and structural design and management",
      "Design coordination and review",
      "Buildability and cost-in-design reviews",
      "Green and socially responsive design input",
    ],
    outcomes: ["Coordinated drawings", "Faster approvals", "Designs built to budget"],
    lifecycleStages: [1, 2, 3],
  },
  {
    id: "ppp-advisory",
    index: "05",
    title: "Infrastructure Finance & PPP Advisory",
    short: "PPP & Finance",
    summary:
      "Financial services for infrastructure and real estate — structuring PPPs and protecting funders' interests through delivery.",
    deliverables: [
      "PPP advisory services",
      "Funder's representative / lender's monitoring",
      "Infrastructure and real estate finance advisory",
      "Project bankability and cost-to-complete reviews",
    ],
    outcomes: ["Bankable projects", "Protected capital", "Independent assurance"],
    lifecycleStages: [0, 4],
  },
  {
    id: "procurement-facility",
    index: "06",
    title: "Procurement & Facility Management",
    short: "Procurement & FM",
    summary:
      "Construction procurement strategy at the front end and facility management at the back end — the full life of the asset.",
    deliverables: [
      "Construction and procurement management",
      "Procurement strategy and tender management",
      "Facility management",
      "Environmental management consultancy",
    ],
    outcomes: ["Fit-for-purpose procurement", "Lower operating cost", "Assets that perform"],
    lifecycleStages: [3, 5],
  },
];

/* ------------------------------------------------------------- Projects -- */

export const projects: Project[] = [
  {
    slug: "harvard-continental-hotel-ile-ife",
    title: "Harvard Continental Hotel Expansion",
    location: "Ile-Ife, Osun State",
    city: "Ile-Ife",
    sector: "Hospitality",
    client: "Harvard Continental Hotel",
    role: "Design, cost and project management consultant",
    disciplines: ["Comprehensive Construction Consultancy", "Project Management", "Cost Management", "Design Management"],
    summary:
      "End-to-end design, cost and project management for a 1,200-seat auditorium, new suites and rooms, a 500-car park and an external kitchen — delivered within one year.",
    narrative: [
      "Established in 2019 in Ile-Ife, Osun State, Harvard Continental Hotel has positioned itself as a premium hospitality brand, offering high-quality accommodation and hospitality facilities. To strengthen its market position, expand its offering and attract a wider clientele — particularly in events, conferences and corporate hospitality — the hotel commissioned Samprec Consultants Ltd to provide comprehensive, end-to-end construction consultancy services.",
      "Samprec was engaged to deliver integrated design, cost and project management consultancy, providing professional oversight from design development through to project delivery, with a focus on quality, cost efficiency, functionality and the long-term value of the investment.",
    ],
    scope: [
      "1,200-seat auditorium — purpose-designed for conferences, corporate events, social functions and large gatherings.",
      "Extended hotel accommodation — four luxury suites and ten single rooms added to the existing hotel.",
      "External car park — parking infrastructure for up to 500 vehicles.",
      "External kitchen — additional catering capacity for large events and the hotel's expanded hospitality services.",
    ],
    valueAdded: [
      "Through strategic planning and proactive project management, Samprec facilitated the completion of the entire project within one year, enabling early use of the facilities.",
      "A bespoke Design and Build procurement strategy was adopted, with selected Furniture, Fixtures and Equipment (FF&E) procured directly by the client for procurement flexibility and cost efficiency.",
      "The project increased the hotel's accommodation capacity from 44 to 58 rooms — a 31.8% increase — strengthening its hospitality offering and revenue-generating potential.",
    ],
    highlights: [
      { label: "Auditorium", value: "1,200 seats" },
      { label: "Rooms", value: "44 → 58 (+31.8%)" },
      { label: "Car park", value: "500 vehicles" },
      { label: "Delivered in", value: "1 year" },
    ],
    image: "/projects/harvard-continental-1.jpg",
    gallery: ["/projects/harvard-continental-1.jpg"],
    status: "Completed",
    featured: true,
  },
  {
    slug: "doubletree-by-hilton-minna",
    title: "DoubleTree by Hilton Hotel, Minna",
    location: "Minna, Niger State",
    city: "Minna",
    sector: "Hospitality",
    client: "Niger State Ministry of Investment",
    role: "Quantity surveying consultant",
    disciplines: ["Quantity Surveying", "Cost Management", "Value Engineering", "Procurement Advisory"],
    summary:
      "Pre- and post-contract quantity surveying for an upscale, full-service DoubleTree by Hilton hotel of about 170 rooms in Minna, Niger State.",
    narrative: [
      "The proposed DoubleTree by Hilton Hotel, Minna, is a significant hospitality investment to strengthen Niger State's premium accommodation, business tourism and conference infrastructure. The development is planned as an upscale, full-service hotel with approximately 170 guest rooms for business travellers, leisure guests, corporate organisations and international visitors.",
      "It is envisioned to include contemporary guest accommodation, food and beverage outlets, conference and meeting spaces, recreational amenities and supporting infrastructure, in line with the operational expectations of the DoubleTree by Hilton brand. On completion, the hotel will strengthen Minna's hospitality landscape, support business and tourism, create employment and provide a premium destination for corporate events, conferences and leisure.",
    ],
    valueAdded: [
      "Samprec provides comprehensive pre- and post-contract quantity surveying, supporting the project from initial feasibility and budget development through to construction completion and final account settlement.",
      "Pre-contract: feasibility assessments, cost planning, budget development, value engineering, design cost reviews, procurement strategy, tender documentation and contractor evaluation. Continuous design-cost coordination helps the client optimise expenditure, manage financial risk and establish cost certainty ahead of construction.",
      "Post-contract: interim valuations and payment certification support, variations assessment, change control, cost reporting, financial forecasting, claims evaluation, contract administration support and final account preparation — safeguarding the client's financial interests and value for money throughout execution.",
    ],
    highlights: [
      { label: "Guest rooms", value: "≈170" },
      { label: "Brand", value: "DoubleTree by Hilton" },
      { label: "Services", value: "Pre- & post-contract QS" },
      { label: "State", value: "Niger" },
    ],
    image: "/projects/doubletree-minna-1.jpg",
    gallery: ["/projects/doubletree-minna-1.jpg"],
    status: "Ongoing",
    featured: true,
  },
  {
    slug: "oki-oziengbe-equipment-workshop-chemical-laboratory",
    title: "Oki-Oziengbe Equipment Workshop & Chemical Laboratory",
    location: "Oki-Oziengbe Flowstation, Edo State",
    city: "Edo State",
    sector: "Oil & Gas",
    client: "Sahara Group (through Chamber Projects)",
    role: "Construction consultant — design and cost management",
    disciplines: ["Comprehensive Construction Consultancy", "Cost Management", "Design Management", "Geotechnical Investigation"],
    summary:
      "Geotechnical investigation, feasibility, cost planning and coordinated multidisciplinary design for a chemical laboratory and an equipment workshop at the Oki-Oziengbe flowstation.",
    narrative: [
      "Established in 1996, Sahara Group is a leading indigenous energy conglomerate headquartered in Lagos, with operations and business interests across more than 42 countries. Through its subsidiary Chamber Projects, the Group commissioned Samprec Consultants Ltd to provide comprehensive construction consultancy for the Chemical Laboratory Building and the Equipment Workshop Building at the Oki-Oziengbe Flowstation, Edo State.",
      "The engagement began with detailed geotechnical investigations and reporting, followed by feasibility assessments, cost planning, early budgeting and multidisciplinary design development. Samprec provided coordinated design and cost management, taking the designs through the required stages of technical review and approval.",
    ],
    valueAdded: [
      "Samprec adopted an integrated design and cost management approach, combining feasibility studies, geotechnical investigations, cost planning, budgeting and detailed design.",
      "By running design development and cost assessment concurrently, we enabled early client decisions, improved design coordination and accelerated the tendering and contract procurement process.",
    ],
    highlights: [
      { label: "Client group", value: "Sahara Group" },
      { label: "Buildings", value: "Laboratory + workshop" },
      { label: "Started with", value: "Geotechnical survey" },
      { label: "Sector", value: "Oil & gas" },
    ],
    image: "/projects/oki-oziengbe-workshop-1.jpg",
    gallery: [
      "/projects/oki-oziengbe-workshop-1.jpg",
      "/projects/oki-oziengbe-workshop-3.jpg",
    ],
    status: "Completed",
    featured: true,
  },
  {
    slug: "oki-oziengbe-administrative-chemical-laboratory-building",
    title: "Oki-Oziengbe Administrative & Laboratory Building",
    location: "Oki-Oziengbe Flowstation, Edo State",
    city: "Edo State",
    sector: "Oil & Gas",
    client: "Sahara Energy",
    role: "Quantity surveyor (pre-contract)",
    disciplines: ["Quantity Surveying", "Cost Planning", "Procurement Advisory"],
    summary:
      "Pre-contract quantity surveying — feasibility, cost planning, budgeting and a detailed Bill of Quantities — for the administrative and chemistry laboratory building at the flowstation.",
    narrative: [
      "Enageed Resource Limited (ERL), operator of the Oki-Oziengbe flowstation, commissioned Samprec to provide the quantity surveying services for a new administrative and chemistry laboratory building at the flowstation in Edo State.",
      "The building houses chemistry laboratory equipment, offices, a reception and meeting rooms. Samprec, in association with other firms, supported the client through the pre-contract stage.",
    ],
    valueAdded: [
      "Samprec provided feasibility studies, cost planning, early-stage budgeting and a detailed Bill of Quantities.",
      "Our pre-contract quantity surveying supported the client's procurement strategy, enabling informed contractor evaluation and selection to achieve value for money.",
    ],
    highlights: [
      { label: "Operator", value: "Enageed Resource Ltd" },
      { label: "Stage", value: "Pre-contract" },
      { label: "Deliverable", value: "Bill of Quantities" },
      { label: "Sector", value: "Oil & gas" },
    ],
    image: "/projects/oki-oziengbe-admin-lab-1.jpg",
    gallery: ["/projects/oki-oziengbe-admin-lab-1.jpg", "/projects/oki-oziengbe-admin-lab-2.jpg"],
    status: "Completed",
    featured: false,
  },
  {
    slug: "development-bank-of-nigeria-headquarters",
    title: "Development Bank of Nigeria Headquarters",
    location: "Wuse II, Abuja",
    city: "Abuja",
    sector: "Commercial Property",
    client: "Indigenous MEP company",
    role: "Cost planning and benchmarking consultant",
    disciplines: ["Cost Planning", "Benchmarking", "M&E Cost Management"],
    summary:
      "Cost planning, benchmarking and budget advice for the Extra Low Voltage (ELV) and building automation systems missing from the original provisions of the 10-storey DBN headquarters.",
    narrative: [
      "The Development Bank of Nigeria (DBN) Headquarters is a landmark institutional office development in Wuse II, Abuja, designed to provide a modern, functional and sustainable corporate environment for the Bank's operations.",
      "The development is a 10-storey office building with two basement floors, with extensive structural and building works — substructure, reinforced concrete frame, finishes and external infrastructure — and an emphasis on functionality, operational efficiency and sustainable building principles.",
    ],
    valueAdded: [
      "The developer identified that Extra Low Voltage (ELV) installations and integrated building automation were missing from the original project provisions.",
      "Samprec undertook comprehensive cost planning, benchmarking and budget advice for the proposed ELV and automation systems, giving the client a clear view of the additional investment required.",
      "This enabled informed decisions on technology integration, specification and cost — making sure the installations are commercially viable, properly benchmarked and aligned with the building's intended function and efficiency.",
    ],
    highlights: [
      { label: "Storeys", value: "10 + 2 basements" },
      { label: "Scope", value: "ELV & automation" },
      { label: "Service", value: "Cost planning" },
      { label: "District", value: "Wuse II, Abuja" },
    ],
    image: "/projects/dbn-hq-abuja-1.jpg",
    gallery: ["/projects/dbn-hq-abuja-1.jpg"],
    status: "Completed",
    featured: true,
  },
  {
    slug: "the-address-hotel-maitama",
    title: "The Address Hotel, Maitama",
    location: "Kunene Close, Maitama, Abuja",
    city: "Abuja",
    sector: "Hospitality",
    client: "Private client",
    role: "Construction project management and cost management",
    disciplines: ["Project Management", "Cost Management", "Regulatory Approvals", "Value Engineering"],
    summary:
      "Change of use of a prime Maitama residence into a 23-room hotel with an outdoor bar, swimming pool and staff offices — handed over on an aggressive schedule ahead of May 2023.",
    narrative: [
      "A private client acquired a residential property in prime Maitama for conversion into a hotel. Samprec supported the client in delivering high-performing, collaborative hotel facilities built around forward-thinking business solutions and unparalleled service.",
      "Samprec provided construction project management and cost management to complete the hotel — 23 en-suite rooms, an outdoor bar, a swimming pool and supporting staff offices — meeting the completion timeline while securing cost savings for the client.",
    ],
    valueAdded: [
      "Achieved compliance with development regulations, ensuring the agencies overseeing development in Abuja were properly consulted and approval secured.",
      "Delivered a smooth occupation strategy through effective management of all stakeholders throughout construction.",
      "Maintained an aggressive schedule to hand over the facility before the presidential inauguration in May 2023.",
      "Kept the budget aligned with the cost plan through value engineering and proactive cost control.",
      "Coordinated the installation of complex MEP and data systems within active buildings.",
      "Advised on alternative material sourcing and value/time optimisation.",
    ],
    highlights: [
      { label: "Rooms", value: "23 en-suite" },
      { label: "Facilities", value: "Pool, bar, offices" },
      { label: "Handover", value: "Before May 2023" },
      { label: "Status", value: "Completed" },
    ],
    image: "/projects/address-hotel-1.jpg",
    gallery: ["/projects/address-hotel-1.jpg", "/projects/address-hotel-2.jpg", "/projects/address-hotel-3.jpg", "/projects/address-hotel-4.jpg", "/projects/address-hotel-5.jpg"],
    status: "Completed",
    featured: false,
  },
  {
    slug: "limi-hospital-cbd-abuja",
    title: "12-Floor Limi Hospital Building",
    location: "Central Business District, Abuja",
    city: "Abuja",
    sector: "Healthcare",
    client: "The Limi Hospital",
    role: "Project and cost management",
    disciplines: ["Project Management", "Cost Management", "Procurement Advisory", "Contract Administration"],
    summary:
      "Project and cost management for a 10,200m² state-of-the-art hospital building beside a live hospital in Abuja's Central Business District.",
    narrative: [
      "Through our long-standing partnership with the lead architect, Grandeur Projects Ltd, the Limi Hospital — one of Abuja's foremost hospitals, established in 1982 — engaged Samprec to oversee the development of a 12-floor hospital building.",
      "The building serves the hospital's growing clientele and its ambition to lead in specialist fields including cardiology, gynaecology, antenatal, perinatal and postnatal care, family planning and preconception care. Samprec provides project and cost management to ensure value for money and the efficient delivery of a 21st-century medical facility.",
    ],
    valueAdded: [
      "Used effective contract management to run the piling sub-contract, with selective tendering and a FIDIC form of contract.",
      "Procurement strategy shortened the client's procurement process, enabling early site resumption.",
      "Designed site layout and logistics on a constrained site so equipment, materials and workers moved without disrupting the working hospital next door.",
    ],
    highlights: [
      { label: "Floors", value: "12" },
      { label: "Area", value: "10,200m²" },
      { label: "Contract", value: "FIDIC" },
      { label: "Status", value: "Ongoing" },
    ],
    image: "/projects/limi-hospital-1.jpg",
    gallery: ["/projects/limi-hospital-1.jpg"],
    status: "Ongoing",
    featured: false,
  },
  {
    slug: "biogas-ikoyi-correctional-facility",
    title: "Biogas Facility, Ikoyi Custodial Centre",
    location: "Ikoyi, Lagos",
    city: "Lagos",
    sector: "Public & Humanitarian",
    client: "International Committee of the Red Cross (ICRC)",
    role: "Supervising consultant",
    disciplines: ["Project Management", "Construction Supervision", "Sustainability"],
    summary:
      "Supervising consultant for the ICRC's anaerobic baffle reactor biogas systems at the Medium Security Custodial Centre, Ikoyi — serving about 1,000 detainees.",
    narrative: [
      "The International Committee of the Red Cross (ICRC) commissioned Samprec as supervising consultant for the biogas (anaerobic baffle reactor) systems at the Medium Security Custodial Centre in Ikoyi, Lagos.",
      "Samprec managed the design, construction and operation of the systems — one of the ICRC's interventions in Nigeria to improve hygiene within custodial facilities and strengthen their rehabilitation role.",
    ],
    valueAdded: [
      "Improved waste management and sustainability, delivering value through Samprec's project management framework.",
      "Supported the ICRC team in developing and running hygiene promotion programmes, raising hygiene standards and health among detainees and the local community.",
      "Supported the pilot design, construction and operation of the biogas systems, serving about 1,000 detainees.",
      "Reduced open defecation, improved sanitation, increased use of renewable energy and cut waste-management and energy costs.",
    ],
    highlights: [
      { label: "Client", value: "ICRC" },
      { label: "Serves", value: "≈1,000 detainees" },
      { label: "System", value: "Anaerobic baffle reactor" },
      { label: "Status", value: "Completed" },
    ],
    image: "/projects/biogas-ikoyi-1.jpg",
    gallery: ["/projects/biogas-ikoyi-1.jpg", "/projects/biogas-ikoyi-2.jpg"],
    status: "Completed",
    featured: false,
  },
];

/* ------------------------------------------------------------- Insights -- */

export const articles: Article[] = [
  {
    slug: "naira-volatility-and-construction-budgets",
    title: "Building budgets that survive naira volatility",
    category: "Construction Economics",
    excerpt:
      "When imported materials and M&E equipment are priced in foreign currency, a static budget is a fiction. Here is how cost plans should respond.",
    author: "Samprec Insights",
    date: "2026-10-14",
    readMinutes: 5,
    body: [
      {
        paragraphs: [
          "A significant share of a Nigerian building's cost — reinforcement, finishes, lifts, generators, chillers, switchgear — is either imported or priced off imported inputs. When the exchange rate moves, those costs move with it, often between budget approval and contract award.",
        ],
      },
      {
        heading: "Separate what moves from what doesn't",
        paragraphs: [
          "The first discipline is structural: split the cost plan into currency-exposed and locally priced elements. Labour, aggregates and much of the substructure behave very differently from mechanical and electrical packages. Treating them as one number hides the real risk.",
          "Once separated, exposed elements can carry their own contingency, their own review dates and their own approval thresholds.",
        ],
      },
      {
        heading: "Procure the volatile packages early",
        paragraphs: [
          "Long-lead, currency-exposed packages — especially M&E — benefit from early procurement advice. Fixing specifications and securing prices sooner narrows the window in which exchange movements can erode the budget.",
        ],
      },
      {
        heading: "Make fluctuation explicit in the contract",
        paragraphs: [
          "Contract documentation should state clearly whether prices are fixed or subject to fluctuation, which indices apply and how claims are evidenced. Ambiguity here is where disputes begin.",
          "None of this removes volatility. It makes it visible, priced and governed — which is what a client actually needs from a cost plan.",
        ],
      },
    ],
  },
  {
    slug: "why-ppps-succeed-or-stall",
    title: "Why infrastructure PPPs succeed — or stall",
    category: "PPP & Finance",
    excerpt:
      "Public-private partnerships promise private capital for public infrastructure. The difference between delivery and deadlock is usually decided before financial close.",
    author: "Samprec Insights",
    date: "2026-09-02",
    readMinutes: 6,
    body: [
      {
        paragraphs: [
          "Public-private partnerships can unlock private finance and delivery capacity for infrastructure that public budgets alone cannot fund. But the record everywhere is mixed, and the reasons projects stall are remarkably consistent.",
        ],
      },
      {
        heading: "Success factor: a project that is genuinely bankable",
        paragraphs: [
          "Lenders fund cash flows, not ambitions. A credible demand case, realistic construction costs and a clear revenue mechanism are prerequisites. Independent cost and feasibility work at the outset is cheaper than restructuring later.",
        ],
      },
      {
        heading: "Success factor: risk sitting with whoever manages it best",
        paragraphs: [
          "Construction risk generally belongs with the contractor, demand risk is negotiated, and policy and approval risk usually stays with government. Transfers that ignore this logic get priced heavily — or collapse during negotiation.",
        ],
      },
      {
        heading: "Failure factor: weak preparation and moving scope",
        paragraphs: [
          "Projects that reach the market with incomplete feasibility, unsettled land or shifting requirements lose bidder confidence quickly. Each change reopens the financial model.",
        ],
      },
      {
        heading: "Failure factor: no independent eyes during delivery",
        paragraphs: [
          "Once construction starts, funders need assurance that money drawn matches work done. A funder's representative provides that independent verification of progress, cost-to-complete and quality — protecting both lenders and the public partner.",
          "The pattern is clear: PPPs are won or lost in preparation, and protected in delivery.",
        ],
      },
    ],
  },
  {
    slug: "navigating-building-approvals-in-abuja",
    title: "Navigating building approvals without losing the programme",
    category: "Regulation & Approvals",
    excerpt:
      "Approvals are often treated as a hurdle to clear. Treated instead as a workstream with its own programme, they stop being the reason projects start late.",
    author: "Samprec Insights",
    date: "2026-07-21",
    readMinutes: 4,
    body: [
      {
        paragraphs: [
          "Few things delay a construction start as reliably as approvals. Development permits, environmental requirements and utility consents each have their own documentation and review cycles, and they rarely run in parallel by accident.",
        ],
      },
      {
        heading: "Plan approvals as a workstream",
        paragraphs: [
          "Approvals deserve their own line in the master programme, with owners, submission dates and realistic review periods. Making them visible makes them manageable.",
        ],
      },
      {
        heading: "Coordinate the design before submission",
        paragraphs: [
          "Incomplete or uncoordinated drawings are a common reason for resubmission. Design management across architectural, civil, structural and M&E disciplines before submission reduces avoidable queries.",
        ],
      },
      {
        heading: "Bring environmental work forward",
        paragraphs: [
          "Where environmental assessment is required, starting it at feasibility rather than after design means findings shape the scheme instead of forcing redesign.",
          "The result is not a faster bureaucracy — it is a project that arrives at each approval ready to be approved.",
        ],
      },
    ],
  },
];

/* ---------------------------------------------------------- Navigation -- */

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

export interface NavGroup {
  label: string;
  href: string;
  intro: string;
  links: NavLink[];
}

export const navigation: NavGroup[] = [
  {
    label: "About",
    href: "/about",
    intro: "An indigenous Nigerian consultancy built for the full project lifecycle.",
    links: [
      { label: "Our Firm", href: "/about", description: "Philosophy, vision and who we serve" },
      { label: "Project Lifecycle", href: "/about#lifecycle", description: "Six stages, feasibility to handover" },
      { label: "Our team", href: "/team", description: "The people accountable for your project" },
      { label: "Clients & testimonials", href: "/about#clients", description: "Who we have worked for, in their words" },
      { label: "Careers", href: "/careers", description: "Open roles and project-based engagements" },
      { label: "Careers profile", href: "/careers/portal", description: "Apply in one click and track your applications" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    intro: "Comprehensive consultancy across cost, programme, design and finance.",
    links: services.map((s) => ({ label: s.short, href: `/services?tab=${s.id}`, description: s.title })),
  },
  {
    label: "Projects",
    href: "/projects",
    intro: "Selected commissions across hospitality, oil & gas, commercial and public buildings.",
    links: [],
  },
  {
    label: "Digitals",
    href: "/digitals",
    intro: "Samprec Digitals — software, BIM and data for construction and public procurement.",
    links: [
      ...digitalSolutions.map((d) => ({ label: d.title, href: `/digitals/solutions/${d.slug}`, description: d.tagline })),
      { label: "Interactive demos", href: "/digitals/demos", description: "Try e-procurement, BIM cost, ERP and point cloud" },
      { label: "Digital readiness assessment", href: "/digitals/assessment", description: "Free 3-minute maturity score" },
    ],
  },
  {
    label: "Academy",
    href: "/academy",
    intro: "Samprec Academy — professional certification, software and digital construction training.",
    links: [
      { label: "All courses", href: "/academy/courses", description: "Certification, software and digital programmes" },
      { label: "Course finder", href: "/academy#finder", description: "Get a recommendation in 3 questions" },
      ...learningPaths.map((p) => ({ label: p.title, href: `/academy#paths`, description: p.outcome })),
      { label: "Schedule & intakes", href: "/academy/schedule", description: "Upcoming cohorts and waitlist" },
      { label: "Corporate training", href: "/academy/corporate", description: "In-house programmes for teams" },
    ],
  },
  {
    label: "Our Team",
    href: "/team",
    intro: "The chartered professionals accountable for your project.",
    links: [],
  },
  {
    label: "Careers",
    href: "/careers",
    intro: "Permanent roles and project-based engagements with Samprec.",
    links: [
      { label: "Open roles", href: "/careers", description: "Current vacancies and the talent pool" },
      { label: "Careers profile", href: "/careers/portal", description: "Create a profile, apply and track your applications" },
    ],
  },
  {
    label: "Insights",
    href: "/insights",
    intro: "Perspectives on construction economics, PPPs and approvals in Nigeria.",
    links: [],
  },
];

export const pillars: { id: Pillar; label: string; href: string; tagline: string }[] = [
  { id: "corporate", label: "Advisory", href: "/", tagline: "Cost & project advisory" },
  { id: "digitals", label: "Digitals", href: "/digitals", tagline: "Construction technology" },
  { id: "academy", label: "Academy", href: "/academy", tagline: "Professional training" },
];

/** The section menus of the Digitals and Academy sites (desktop sub-bar and mobile menu). */
export const pillarSections: Record<"digitals" | "academy", { brand: string; links: { label: string; href: string }[]; cta: { label: string; href: string } }> = {
  digitals: {
    brand: "Samprec Digitals",
    links: [
      { label: "Overview", href: "/digitals" },
      { label: "Solutions", href: "/digitals/solutions" },
      { label: "Live demos", href: "/digitals/demos" },
      { label: "Readiness assessment", href: "/digitals/assessment" },
      { label: "Start a project", href: "/digitals/start" },
    ],
    cta: { label: "Book a demo", href: "/digitals/start" },
  },
  academy: {
    brand: "Samprec Academy",
    links: [
      { label: "Overview", href: "/academy" },
      { label: "Courses", href: "/academy/courses" },
      { label: "Schedule", href: "/academy/schedule" },
      { label: "Corporate training", href: "/academy/corporate" },
    ],
    cta: { label: "Enrol now", href: "/academy/enrol" },
  },
};

/* ------------------------------------------------------------- Helpers -- */

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
