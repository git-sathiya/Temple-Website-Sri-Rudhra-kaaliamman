# Project Tracker — Sri Ruthra Kaliamman Temple Website

Status of everything needed to go from the current **static UI** to a **complete, running, data-collecting website**.

Last updated: 2026-10-20

Legend: ✅ Done · 🟡 In progress / partial · ⬜ Not started · 🔴 Blocker (nothing works end-to-end without this)

---

## Current state (summary)

- ✅ 5 pages built: `index.html`, `volunteer.html`, `hall-booking.html`, `navarathiri-booking.html`, `bursary-application.html`
- ✅ Styling in `temple.css`
- ✅ Database schema written: `supabase-setup.sql` (4 tables + RLS + storage policies)
- ✅ Operations guide: `RUNBOOK.md`
- 🔴 **Forms are UI-only.** Every form just calls `preventDefault()`, shows a success message, and resets — **no data is saved anywhere**. This is the single biggest gap.

---

## 1. Active Database (NoSQL / document store) 🔴

The RUNBOOK recommends **Supabase (Postgres + JSONB + Storage)** as the "NoSQL-style" document store. Nothing is provisioned yet.

- ⬜ Create Supabase project (Region: **Singapore `ap-southeast-1`**, Free tier)
- ⬜ Store DB password + project ref securely
- ⬜ Run `supabase-setup.sql` in SQL Editor → creates `volunteers`, `hall_bookings`, `navarathiri_bookings`, `bursary_applications`
- ⬜ Verify RLS is active on all 4 tables (public can INSERT only, admin can SELECT)
- ⬜ Create private Storage bucket `temple-attachments` (Public = OFF)
- ⬜ Add bucket policies: public INSERT, authenticated SELECT
- ⬜ Copy `SUPABASE_URL` + `SUPABASE_ANON_KEY` for the frontend

> Note: Firebase Firestore / MongoDB Atlas are alternatives in the RUNBOOK if a true native NoSQL store is preferred. Pick **one** before wiring forms.

---

## 2. Connect Forms to the Database 🔴 (makes the site actually work)

None of these are wired yet — each is currently a fake submit.

- ⬜ Add Supabase JS SDK (`@supabase/supabase-js@2`) + `createClient` to each form page
- ⬜ **volunteer.html** — insert into `volunteers` on submit (no file uploads)
- ⬜ **hall-booking.html** — insert into `hall_bookings`
- ⬜ **navarathiri-booking.html** — upload sample media to bucket, insert into `navarathiri_bookings`
- ⬜ **bursary-application.html** — upload 8 document fields to bucket, insert into `bursary_applications` with file paths
- ⬜ Verify each HTML field name maps to a real DB column
- ⬜ Real success/error handling (replace the hardcoded success message; show failures)
- ⬜ Loading / disabled state on submit button (prevent double-submit)
- ⬜ Client-side validation (NRIC format, required files, file size/type limits)

---

## 3. Admin Access (so collected data is usable) ⬜

RLS blocks public reads — an admin path is required to actually see submissions.

- ⬜ Create admin user(s) via Supabase Auth
- ⬜ Admin view to list/filter/download submissions (Supabase dashboard is enough to start)
- ⬜ CSV / Excel export of applications
- ⬜ Signed-URL download flow for private attachments
- ⬜ (Optional) Simple admin login page instead of using the Supabase dashboard

---

## 4. Secrets & Configuration ⬜

- ⬜ Decide where keys live (anon key is public-safe; never expose service_role key)
- ⬜ Single config block / `config.js` shared across pages (avoid copy-pasting keys 4×)
- ⬜ Confirm `.gitignore` excludes any file holding secrets
- ⬜ Restrict Supabase project to needed origins once the domain is known

---

## 5. Deployment ⬜

- ⬜ Push repo to GitHub
- ⬜ Connect to **Cloudflare Pages** (or Vercel/Netlify) — Build command: *(blank)*, Output dir: `.`
- ⬜ Confirm live `*.pages.dev` URL works and forms submit to Supabase in production
- ⬜ Custom domain + DNS CNAME (e.g. `www.ruthrakali.org.sg`)
- ⬜ Verify SSL / HTTPS

---

## 6. Compliance, QA & Polish ⬜

- ⬜ PDPA: privacy notice / consent checkbox on forms collecting NRIC & income docs
- ⬜ Data retention policy for sensitive documents
- ⬜ Test all forms end-to-end on mobile + desktop (Chrome, Safari)
- ⬜ Spam protection (honeypot field or Cloudflare Turnstile)
- ⬜ Accessibility pass (labels, keyboard nav, contrast)
- ⬜ Favicon, meta/OG tags, page titles
- ⬜ 404 page
- ⬜ Email notification to temple admin on new submission (optional — Supabase Edge Function / webhook)

---

## Critical path to a "complete running website"

1. **Provision Supabase** (Section 1) 🔴
2. **Wire the 4 forms to insert + upload** (Section 2) 🔴
3. **Set up admin read/export** (Section 3)
4. **Deploy to Cloudflare Pages + domain** (Section 5)
5. PDPA consent + QA (Section 6)

Everything else is enhancement. Sections 1 and 2 are what currently stand between "looks done" and "actually works."
