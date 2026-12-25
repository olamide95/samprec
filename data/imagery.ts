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

const unsplash = (id: string, w = 2000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

export const imagery = {
  /* ---------------------------------------------------------------- home -- */
  heroTower: {
    // The original home-page building (restored at the client's request).
    local: "/images/hero-tower.jpg",
    remote: unsplash("1486406146926-c627a92ad1ab", 2400),
    alt: "High-rise towers seen from street level against an open sky.",
    focal: "50% 42%",
  },
  projectsHero: {
    local: "/images/projects-hero.jpg",
    remote: unsplash("1541888946425-d81bb19240f5", 2400),
    alt: "A project team reviewing works on a large construction site.",
    focal: "50% 55%",
  },
  servicesHero: {
    local: "/images/services-hero.jpg",
    remote: unsplash("1503387762-592deb58ef4e", 2400),
    alt: "Drawings and measurements checked on the desk.",
  },
  ctaInfra: {
    local: "/images/cta-infrastructure.jpg",
    remote: unsplash("1496055401924-5e7fdc885742", 2400),
    alt: "A highway interchange seen from the air.",
  },
  heroSecondary: {
    local: "/photos/hero-secondary.jpg",
    alt: "DBN headquarters under construction, Abuja — aerial view.",
  },
  measuring: {
    local: "/photos/measuring.jpg",
    alt: "Frame and slab works under Samprec supervision.",
  },
  boardroom: {
    local: "/photos/boardroom.jpg",
    alt: "A Samprec working session with client teams.",
  },
  team: {
    local: "/photos/team.jpg",
    alt: "A Samprec facilitator opening a public procurement training course.",
    focal: "45% 40%",
  },
  office: {
    local: "/photos/office.jpg",
    alt: "A Samprec session in progress.",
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
    alt: "Biogas digester at the Ikoyi custodial centre, Lagos.",
  },

  /* ------------------------------------------------------------ services -- */
  serviceCost: {
    local: "/photos/service-cost.jpg",
    alt: "The Address Hotel, Abuja — delivered within the cost plan.",
  },
  servicePm: {
    local: "/photos/service-pm.jpg",
    alt: "The Limi Hospital building, Abuja.",
  },
  serviceMe: {
    local: "/photos/service-me.jpg",
    alt: "Fitted-out suite with completed building services.",
  },
  serviceDesign: {
    local: "/photos/service-design.jpg",
    alt: "Design for the Oki-Oziengbe administrative and laboratory building.",
  },
  servicePpp: {
    local: "/photos/service-ppp.jpg",
    alt: "DoubleTree by Hilton, Minna.",
  },
  serviceProcurement: {
    local: "/photos/service-procurement.jpg",
    alt: "Group work during a Samprec procurement course.",
  },

  /* ------------------------------------------------------------- academy -- */
  academyHero: {
    // Home-page carousel image (restored). The Academy page shows real Samprec training photos.
    local: "/images/academy-hero.jpg",
    remote: unsplash("1524178232363-1fb2b075b655", 2000),
    alt: "A training session in progress.",
  },
  academyClassroom: {
    local: "/photos/academy-classroom.jpg",
    alt: "Officers in a Samprec Academy training session.",
  },
  academyCertificate: {
    local: "/photos/academy-certificate.jpg",
    alt: "Participants receiving Samprec Academy certificates.",
  },
  academyCorporate: {
    local: "/photos/academy-corporate.jpg",
    alt: "A corporate training cohort with Samprec Academy.",
  },

  /* ------------------------------------------------------------ digitals -- */
  digitalsHero: {
    // Restored original image for the software slide and Digitals pages.
    local: "/images/digitals-hero.jpg",
    remote: unsplash("1518770660439-4636190af475", 2000),
    alt: "Close-up of electronics — the hardware behind construction software.",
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
    local: "/images/about-hero.jpg",
    remote: unsplash("1431576901776-e539bd916ba2", 2400),
    alt: "Glass towers seen from below.",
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
    alt: "Interior of The Address Hotel, Abuja.",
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
