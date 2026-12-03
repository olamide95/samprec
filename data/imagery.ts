/* ============================================================================
 * Samprec — photography registry
 * ----------------------------------------------------------------------------
 * ONE place to control every photograph on the site.
 *
 * How it resolves, in order:
 *   1. `local`  — a file you drop into /public/images/. Always wins.
 *   2. `remote` — a stock photograph, used until your own photo is in place.
 *   3. a painted plate — shown if neither loads, so a page is never broken.
 *
 * To use Samprec's own photography: drop a JPG at the `local` path below
 * (same filename) and it replaces the stock image immediately. Nothing else
 * to change. Recommended: 2400px on the long edge, 80% quality, sRGB.
 * ========================================================================== */

export interface ImageSlot {
  /** Path under /public — drop your own photo here to override the stock one. */
  local: string;
  /** Stock fallback used until a local file exists. */
  remote?: string;
  /** Always written for screen readers and for the caption fallback. */
  alt: string;
  /** Optional credit line shown in small type under editorial figures. */
  credit?: string;
  /** object-position, for crops that need a specific focal point. */
  focal?: string;
}

const unsplash = (id: string, w = 2000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

export const imagery = {
  /* ---------------------------------------------------------------- home -- */
  heroTower: {
    local: "/images/hero-tower.jpg",
    remote: unsplash("1486406146926-c627a92ad1ab", 2400),
    alt: "A high-rise under construction seen from street level against an open sky.",
    focal: "50% 42%",
  },
  heroSecondary: {
    local: "/images/hero-site.jpg",
    remote: unsplash("1503387762-592deb58ef4e", 1600),
    alt: "Tower cranes working over a construction site at first light.",
  },
  measuring: {
    local: "/images/measuring.jpg",
    remote: unsplash("1504307651254-35680f356dfd", 1600),
    alt: "A site engineer checking drawings against the work in progress.",
  },
  boardroom: {
    local: "/images/boardroom.jpg",
    remote: unsplash("1454165804606-c3d57bc86b40", 1600),
    alt: "Cost and programme figures reviewed around a table.",
  },
  team: {
    local: "/images/team.jpg",
    remote: unsplash("1521737604893-d14cc237f11d", 1600),
    alt: "The consultancy team at work in the Utako office.",
  },
  office: {
    local: "/images/office.jpg",
    remote: unsplash("1497366754035-f200968a6e72", 1600),
    alt: "The Samprec office in Utako, Abuja.",
  },

  /* ------------------------------------------------------------ projects -- */
  projectLimi: {
    local: "/images/project-limi-hospital.jpg",
    remote: unsplash("1486304873000-235643847519", 1600),
    alt: "A multi-storey hospital building in Abuja's Central Business District.",
  },
  projectAddress: {
    local: "/images/project-the-address-hotel.jpg",
    remote: unsplash("1566073771259-6a8506099945", 1600),
    alt: "The facade of a contemporary hotel in Maitama, Abuja.",
  },
  projectBiogas: {
    local: "/images/project-biogas-ikoyi.jpg",
    remote: unsplash("1581093588401-fbb62a02f120", 1600),
    alt: "Wastewater treatment plant for an anaerobic baffle reactor installation.",
  },

  /* ------------------------------------------------------------ services -- */
  serviceCost: {
    local: "/images/service-cost.jpg",
    remote: unsplash("1454165833767-9b4a9a1ec4d4", 1400),
    alt: "A bill of quantities being priced against drawings.",
  },
  servicePm: {
    local: "/images/service-project-management.jpg",
    remote: unsplash("1541888946425-d81bb19240f5", 1400),
    alt: "A building rising on programme against the skyline.",
  },
  serviceMe: {
    local: "/images/service-mechanical-electrical.jpg",
    remote: unsplash("1581092160562-40aa08e78837", 1400),
    alt: "Mechanical and electrical plant installed in a building services room.",
  },
  serviceDesign: {
    local: "/images/service-design.jpg",
    remote: unsplash("1503387762-592deb58ef4e", 1400),
    alt: "Architectural and structural drawings coordinated on the desk.",
  },
  servicePpp: {
    local: "/images/service-ppp.jpg",
    remote: unsplash("1486406146926-c627a92ad1ab", 1400),
    alt: "Public infrastructure delivered under a partnership structure.",
  },
  serviceProcurement: {
    local: "/images/service-procurement.jpg",
    remote: unsplash("1581094794329-c8112a89af12", 1400),
    alt: "Tender documents and procurement records under review.",
  },

  /* ------------------------------------------------------------- academy -- */
  academyHero: {
    local: "/images/academy-hero.jpg",
    remote: unsplash("1524178232363-1fb2b075b655", 2000),
    alt: "A training session in progress at the Samprec Academy centre in Jabi.",
  },
  academyClassroom: {
    local: "/images/academy-classroom.jpg",
    remote: unsplash("1519389950473-47ba0277781c", 1600),
    alt: "Participants working through software exercises on laptops.",
  },
  academyCertificate: {
    local: "/images/academy-certification.jpg",
    remote: unsplash("1523050854058-8df90110c9f1", 1400),
    alt: "A professional certification cohort at graduation.",
  },
  academyCorporate: {
    local: "/images/academy-corporate.jpg",
    remote: unsplash("1517245386807-bb43f82c33c4", 1600),
    alt: "An in-house training session delivered at a client's office.",
  },

  /* ------------------------------------------------------------ digitals -- */
  digitalsHero: {
    local: "/images/digitals-hero.jpg",
    remote: unsplash("1518770660439-4636190af475", 2000),
    alt: "Construction data and models reviewed on screen.",
  },
  digitalsBim: {
    local: "/images/digitals-bim.jpg",
    remote: unsplash("1581092918056-0c4c3acd3789", 1600),
    alt: "A federated building model reviewed for clashes before construction.",
  },
  digitalsScan: {
    local: "/images/digitals-pointcloud.jpg",
    remote: unsplash("1590725140246-20acdee442be", 1600),
    alt: "Laser scanning equipment capturing an existing structure.",
  },
  digitalsProcurement: {
    local: "/images/digitals-procurement.jpg",
    remote: unsplash("1450101499163-c8848c66ca85", 1600),
    alt: "A public agency procurement team working on screen.",
  },

  /* ------------------------------------------------------- about / people -- */
  aboutHero: {
    local: "/images/about-hero.jpg",
    remote: unsplash("1431576901776-e539bd916ba2", 2000),
    alt: "A completed building in Abuja photographed from below.",
  },
  leadConsultant: {
    local: "/images/leader-ayodele-faleye.jpg",
    remote: unsplash("1507003211169-0a1dd7228f2d", 1200),
    alt: "Ayodele Faleye, Lead Consultant, Samprec Consultants Limited.",
  },
  abuja: {
    local: "/images/abuja.jpg",
    remote: unsplash("1612810806695-30f7a8258391", 1800),
    alt: "The Abuja skyline.",
  },

  /* ------------------------------------------------------------- contact -- */
  contactHero: {
    local: "/images/contact-hero.jpg",
    remote: unsplash("1497366811353-6870744d04b2", 1800),
    alt: "The reception area at the Samprec office.",
  },

  /* ------------------------------------------------------------ insights -- */
  insightEconomics: {
    local: "/images/insight-economics.jpg",
    remote: unsplash("1611974789855-9c2a0a7236a3", 1400),
    alt: "Cost figures and currency movements reviewed on a budget.",
  },
  insightPpp: {
    local: "/images/insight-ppp.jpg",
    remote: unsplash("1517048676732-d65bc937f952", 1400),
    alt: "A public-private partnership negotiation in session.",
  },
  insightApprovals: {
    local: "/images/insight-approvals.jpg",
    remote: unsplash("1450101499163-c8848c66ca85", 1400),
    alt: "Approval documentation prepared for submission.",
  },
} satisfies Record<string, ImageSlot>;

export type ImageKey = keyof typeof imagery;

/** Map a project slug to its photograph. */
export const projectImage: Record<string, ImageKey> = {
  "limi-hospital-cbd-abuja": "projectLimi",
  "the-address-hotel-maitama": "projectAddress",
  "biogas-ikoyi-correctional-facility": "projectBiogas",
};

/** Map a service id to its photograph. */
export const serviceImage: Record<string, ImageKey> = {
  "quantity-surveying": "serviceCost",
  "project-management": "servicePm",
  "mechanical-electrical": "serviceMe",
  "design-management": "serviceDesign",
  "ppp-advisory": "servicePpp",
  "procurement-facility": "serviceProcurement",
};

/** Map an article slug to its photograph. */
export const articleImage: Record<string, ImageKey> = {
  "naira-volatility-and-construction-budgets": "insightEconomics",
  "why-ppps-succeed-or-stall": "insightPpp",
  "navigating-building-approvals-in-abuja": "insightApprovals",
};

/** Map a digital solution slug to its photograph. */
export const solutionImage: Record<string, ImageKey> = {
  "bespoke-erp": "digitalsHero",
  "mda-e-procurement": "digitalsProcurement",
  "bim-workflows": "digitalsBim",
  "point-cloud-surveying": "digitalsScan",
  "digital-transformation": "digitalsHero",
};
