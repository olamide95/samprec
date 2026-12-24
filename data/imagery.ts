/* ============================================================================
 * Samprec — photography registry
 * ----------------------------------------------------------------------------
 * ONE place to control every photograph on the site.
 *
 * Every slot points at Samprec's own photographs in /public/photos (taken
 * from samprecconsultants.com and the project portfolio). To change one,
 * replace the file with the same name, or upload an image in the dashboard
 * (an uploaded image always wins). Recommended: 2400px long edge, sRGB.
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

export const imagery = {
  /* ---------------------------------------------------------------- home -- */
  heroTower: {
    local: "/photos/hero-tower.jpg",
    alt: "A Samprec-supervised residential block rising on site.",
    focal: "50% 42%",
  },
  heroSecondary: {
    local: "/photos/hero-secondary.jpg",
    alt: "Tower cranes working over a multi-storey construction site.",
  },
  measuring: {
    local: "/photos/measuring.jpg",
    alt: "Site engineers checking the work in progress.",
  },
  boardroom: {
    local: "/photos/boardroom.jpg",
    alt: "Cost reports and figures reviewed with the client.",
  },
  team: {
    local: "/photos/team.jpg",
    alt: "Samprec engineers reviewing progress on site.",
  },
  office: {
    local: "/photos/office.jpg",
    alt: "Drawings, levels and measuring tools on the quantity surveyor’s desk.",
  },

  /* ------------------------------------------------------------ projects -- */
  projectLimi: {
    local: "/photos/project-limi.jpg",
    alt: "The Limi Hospital, Central Business District, Abuja.",
  },
  projectAddress: {
    local: "/photos/project-address.jpg",
    alt: "The Address Hotel, Maitama, Abuja.",
  },
  projectBiogas: {
    local: "/photos/project-biogas.jpg",
    alt: "Biogas facility at the Ikoyi correctional centre, Lagos.",
  },

  /* ------------------------------------------------------------ services -- */
  serviceCost: {
    local: "/photos/service-cost.jpg",
    alt: "A bill of quantities priced against drawings.",
  },
  servicePm: {
    local: "/photos/service-pm.jpg",
    alt: "Structural frame going up on programme.",
  },
  serviceMe: {
    local: "/photos/service-me.jpg",
    alt: "Electrical materials and fittings for building services.",
  },
  serviceDesign: {
    local: "/photos/service-design.jpg",
    alt: "Design coordination from drawings to building.",
  },
  servicePpp: {
    local: "/photos/service-ppp.jpg",
    alt: "Highway and bridge infrastructure under construction.",
  },
  serviceProcurement: {
    local: "/photos/service-procurement.jpg",
    alt: "Contract drawings and tender documents under review.",
  },

  /* ------------------------------------------------------------- academy -- */
  academyHero: {
    local: "/photos/academy-hero.jpg",
    alt: "Samprec Academy — skills and professional development.",
  },
  academyClassroom: {
    local: "/photos/academy-classroom.jpg",
    alt: "Project management training at Samprec Academy.",
  },
  academyCertificate: {
    local: "/photos/academy-certificate.jpg",
    alt: "A consultant walking clients through a building on site.",
  },
  academyCorporate: {
    local: "/photos/academy-corporate.jpg",
    alt: "Training construction professionals for the site.",
  },

  /* ------------------------------------------------------------ digitals -- */
  digitalsHero: {
    local: "/photos/digitals-hero.jpg",
    alt: "Digital construction — cranes and models across the skyline.",
  },
  digitalsBim: {
    local: "/photos/digitals-bim.jpg",
    alt: "Building drawings coordinated for a digital model.",
  },
  digitalsScan: {
    local: "/photos/digitals-scan.jpg",
    alt: "A site captured for digital construction.",
  },
  digitalsProcurement: {
    local: "/photos/digitals-procurement.jpg",
    alt: "Digital tools for project and procurement teams.",
  },

  /* ------------------------------------------------------- about / people -- */
  aboutHero: {
    local: "/photos/about-hero.jpg",
    alt: "DBN headquarters under construction, Abuja.",
  },
  leadConsultant: {
    local: "/team/ayodele-faleye.jpg",
    alt: "Ayodele Faleye, Lead Consultant, Samprec Consultants Limited.",
    focal: "50% 30%",
  },
  abuja: {
    local: "/photos/abuja.jpg",
    alt: "DoubleTree by Hilton, Minna.",
  },

  /* ------------------------------------------------------------- contact -- */
  contactHero: {
    local: "/photos/contact-hero.jpg",
    alt: "Interior finishing at The Address Hotel, Abuja.",
  },

  /* ------------------------------------------------------------ insights -- */
  insightEconomics: {
    local: "/photos/insight-economics.jpg",
    alt: "How economic fluctuations affect construction costs.",
  },
  insightPpp: {
    local: "/photos/insight-ppp.jpg",
    alt: "PPP projects in Nigeria.",
  },
  insightApprovals: {
    local: "/photos/insight-approvals.jpg",
    alt: "Regulatory approvals in construction.",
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
