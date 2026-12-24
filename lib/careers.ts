/* ============================================================================
 * How an application's internal status is shown to the applicant — on their
 * careers profile and in the status emails.
 * ========================================================================== */

const SUBMITTED = { label: "Submitted", step: 0, text: "We have received your application and our people team will review it shortly." };

export const APPLICANT_STATUS: Record<string, { label: string; step: number; text: string }> = {
  New: SUBMITTED,
  Submitted: SUBMITTED,
  "Long listed": { label: "Long listed — meets requirements", step: 1, text: "Your application meets the requirements for the role and has been long listed. We are now comparing applications in detail." },
  Shortlisted: { label: "Shortlisted", step: 2, text: "Good news — your application has been shortlisted. We will be in touch about the next stage." },
  "Written test / Assessment": { label: "Written test / assessment", step: 3, text: "You have been invited to a written test or assessment. We will send you the date, time and format separately." },
  Interview: { label: "Interview", step: 4, text: "We would like to meet you. A member of our team will contact you to arrange an interview." },
  Offer: { label: "Offer", step: 5, text: "We are pleased to let you know that we intend to make you an offer. You will receive the details separately." },
  Hired: { label: "Successful", step: 6, text: "Congratulations and welcome to Samprec. We look forward to working with you." },
  "Talent pool": { label: "Kept in our talent pool", step: 6, text: "There isn't a matching role right now, but we have kept your profile in our talent pool for upcoming engagements." },
  Declined: { label: "Not progressed", step: 6, text: "Thank you for your interest in Samprec. After careful review we will not be taking your application further on this occasion. We wish you every success." },
};

/** Internal statuses in pipeline order, as HR picks them in the dashboard. */
export const APPLICATION_STATUSES = ["Submitted", "Long listed", "Shortlisted", "Written test / Assessment", "Interview", "Offer", "Hired", "Talent pool", "Declined"] as const;

export const APPLICANT_STEPS = ["Submitted", "Long listed", "Shortlisted", "Written test", "Interview", "Offer", "Decision"] as const;

export const statusFor = (status: unknown) =>
  APPLICANT_STATUS[String(status)] ?? { label: String(status || "Submitted"), step: 0, text: "The status of your application has changed." };

export const DISCIPLINES = ["Quantity Surveying", "Project Management", "M&E Cost Management", "Contracts & Procurement", "Architecture", "Civil / Structural", "Site Supervision", "BIM / Digital", "Training & Facilitation", "Finance & Administration", "Other"];
export const EXPERIENCE = ["Graduate / NYSC", "1–2 years", "3–5 years", "6–10 years", "10+ years"];
export const AVAILABILITY = ["Permanent", "Project-based", "Either"];
