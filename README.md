# Samprec Consultants — samprecconsultants.com

The firm's website and its **practice console** (staff dashboard), one Next.js app on Firebase.

- **Website** — consultancy, Samprec Digitals and Samprec Academy. Every project, insight, testimonial, client, team profile, job opening, course, cohort, solution and home-page slide is published from the dashboard.
- **Dashboard** (`/dashboard`) — engagements, people (permanent, temporary, contract, NYSC), project staffing, tasks, calendar, the website inbox (enquiries, enrolments, Digitals leads, job applications, subscribers), and publishing for the whole site.

**Stack:** Next.js 15 (App Router, server rendering + 60-second cache) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Firebase (Auth, Firestore, Storage, Analytics) · self-hosted Newsreader + Hanken Grotesk.

---

## 1. Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

The Firebase project `edumentor-401e3` is already wired in (`lib/firebase/config.ts`). Override with `NEXT_PUBLIC_FIREBASE_*` variables (see `.env.example`) to use another project.

## 2. One-time Firebase setup (10 minutes)

In the [Firebase console](https://console.firebase.google.com/project/edumentor-401e3):

1. **Authentication → Sign-in method →** enable **Email/Password**.
2. **Firestore Database →** create the database (production mode).
3. **Storage →** get started.
4. Deploy the security rules from this folder:
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
5. **Authentication → Settings → Authorised domains →** add `samprecconsultants.com` (and your preview domain).

### Create the administrator

Open `/dashboard/login` → **Request access**. **The very first account ever created becomes the administrator** (enforced in `firestore.rules` via `system/bootstrap`). Do this straight after deploying the rules. Everyone after that signs up the same way and waits as *pending* until the admin gives them a role in **Settings → Users & roles**.

| Role | Can do |
|---|---|
| Administrator | Everything, including roles |
| Website editor | Publish projects, insights, testimonials, clients, team, careers, home carousel, solutions, courses |
| Operations manager | Engagements, people, temporary staff, assignments, tasks, inbox |
| Academy coordinator | Courses, cohorts, enrolments |
| HR & people manager | Careers and applicants, HR policies & SOPs, staff training, reviews and supervisors |
| Viewer | Read everything, change nothing |
| Staff member | Their own workspace only: documents, training, their reviews, their team if they supervise |

### Put the website on the dashboard

**Dashboard → Settings → Site settings → Import starter content.** This copies the site's current projects, insights, courses, cohorts, solutions, clients, team profile and carousel slides into Firestore. From then on the website shows only what is published in the dashboard. Until you do it, the site shows the built-in starter content so it is never empty.

## 3. Deploy

**Firebase App Hosting** (recommended — same project):
```bash
firebase init apphosting      # connect this GitHub repo, root directory "/"
```
`apphosting.yaml` holds runtime settings. Every push to the main branch deploys.

**Or Vercel:** import the repo, framework Next.js, no settings needed. Add `NEXT_PUBLIC_SITE_URL`.

Publishing from the dashboard calls `/api/revalidate`, so changes appear on the live site immediately; otherwise pages refresh every 60 seconds.

---

## The dashboard

| Area | What it does |
|---|---|
| **Dashboard** | Active engagements and portfolio value, fee income and unpaid invoices, temporary staff on site, contracts ending, team utilisation, next three weeks, inbox trend, latest submissions, setup checklist |
| **Calendar** | Milestones, valuations, task due dates, cohort starts, contract ends, staff roll-offs, job closing dates and Digitals follow-ups — gathered automatically |
| **Inbox** | Enquiries, enrolments, Digitals leads, applications (with CV download), subscribers. Status tabs, owners, notes, email/call/WhatsApp buttons. *Convert to engagement* (enquiries, leads) and *Add to people* (applications → temporary or permanent staff) |
| **Engagements** | The commission register. Each opens a **workspace**: lifecycle stepper, contract/certified/fee/outstanding figures, progress, **project team** (add permanent or temporary people with dates, % time and project rate; release them; see who rolls off), tasks, milestones. *Publish as project* turns an engagement into a draft website project |
| **Staffing board** | Twelve-week timeline of every person's assignments, utilisation, who is available now, who rolls off within 14 days, temporary contracts ending |
| **People** | One register for permanent, temporary, contract, consultant, NYSC and intern staff — rates, capacity, certifications, skills, contract-end warnings |
| **Assignments / Task board** | Bookings list; drag-and-drop kanban |
| **Website** | Home carousel, projects (photo + gallery uploads), testimonials, clients served (logos), insights (Markdown editor with preview and image upload), team profiles, careers |
| **Academy / Digitals** | Courses (a fee enables Paystack), cohorts, solutions |
| **Settings** | Home-page figures, contact & social links, announcement, starter-content import, users & roles, activity log |

Every list has search, filters, sorting, bulk publish/unpublish/delete and CSV export. All data is realtime — a change appears on every open screen.

**Adding a field** is one line in `lib/dashboard/registry.ts`; the form, table, permissions and sidebar follow.

## Website forms

Contact wizard, Academy enrolment/waitlist/corporate, Digitals brief and readiness assessment, newsletter and careers applications all write straight into the dashboard inbox (`lib/submit.ts`). CVs upload to Storage (`applications/`, staff-only). If Firestore is unreachable the visitor's email app opens pre-filled, so nothing is lost. Set `FORMS_WEBHOOK_URL` to also forward submissions elsewhere.

## Photography

Every image resolves in this order: **image uploaded in the dashboard** → your own file in `/public/images` (with `NEXT_PUBLIC_USE_LOCAL_IMAGES=true`) → the stock photograph in `data/imagery.ts`. Replace stock with Samprec's own photographs as soon as possible — real sites, real team. Ayodele Faleye's portrait is at `public/team/ayodele-faleye.jpg`; professional-body logos (RICS, NIQS, QSRBN, PMI, USGBC) are in `public/brand/affiliations/`.

## Design

| Token | Value | Use |
|---|---|---|
| `ink` | `#15130f` | Warm black from the logo — header, dark bands, text |
| `brass` / `copper` | `#9e5b24` / `#b8702f` | The logo mark's copper — accents, buttons, italics |
| `limestone` / `chalk` | `#f6f5f2` / `#fff` | Page and paper |

Display type is **Newsreader** (optical sizes, italic for emphasis — in carousel headlines wrap words in `*asterisks*` to italicise them); text is **Hanken Grotesk**. Motion: full-screen photographic carousel with word-by-word headline rises and a slow push-in on each image, client marquee, figures that count up, a services list that swaps photographs, a draggable projects strip, testimonial carousel, reading progress on articles. `prefers-reduced-motion` turns it all off.

## Structure

```
app/(site)/            public pages
app/dashboard/         console: overview, [collection] lists, engagement workspace, staffing, tasks, calendar, users, settings, login
app/api/               revalidate (publish → live), inquiry (webhook), paystack/verify
components/home/       HeroCarousel, StatsIntro, TrustStrip, ServicesShowcase, ProjectsCarousel, Practices, Testimonials, LeaderSpotlight
components/dashboard/  Shell, Gate, CollectionView, RecordEditor, FormFields, charts, ui kit
lib/content.ts         server reads of published content (Firestore REST + cache, starter-content fallback)
lib/cms/               content types and starter content
lib/dashboard/         auth & roles, realtime data hooks, registry, ops helpers
firestore.rules · storage.rules · firebase.json · apphosting.yaml
```

## Before launch

- Create the admin account, import starter content, then replace stock photographs with your own.
- Publish testimonials only with the client's approval — the section stays hidden until one is published.
- Check the Academy cohort dates and set course fees.
- Review the three starter insights and the home-page figures.

---

## New in this version (December 2026)

**Website**
- **Project portfolio** — five projects from the 2026 portfolio with their photographs (Harvard Continental Hotel, DoubleTree by Hilton Minna, the two Oki-Oziengbe flowstation buildings, DBN headquarters). Project pages now show the **scope of works** and a highlighted **Samprec value addition** section. 13 client logos in the client strip.
  *If the site already reads from the dashboard:* **Dashboard → Settings → Site settings → Load new portfolio** publishes them and hides the three older write-ups.
- **Offices** — Abuja (head office), Indianapolis and Maputo, one tab per country on the Contact page. Add a **contact person** for each office in Site settings. Main email is now **info@samprecconsultants.com** (create that mailbox).
- **"Consultants" is now "Advisory"** in the practice switcher and home page.
- **Careers profile** (`/careers/portal`) — candidates create an account, keep a CV and cover letter on file, apply in one click and follow each application (Received → Shortlisted → Interview → Offer → Decision). Guests can still apply without an account; every application now takes a cover letter (text or file).
- **Academy prices by country** — set prices per country in **Courses → Pricing** (e.g. USD for the United States, MZN for Mozambique, a "Rest of the world" price). Visitors pick their country (first visit guesses it). Paystack charges NGN, USD, GHS, ZAR and KES if those currencies are enabled on your Paystack account; other currencies are enrolled by invoice.

**Dashboard**
- **Roles:** new **HR & people manager** and **Staff member**. Give ordinary employees *Staff member* — they see only **My workspace**. Their sign-in email must match their email in **People**.
- **My workspace** (everyone): HR policies, SOPs and site / QS templates to download (with "I have read it" receipts), internal training with knowledge checks, their own reviews to acknowledge — and **My team** for supervisors.
- **People → Policies & templates** — upload HR policies, standard operating procedures, site management templates, BOQ/valuation templates, forms (PDF, Office, DWG/DXF, MS Project, zip — up to 50 MB).
- **People → Staff training** — internal courses: lesson text, video, downloadable materials, knowledge check, mandatory flag.
- **Supervisors & reviews** — set each person's **Supervisor** in People. Supervisors write performance reviews, monthly check-ins, commendations and corrective actions for their own team (rated on measurement & cost accuracy, timeliness, technical & contract knowledge, client service, teamwork, conduct, initiative). Staff see a review once it is shared, then acknowledge it and respond. **People → Performance overview** shows HR who is overdue a review, follow-ups due, open corrective actions, training and policy completion (CSV export).
- **Applicant status emails** — changing an application's status emails the applicant (untick "Email the applicant" to change it quietly).
- **Insights → Brevo** — tick "Email it to newsletter subscribers" and publishing an article sends it once as a Brevo campaign (it then sits in Brevo › Campaigns). Newsletter sign-ups are added to your Brevo list.
- **Academy → Academy report** — enrolments, conversion, seats, revenue by currency, by course, by country, cohort fill rates for any date range; print to PDF or export CSV.

### Set up after deploying this version

1. **Deploy the security rules** (they now cover HR documents, reviews, training and careers profiles):
   ```bash
   firebase deploy --project edumentor-401e3 --only firestore:rules,storage
   ```
   ⚠️ If the `edumentor-401e3` Firebase project is shared with another app, deploying replaces *all* of its rules — merge them first.
2. **Brevo** — add to the hosting environment (Vercel / App Hosting) and redeploy:
   `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` (a sender verified in Brevo), `BREVO_SENDER_NAME`, `BREVO_LIST_ID`.
   Without them the site still works; applicant emails and newsletter sending show a "Brevo isn't set up" message.
3. **Load the portfolio:** Settings → Site settings → **Load new portfolio**, then add office contact names and **Save settings**.
4. **People:** check each person's email, set their **Supervisor**, then give their account the *Staff member* role in **Users & roles**.
