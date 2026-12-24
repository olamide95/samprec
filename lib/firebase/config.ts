/**
 * Firebase web configuration for the Samprec project.
 *
 * These values are public identifiers (they ship to every browser); access is
 * governed by firestore.rules and storage.rules, not by hiding this object.
 * Override any of them per-environment with NEXT_PUBLIC_FIREBASE_* variables.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyD2PP6pAfTLyXOabMt8B7IJ3FqoRO6Q9Ac",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "edumentor-401e3.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "edumentor-401e3",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "edumentor-401e3.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "612469876248",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:612469876248:web:b583f2c46c72dc05f2856d",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-J5482ZS5Z1",
};

/** Firestore collection names — one place, used by the site, dashboard and rules. */
export const COL = {
  // published website content
  slides: "slides",
  projects: "projects",
  testimonials: "testimonials",
  clients: "clients",
  insights: "insights",
  comments: "comments",
  team: "team",
  jobs: "jobs",
  courses: "courses",
  cohorts: "cohorts",
  solutions: "solutions",
  settings: "settings",
  // inbound from the website
  enquiries: "enquiries",
  enrolments: "enrolments",
  briefs: "briefs",
  applications: "applications",
  subscribers: "subscribers",
  // internal operations
  staff: "staff",
  engagements: "engagements",
  assignments: "assignments",
  tasks: "tasks",
  users: "users",
  activity: "activity",
} as const;
