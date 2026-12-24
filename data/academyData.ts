/* ============================================================================
 * Samprec Academy — courses, learning paths, cohorts and FAQs
 * ----------------------------------------------------------------------------
 * Optional fields (duration, mode, feeNaira) appear in the UI only when set.
 * Setting feeNaira AND NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY turns on online payment
 * for that course in the enrolment wizard.
 * ========================================================================== */

export type CourseCategory =
  | "Professional Certification"
  | "Project Controls & Software"
  | "Digital Construction"
  | "Career & Workplace";

export type Role = "cost" | "pm" | "design" | "graduate" | "leader";
export type Goal = "certification" | "software" | "digital" | "foundation";
export type Level = "Foundation" | "Intermediate" | "Advanced";

export interface CourseModule {
  title: string;
  points: string[];
}

export interface Course {
  slug: string;
  code: string;
  title: string;
  category: CourseCategory;
  level: Level;
  summary: string;
  description: string;
  outcomes: string[];
  modules: CourseModule[];
  audience: string;
  prerequisites: string;
  certification?: string;
  roles: Role[];
  goals: Goal[];
  /** Optional — fill in when confirmed. */
  duration?: string;
  mode?: string;
  feeNaira?: number;
  /** Prices for other countries, set in the dashboard (Courses › Pricing). */
  prices?: { country: string; currency: string; amount: number }[];
  /** True when the outline is still being finalised. */
  outlinePending?: boolean;
}

export interface Cohort {
  id: string;
  courseSlug: string;
  startDate: string; // ISO yyyy-mm-dd
  endDate?: string;
  mode: "Classroom (Jabi)" | "Virtual" | "Blended";
  seats?: number;
  status: "Open" | "Few seats" | "Full";
}

export interface LearningPath {
  id: string;
  title: string;
  summary: string;
  outcome: string;
  steps: string[]; // course slugs in order
}

export const courseCategories: CourseCategory[] = [
  "Professional Certification",
  "Project Controls & Software",
  "Digital Construction",
  "Career & Workplace",
];

export const courses: Course[] = [
  {
    "slug": "pmp-exam-preparation",
    "code": "PMP",
    "title": "Project Management Professional (PMP)",
    "category": "Professional Certification",
    "level": "Advanced",
    "summary": "Prepares you to sit — and pass — PMI's globally recognised PMP certification exam.",
    "description": "Fully updated for the current PMP exam. The course covers PMBOK 7 and PMBOK 6, agile and Scrum, and PMI's Exam Content Outline, step by step and in plain language, with practice tests, quizzes and a certificate of completion. It is also good preparation for the CAPM exam, and for becoming a better project manager.",
    "outcomes": [
      "Cover predictive, hybrid and agile project management as set out in the Exam Content Outline",
      "Learn the PMBOK 7 performance domains, process groups and knowledge areas",
      "Earn the 35 PDU / contact-hour certificate needed for the PMP application",
      "Practise with over 300 realistic exam questions and quizzes",
      "Master PMP maths with worked explanations for every topic",
      "Go into the exam ready to pass on your first attempt"
    ],
    "modules": [
      {
        "title": "Exam orientation",
        "points": [
          "Eligibility and the PMI application",
          "The Exam Content Outline and question styles",
          "Your study plan"
        ]
      },
      {
        "title": "PMBOK in detail",
        "points": [
          "Domains, process groups and knowledge areas",
          "The 49 PMBOK processes",
          "PMBOK 7 performance domains"
        ]
      },
      {
        "title": "Agile project management",
        "points": [
          "Agile and Scrum principles",
          "Adaptive planning",
          "Hybrid delivery"
        ]
      },
      {
        "title": "PMP maths",
        "points": [
          "Earned value",
          "Schedule and cost calculations",
          "Worked examples for every topic"
        ]
      },
      {
        "title": "Exam practice",
        "points": [
          "300+ practice questions and quizzes",
          "Full-length mock exams",
          "Exam-day strategy"
        ]
      }
    ],
    "audience": "Project managers, team leads and construction professionals preparing for the PMP — or the CAPM — exam.",
    "prerequisites": "Project experience meeting PMI's eligibility requirements for the PMP.",
    "certification": "35 PDU / contact-hour certificate; prepares candidates for the PMI PMP® and CAPM® exams.",
    "roles": [
      "pm",
      "leader",
      "cost"
    ],
    "goals": [
      "certification"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "rics-apc-coaching",
    "code": "MRICS",
    "title": "MRICS Coaching",
    "category": "Professional Certification",
    "level": "Advanced",
    "summary": "Coaching through the RICS Assessment of Professional Competence to AssocRICS or MRICS.",
    "description": "Prepares candidates for chartered membership of the Royal Institution of Chartered Surveyors (UK), across pathways such as Quantity Surveying and Construction, Building Surveying, Commercial Real Estate, Property Finance and Investment, and Infrastructure. Our coaches are chartered surveyors practising in different markets, and they take you through the qualification process from start to finish — with the professionalism and ethics the RICS Charter stands for.",
    "outcomes": [
      "Present your experience against the technical and mandatory competencies in the right order",
      "Get your Summary of Experience and case study quality-checked",
      "Rehearse in two mock interviews set up like the final assessment",
      "Plan the CPD the APC guide requires",
      "Prepare for the preliminary assessment and final interview",
      "Work towards AssocRICS or MRICS — APC, Senior Professional or Academic route"
    ],
    "modules": [
      {
        "title": "Pathways and routes",
        "points": [
          "Choosing your RICS pathway",
          "APC, Senior Professional and Academic routes",
          "Optional chartered designations"
        ]
      },
      {
        "title": "Competencies",
        "points": [
          "Technical and mandatory competencies",
          "Articulating your experience",
          "Ethics and professionalism"
        ]
      },
      {
        "title": "Submission",
        "points": [
          "Summary of Experience review",
          "Case study review",
          "CPD record"
        ]
      },
      {
        "title": "Assessment",
        "points": [
          "Two mock interviews",
          "Preliminary assessment support",
          "Final interview preparation"
        ]
      }
    ],
    "audience": "Quantity surveyors, estate and land surveyors, property consultants, engineers and architects seeking RICS membership.",
    "prerequisites": "Relevant working experience in construction, property or real estate.",
    "certification": "Prepares candidates for the RICS APC (AssocRICS / MRICS).",
    "roles": [
      "cost"
    ],
    "goals": [
      "certification"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "oracle-primavera-p6",
    "code": "P6",
    "title": "Oracle Primavera P6",
    "category": "Project Controls & Software",
    "level": "Intermediate",
    "summary": "Practitioner-led planning, scheduling and project control with Primavera P6.",
    "description": "Primavera P6 is the planning platform used on major construction, infrastructure, oil and gas, and public-sector programmes — but it is only as good as the planner using it. Taught by engineering and construction professionals rather than generic software trainers, this course combines sound planning principles, industry practice and P6 functionality, using case studies from live projects, so you leave able to produce reliable, defensible, management-ready schedules.",
    "outcomes": [
      "Apply professional planning and scheduling principles in Primavera P6",
      "Turn drawings, specifications and scopes into executable plans",
      "Integrate time, cost and resource data",
      "Set baselines and monitor progress against approved plans",
      "Analyse delays, forecast completion and support extension-of-time claims",
      "Produce management-level reports and dashboards"
    ],
    "modules": [
      {
        "title": "Planning principles",
        "points": [
          "Planning logic and best practice",
          "Common planning errors and how to avoid them",
          "Contractor, consultant and client perspectives"
        ]
      },
      {
        "title": "Building the schedule",
        "points": [
          "Structuring the project in P6",
          "Activities, logic and calendars",
          "Translating scope into a plan"
        ]
      },
      {
        "title": "Resources and cost",
        "points": [
          "Resource loading",
          "Cost integration",
          "Using P6 for management decisions"
        ]
      },
      {
        "title": "Control and reporting",
        "points": [
          "Baselines and progress updates",
          "Delay analysis and forecasting",
          "Executive reports and dashboards"
        ]
      }
    ],
    "audience": "Project and programme managers, planners, quantity surveyors, cost engineers, site engineers, claims professionals, PMO staff and public-sector project officers.",
    "prerequisites": "Basic familiarity with construction or project delivery.",
    "roles": [
      "pm",
      "cost",
      "design"
    ],
    "goals": [
      "software"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "bim-essentials",
    "code": "BIM",
    "title": "Building Information Modelling (BIM) Essentials",
    "category": "Digital Construction",
    "level": "Foundation",
    "summary": "A 16-week, modular route into BIM — from management to Revit and Navisworks.",
    "description": "BIM is changing how projects begin, evolve and finish across architecture, engineering, construction and operations, demanding new mindsets, processes and skills to improve efficiency and cost control. The course runs over 16 weeks in four modules: Module One (BIM for Management) is compulsory, and you choose any of Modules Two to Four to suit your discipline.",
    "outcomes": [
      "Understand BIM methodology and its technological capabilities",
      "Plan how an organisation implements BIM",
      "Model, document and present buildings in Revit Architecture",
      "Model and analyse structures in Revit Structure and Robot",
      "Review models, run clash detection and quantify in Navisworks",
      "Collaborate through BIM 360"
    ],
    "modules": [
      {
        "title": "Module One — BIM for Management (compulsory)",
        "points": [
          "Introduction to BIM and its capabilities",
          "Collaborative work and BIM tools",
          "Organisational implementation of BIM"
        ]
      },
      {
        "title": "Module Two — Revit Architecture",
        "points": [
          "Revit fundamentals, templates and standards",
          "Modelling walls, floors, roofs, stairs and railings",
          "Detailing, documentation, presentation and rendering"
        ]
      },
      {
        "title": "Module Three — Revit Structure",
        "points": [
          "Reinforced concrete, steel and composite modelling",
          "Structural loads and steel connections",
          "Robot Structures: model, analyse and design steel"
        ]
      },
      {
        "title": "Module Four — Navisworks / BIM 360",
        "points": [
          "3D model review, animation and TimeLiner",
          "Clash Detective and quantification",
          "BIM 360 Docs, Coordinate, Cost and Build"
        ]
      }
    ],
    "audience": "Construction and engineering professionals, public and private sector practitioners moving into digital construction, lecturers, NGO project staff and NYSC members.",
    "prerequisites": "None for Module One. Revit modules suit those with design or engineering backgrounds.",
    "roles": [
      "design",
      "cost",
      "pm",
      "graduate"
    ],
    "goals": [
      "digital",
      "software"
    ],
    "duration": "16 weeks (modular)",
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "autodesk-autocad",
    "code": "CAD",
    "title": "Autodesk AutoCAD",
    "category": "Digital Construction",
    "level": "Foundation",
    "summary": "From never having opened AutoCAD to producing precise, print-ready drawings.",
    "description": "AutoCAD is far less intimidating than it looks. Starting from the basics, you work through a series of projects — precision drawing, organising drawings, advanced objects and editing, blocks, layouts, annotation, hatching and dimensions — and finish confident enough to design and document your own work.",
    "outcomes": [
      "Use the core drawing and editing commands",
      "Draw precisely and organise drawings with layers and properties",
      "Create complex objects with advanced editing and blocks",
      "Set up layouts and print to scale",
      "Annotate drawings with text, hatching and dimensions"
    ],
    "modules": [
      {
        "title": "Getting started",
        "points": [
          "The AutoCAD interface",
          "Basic drawing and editing commands",
          "Project: a simple drawing"
        ]
      },
      {
        "title": "Precision and changes",
        "points": [
          "Drawing precision",
          "Modifying drawings",
          "Project: making your drawing precise"
        ]
      },
      {
        "title": "Organising drawings",
        "points": [
          "Layers and object types",
          "Model and object properties",
          "Project: drawing organisation"
        ]
      },
      {
        "title": "Advanced editing",
        "points": [
          "Advanced editing commands",
          "Inserting blocks",
          "Project: complex objects"
        ]
      },
      {
        "title": "Layouts, printing and annotation",
        "points": [
          "Layouts and printing",
          "Text, hatching and dimensions",
          "Project: annotating and printing"
        ]
      }
    ],
    "audience": "Construction and engineering professionals, students, lecturers, NGO project staff and NYSC members.",
    "prerequisites": "None — no previous AutoCAD experience needed.",
    "roles": [
      "design",
      "graduate"
    ],
    "goals": [
      "software",
      "digital"
    ],
    "mode": "Physical, instructor-led"
  },
  {
    "slug": "autodesk-navisworks",
    "code": "NWD",
    "title": "Autodesk Navisworks",
    "category": "Digital Construction",
    "level": "Intermediate",
    "summary": "Combine models from every discipline for review, clash detection, 4D/5D simulation and take-off.",
    "description": "Learn the best ways to bring 3D geometry from different disciplines into one scene for effective model reviews. Hands-on, you will review and mark up models, run clash tests, link schedules to build 4D construction simulations, create interactive animations with Animator and Scripter, and take quantities off the model.",
    "outcomes": [
      "Manage federated 3D construction models for effective review",
      "Use Navisworks analysis and simulation tools",
      "Build 4D and 5D simulations to test construction schedules",
      "Run clash detection to check design integrity",
      "Take off quantities from models for material estimates"
    ],
    "modules": [
      {
        "title": "Model review",
        "points": [
          "Opening and combining models",
          "Review, markup and viewpoints"
        ]
      },
      {
        "title": "Simulation",
        "points": [
          "TimeLiner and 4D/5D simulation",
          "Animator and Scripter"
        ]
      },
      {
        "title": "Coordination and quantities",
        "points": [
          "Clash Detective",
          "Quantification and estimates"
        ]
      }
    ],
    "audience": "Construction and engineering professionals, BIM coordinators, students, lecturers, NGO project staff and NYSC members.",
    "prerequisites": "Familiarity with 3D models or BIM is helpful.",
    "roles": [
      "design",
      "pm",
      "cost"
    ],
    "goals": [
      "software",
      "digital"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "ai-for-construction",
    "code": "AI",
    "title": "AI for Construction Professionals",
    "category": "Digital Construction",
    "level": "Foundation",
    "summary": "Practical uses of AI across the project lifecycle — and how to use them responsibly.",
    "description": "AI is changing how projects are conceived, planned, delivered and managed — from design optimisation and automated take-offs to predictive scheduling, cost forecasting and risk analysis. This course bridges new AI tools and real construction practice, so you use AI to support decisions and productivity, not to replace professional judgement.",
    "outcomes": [
      "Understand how AI is transforming construction worldwide",
      "Identify practical AI use cases across the project lifecycle",
      "Use AI to improve accuracy in cost, time and risk management",
      "Integrate AI tools into existing workflows",
      "Check AI outputs critically with professional judgement",
      "Prepare yourself and your organisation for digital transformation"
    ],
    "modules": [
      {
        "title": "AI foundations",
        "points": [
          "Core concepts and terminology",
          "Applications across design, cost, planning and site"
        ]
      },
      {
        "title": "Cost and quantities",
        "points": [
          "AI for take-offs and estimating",
          "Cost forecasting"
        ]
      },
      {
        "title": "Planning and risk",
        "points": [
          "AI-assisted scheduling and delay prediction",
          "Risk and scenario analysis"
        ]
      },
      {
        "title": "Responsible adoption",
        "points": [
          "Data quality, ethics and limitations",
          "Validating AI outputs",
          "Case studies of successful adoption"
        ]
      }
    ],
    "audience": "Project managers, quantity surveyors, architects, engineers, site managers, claims and PMO professionals, and executives weighing AI adoption.",
    "prerequisites": "None.",
    "roles": [
      "cost",
      "pm",
      "design",
      "graduate",
      "leader"
    ],
    "goals": [
      "digital"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "pmbp",
    "code": "PMBP",
    "title": "Procurement Management Best Practice (PMBP)",
    "category": "Professional Certification",
    "level": "Intermediate",
    "summary": "Public procurement under the Public Procurement Act 2007 — planning, bidding, evaluation and contract management.",
    "description": "Public procurement of goods, works and services can transform economies — and the Public Procurement Act (2007) was enacted to bring transparency, accountability and value for money. Yet many ministries, departments and agencies still lack practitioners who can run procurement confidently. This course is built for public procurement practitioners who want to work more efficiently and effectively.",
    "outcomes": [
      "Run the public procurement process in line with the PPA 2007",
      "Prepare procurement plans and standard bidding documents",
      "Manage bid advertisement, submission, opening and evaluation",
      "Apply procurement methods, approval thresholds and prior-review rules",
      "Administer contracts, records and complaints procedures",
      "Manage risk in procurement"
    ],
    "modules": [
      {
        "title": "The legal framework",
        "points": [
          "Overview of the Public Procurement Act 2007",
          "Procurement regulations for goods and works",
          "Procurement procedure manual"
        ]
      },
      {
        "title": "Planning and documents",
        "points": [
          "Procurement planning",
          "Standard bidding documents and RFPs",
          "Consultancy services procurement"
        ]
      },
      {
        "title": "Bidding and evaluation",
        "points": [
          "Advertising for bids",
          "Bid collection, submission and opening",
          "Bid evaluation"
        ]
      },
      {
        "title": "Methods and approvals",
        "points": [
          "Procurement methods and approval thresholds",
          "Goods, services and works",
          "Prior review and the certificate of no objection"
        ]
      },
      {
        "title": "After award",
        "points": [
          "Contract administration and management",
          "Complaints and administrative review",
          "Records and risk management"
        ]
      }
    ],
    "audience": "Procurement officers, construction and engineering professionals, civil servants converting to the procurement cadre, firms that serve government, NGO project staff and NYSC members.",
    "prerequisites": "None.",
    "roles": [
      "pm",
      "leader"
    ],
    "goals": [
      "certification"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "lsyp",
    "code": "LSYP",
    "title": "Leadership Skills for Young Professionals (LSYP)",
    "category": "Career & Workplace",
    "level": "Foundation",
    "summary": "Communication, mentorship and influence for young professionals moving up fast.",
    "description": "Leadership is the ability to guide, motivate and direct a team — through negotiation, resilience, communication, problem solving, critical thinking and interpersonal skill. You will explore the leading leadership theories (transformational, contingency, behavioural and transactional) and learn how to apply them with your team and with senior executives.",
    "outcomes": [
      "Move up quickly as a young professional",
      "Lead through communication and storytelling",
      "Find mentors and make the most of mentorship",
      "Turn good ideas into results across the organisation",
      "Help your organisation become more agile, responsive and creative"
    ],
    "modules": [
      {
        "title": "Leadership foundations",
        "points": [
          "Leadership styles and theories",
          "What makes a leader"
        ]
      },
      {
        "title": "Influence",
        "points": [
          "Communication and storytelling",
          "Mentors and mentorship"
        ]
      },
      {
        "title": "Making things happen",
        "points": [
          "Innovating and executing ideas",
          "Working in networks and small, agile teams"
        ]
      }
    ],
    "audience": "Young professionals, volunteers, young business owners, NYSC members and students.",
    "prerequisites": "None.",
    "roles": [
      "graduate"
    ],
    "goals": [
      "foundation"
    ],
    "mode": "Virtual, instructor-led"
  },
  {
    "slug": "microsoft-office-essentials",
    "code": "MOE",
    "title": "Microsoft Office Essentials (MOE)",
    "category": "Career & Workplace",
    "level": "Foundation",
    "summary": "Train in any two of Excel, Word, Access and PowerPoint — plus Outlook for email and calendars.",
    "description": "Managing and presenting information for reports needs confident use of the right software. You choose any two of Microsoft Excel, Word, Access and PowerPoint, and learn Outlook for email, filing and calendars — whether you are just starting out or already have some experience.",
    "outcomes": [
      "Understand how the Microsoft Office packages work",
      "Work productively in your two chosen applications",
      "Send, reply to, forward and attach files to email in Outlook",
      "Organise email with a filing system",
      "Schedule appointments and meetings and invite others"
    ],
    "modules": [
      {
        "title": "Your two applications",
        "points": [
          "Choose two of Excel, Word, Access and PowerPoint",
          "Hands-on practice for reports and presentations"
        ]
      },
      {
        "title": "Outlook email",
        "points": [
          "Reading, replying, forwarding, CC and BCC",
          "Attachments, spell check and signatures",
          "Filing and organising email"
        ]
      },
      {
        "title": "Outlook calendar",
        "points": [
          "Appointments and meetings",
          "Inviting others"
        ]
      }
    ],
    "audience": "Young professionals, business owners, NYSC members and students.",
    "prerequisites": "None.",
    "roles": [
      "graduate",
      "cost",
      "pm"
    ],
    "goals": [
      "foundation",
      "software"
    ],
    "mode": "Virtual, instructor-led"
  },
];

export const learningPaths: LearningPath[] = [
  {
    id: "chartered-surveyor",
    title: "Chartered Surveyor Track",
    summary: "From strong fundamentals to chartered membership.",
    outcome: "Ready for the RICS APC final assessment",
    steps: ["microsoft-office-essentials", "bim-essentials", "rics-apc-coaching"],
  },
  {
    id: "project-controls",
    title: "Project Controls Track",
    summary: "Plan it, control it, then certify it.",
    outcome: "P6-proficient and PMP exam-ready",
    steps: ["microsoft-office-essentials", "oracle-primavera-p6", "pmp-exam-preparation"],
  },
  {
    id: "digital-construction",
    title: "Digital Construction Track",
    summary: "Draw, model, coordinate — then automate.",
    outcome: "A BIM-literate, AI-enabled practitioner",
    steps: ["autodesk-autocad", "bim-essentials", "autodesk-navisworks", "ai-for-construction"],
  },
];

/**
 * Published cohorts. Leave empty until dates are confirmed — the schedule page
 * and enrolment wizard switch to "register interest" mode automatically.
 */
/**
 * Published intakes. Add, edit or remove a row and the schedule page, the
 * course pages and the enrolment wizard all update together.
 */
export const cohorts: Cohort[] = [
  { id: "COH-41", courseSlug: "pmp-exam-preparation", startDate: "2027-01-12", endDate: "2027-02-20", mode: "Blended", seats: 24, status: "Few seats" },
  { id: "COH-42", courseSlug: "oracle-primavera-p6", startDate: "2027-01-19", endDate: "2027-02-09", mode: "Classroom (Jabi)", seats: 18, status: "Full" },
  { id: "COH-43", courseSlug: "bim-essentials", startDate: "2027-02-02", endDate: "2027-03-09", mode: "Blended", seats: 20, status: "Open" },
  { id: "COH-44", courseSlug: "rics-apc-coaching", startDate: "2027-02-16", endDate: "2027-05-18", mode: "Virtual", seats: 30, status: "Open" },
  { id: "COH-45", courseSlug: "microsoft-office-essentials", startDate: "2027-03-02", endDate: "2027-03-20", mode: "Classroom (Jabi)", seats: 20, status: "Open" },
  { id: "COH-46", courseSlug: "pmbp", startDate: "2027-03-16", endDate: "2027-04-13", mode: "Blended", seats: 25, status: "Open" },
  { id: "COH-47", courseSlug: "autodesk-autocad", startDate: "2027-04-06", endDate: "2027-05-04", mode: "Classroom (Jabi)", seats: 16, status: "Open" },
  { id: "COH-48", courseSlug: "ai-for-construction", startDate: "2027-04-20", endDate: "2027-05-11", mode: "Virtual", seats: 40, status: "Open" },
  { id: "COH-49", courseSlug: "lsyp", startDate: "2027-05-11", endDate: "2027-05-29", mode: "Blended", seats: 22, status: "Open" },
];

export const roleOptions: { id: Role; label: string }[] = [
  { id: "cost", label: "Quantity surveyor / cost professional" },
  { id: "pm", label: "Project manager / planner" },
  { id: "design", label: "Architect, engineer or draughtsperson" },
  { id: "graduate", label: "Graduate / early career" },
  { id: "leader", label: "Manager / organisation leader" },
];

export const goalOptions: { id: Goal; label: string }[] = [
  { id: "certification", label: "Earn a professional certification" },
  { id: "software", label: "Master industry software" },
  { id: "digital", label: "Get ahead in digital construction" },
  { id: "foundation", label: "Build strong career foundations" },
];

export const academyFaqs = [
  { q: "Where do classes hold?", a: "Classroom sessions hold at the Samprec Academy office, Plot No 20, I.T. Igbani Street, Jabi District, Abuja. Selected programmes are also delivered virtually or in-house for organisations." },
  { q: "How do I enrol?", a: "Open any course and choose Enrol. Where online payment is enabled you can pay securely by card or bank transfer; otherwise the Academy confirms your seat, cohort date and payment details by email and phone." },
  { q: "Can you train our whole team?", a: "Yes. Corporate and in-house programmes can be scheduled for your organisation, at your premises or ours, and tailored to your projects." },
  { q: "Do I need a laptop?", a: "For software courses (Primavera P6, AutoCAD & Navisworks, Microsoft Office) a laptop is recommended. The Academy will advise on software setup before your cohort starts." },
  { q: "Will I receive a certificate?", a: "Participants who complete a programme receive a Samprec Academy certificate of completion. Certification courses such as PMP and RICS APC prepare you for the awarding body's own assessment." },
];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const formatNaira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** Ranks courses for the course finder. */
export function recommendCourses(
  role: Role | null,
  goal: Goal | null,
  experience: "early" | "mid" | "senior" | null,
  list: Course[] = courses,
) {
  return list
    .map((c) => {
      let score = 0;
      if (role && c.roles.includes(role)) score += 3;
      if (goal && c.goals.includes(goal)) score += 4;
      if (experience === "early" && c.level === "Foundation") score += 2;
      if (experience === "mid" && c.level === "Intermediate") score += 2;
      if (experience === "senior" && c.level === "Advanced") score += 2;
      if (c.outlinePending) score -= 1;
      return { course: c, score };
    })
    .filter((r) => r.score > 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
