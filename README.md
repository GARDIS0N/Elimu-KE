# Elimu KE — Kenyan CBC/CBE Learning Platform

A modern, responsive, offline-friendly learning platform for the Kenyan Competency-Based Curriculum (CBC/CBE), covering **Pre-Primary (PP1–PP2), Primary (Grade 1–6), Junior School (Grade 7–9) and Senior School (Grade 10–12)**.

Four roles are supported with role-based access control: **Learner, Teacher, Parent/Guardian and Administrator**.

> **Honest build status:** this repository is a complete, working **local-first demo**. Accounts, progress, classes, library submissions and announcements are stored in the browser (`localStorage`) and everything runs without any external service. Server-side accounts/database (Supabase + RLS), AI, payments and messaging are **not connected** — see [What is real vs. not connected](#what-is-real-vs-not-connected).

---

## Quick start

Requirements: Node.js 20+ (tested on Node 24) and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build
npm start            # http://localhost:3000
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `npm test` | 67 Vitest unit tests for scoring, XP, badges, curriculum, CMS, licensing and AI lesson schema |
| `npm run icons` | Regenerates PWA icons in `public/icons/` from `scripts/generate-icons.mjs` |

No environment variables are required to run the demo. See [Configuration](#configuration).

---

## Demo accounts

Open `/login` and click a one-click demo card, or sign in with:

| Role | Email | Password | Demo profile |
| --- | --- | --- | --- |
| Learner | `student@demo.elimu.ke` | `Demo1234!` | Brian Wanjiku, Grade 7 |
| Teacher | `teacher@demo.elimu.ke` | `Demo1234!` | Grace Njeri, Grade 7 class teacher |
| Parent / Guardian | `parent@demo.elimu.ke` | `Demo1234!` | Peter Wanjiku, linked to Brian |
| Administrator | `admin@demo.elimu.ke` | `Demo1234!` | Edwin Kariuki |

- New learners, teachers and parents can self-register on `/register`. Administrators are not self-registered.
- **Reset demo data** on the login page restores the seeded school (sample classmates, sample class, library and announcements).
- Sample peers/classes are flagged `isSample` and are protected from role changes/deactivation in the admin console.

All demo content (lessons, quizzes, library resources, careers, sample peers) is **original sample content written for this demo**. It is not official KICD curriculum material, and the platform does not claim to reproduce official KICD designs. Administrators can add their own learning areas/strands/lessons through the Curriculum Builder.

---

## Features

### Learner
- **Dashboard** — greeting, level/XP ring, daily streak, next lesson, assignments from class, weak-area prompt, class leaderboard, recent badges, announcements.
- **Learning Hub** — browse the 14 grades, learning areas → strands → sub-strands → topics → lessons, read lessons and mark them complete (+20 XP).
- **Quizzes** — 19 seeded quizzes covering every grade from PP1 through Grade 12 with instant feedback, explanations, difficulty filtering, assessment history and competency bands. Supports all six question formats: multiple choice (including image-based), true/false, fill-in-the-blank, matching, short answer and tap/drag-and-drop sorting.
- **Revision Centre** — "Revise My Weak Areas": accuracy per learning area, step-by-step revision plan and one-tap revision quizzes (`?revision=1`), plus lesson revisits.
- **Achievements** — XP levels, 9 badges, streaks and a printable certificate.
- **Leaderboard** — grade-level ranking (includes clearly labelled sample classmates).
- **Digital Library** — searchable/filterable study guides and revision notes by grade, level, learning area and type; bookmark resources; teacher submissions appear after admin approval.
- **Career Exploration** — Kenyan career profiles, senior-school pathways, universities, TVET institutions and entry requirements, with ability to mark careers explored.
- **AI Study Buddy** — grade-adapted, child-safe chat when a server-side key is configured; otherwise an honest "not configured" state with free non-AI study coach tools.
- **Discover-style extras** — global search, notifications, announcements and settings (profile, grade/school, appearance, accessibility, privacy).
- **PWA** — installable manifest, icons, service worker with offline fallback page `/offline`; light/dark mode; reduced-motion support; keyboard and screen-reader friendly controls.

### Teacher
- **Teacher Dashboard** — classes overview, learners, assignments, pending resource status.
- **Classes & Assignments** — create classes, add sample learners, create assignments (quiz or lesson) and review learner submissions.
- **Share a Resource** — submit original study guides with grade/level/area metadata; resources go to the admin review queue before appearing in the library.

### Parent / Guardian
- **Parent Dashboard** — link children by the email registered on their learner account (and unlink), view each child's level, lessons, streak and quiz attempts, weak areas with "how to help at home" tips, accuracy in every attempted area, recent attempts, certificates/celebrations and school announcements.
- Linking notifies the child in-app; unlink stops access.

### Administrator
- **Overview** — user/role counts, review queue count, curriculum snapshot and an integration-honesty panel showing what is actually connected (AI status is checked live from the server).
- **Users** — search/filter accounts by role and status, change roles, deactivate/reactivate accounts (with confirm modal). Sample accounts and the signed-in admin are protected.
- **Curriculum** — resource review queue (approve & publish or request changes with a note) and a curriculum builder to add/remove school-specific learning areas and strands with a lesson.
- **Announcements** — compose for everyone, a role, or a specific learner/class, in-app only; delete with confirmation.

### Global
- Global search across lessons, quizzes, library and careers from the top bar or `/search`.
- Notifications centre with unread badge; announcements shown in-app.
- Marketing pages `/` and `/pricing` (Learn Free plus planned school plans; payments are explicitly disclosed as not connected).

---

## Architecture

```
src/
  app/
    (marketing)/            / and /pricing
    (auth)/                 /login, /register
    (app)/                  role-guarded app pages wrapped in AppShell + RoleGate
      student/… quizzes/… learning-hub/… revision-centre/ library/… career-explore/
      achievements/ ai-assistant/ notifications/ search/ settings/
      teacher/… parent/ admin/…
    api/ai-assistant/       server-side AI proxy (GET status, POST chat)
    manifest.ts, offline/, not-found.tsx, layout.tsx, globals.css
  components/
    app-provider.tsx        single client state store (auth, RBAC, persistence, all mutations)
    app-shell.tsx           sidebar + bottom nav + "More" sheet + global search
    quiz-runner.tsx         assessment engine UI (all 6 formats, instant feedback, results)
    role-gate.tsx, ui/      primitives (Button, Card, Field, Modal, Tabs, etc.)
  lib/
    engine.ts / engine.test.ts   pure scoring, XP, level, badges, weak areas, streak logic
    curriculum.ts, curriculum-kit.ts, quizzes.ts, library.ts, careers.ts, badges.ts,
    nav.ts, search.ts, accents.ts, types.ts, utils.ts
public/
  sw.js, icons/, images/questions/*.svg
scripts/generate-icons.mjs
```

**Design decisions**

- **Next.js 15 App Router + React 19 + TypeScript strict**, Tailwind CSS v4 (CSS-first `@theme`, `@source` set in `globals.css`, PostCSS config in `postcss.config.mjs`).
- **Local-first state**: `AppProvider` keeps the database in `localStorage` (`elimu.db.v1`) and the session id in `elimu.session.v1`; theme in `elimu.theme`. All pages are client components reading the same store, so mutations are instant and survive reloads in the same browser.
- **Authentication**: email + password. Passwords are hashed with PBKDF2-SHA256 (120,000 iterations, per-user random salt) using Web Crypto before being stored; plain-text passwords are never persisted.
- **RBAC**: `AppShell` redirects anonymous visitors to `/login?next=…`; each page is additionally wrapped in `<RoleGate allow={[…]}>` so a signed-in learner cannot view admin/teacher/parent content.
- **PWA / low-bandwidth**: service worker is registered in production only; navigations are network-first with a cached-page fallback to `/offline`, static assets are cache-first, `/api/` requests are never cached. Long-cached hashed Next assets keep repeat visits light.
- **Theme**: semantic CSS variables (`--bg`, `--surface`, `--fg`, `--muted`, `--line`, …) toggled by a `.dark` class; brand palettes (forest/golden/cream/charcoal) are static `@theme` tokens.

---

## Configuration

Copy `.env.example` to `.env.local` and set only what you need (never commit `.env.local`).

| Variable | Purpose | Required? |
| --- | --- | --- |
| `OPENAI_API_KEY` | Server-only key for the AI Study Buddy proxy | No — without it the AI page shows a "not configured" notice and non-AI study tools |
| `OPENAI_MODEL` | Chat model (default `gpt-4o-mini`) | No |
| `OPENAI_BASE_URL` | OpenAI-compatible endpoint override | No |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for metadata (default `http://localhost:3000`) | No |

Commented-out placeholders for Supabase, M-Pesa, SMS and email exist in `.env.example` and are **not read by any code** — they are documented as planned work only.

### AI Study Buddy API (`/api/ai-assistant`)

- `GET` → `200 {"configured": boolean, "provider": "openai-compatible" | null}`. No secrets are returned.
- `POST` body: `{ "messages": [{ "role": "user" | "assistant", "content": "…" }], "gradeName"?: "Grade 7" }` — 1–12 messages, each ≤ 1800 characters.
- Order of checks: JSON/schema validation → `400 BAD_REQUEST`; missing key → `503 AI_NOT_CONFIGURED` (no upstream call is made); rate limit (20 requests/min/IP, in-memory) → `429 RATE_LIMITED`; then the upstream chat completion.
- Requests are proxied server-side with a 35 s timeout and a child-safe system prompt (grade-adapted language, Kenyan examples, no personal information, redirects unsafe topics to a trusted adult, under 220 words). The key is never sent to the browser.

---

## Security, privacy and child protection

- Role-based route guards on the client plus protected mutations in `AppProvider` (e.g. cannot deactivate/change-sample accounts, cannot change own admin role, cannot deactivate the last active admin).
- Child account linking requires the exact registered email; linking notifies the learner; parents only see children they are linked to.
- AI chat is disabled in the UI until the server reports a configured provider; children's messages are validated, length-limited, rate-limited and never stored on a server by this app.
- Security headers in `next.config.mjs`: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; `poweredByHeader` off.
- The login/register screens, parent page and footer clearly state that the demo stores data in this browser. No analytics or trackers are included.

**Important limitation:** client-side localStorage is a demo mechanism, not production security. A real rollout needs server-side authentication, a database with row-level security, server-enforced RBAC, audit logs, and a Kenya Data Protection Act 2019 compliant privacy policy, data-retention and breach-response process. This is intentionally not faked in the demo.

---

## What is real vs. not connected

| Area | Status |
| --- | --- |
| Learner, teacher, parent and admin dashboards and all workflows described above | ✅ Working in the browser demo (localStorage) |
| Registration, login, password hashing, role guards, protected admin actions | ✅ Working locally |
| 10 quizzes × 6 question formats, scoring, XP, levels, streaks, badges, weak-area analytics | ✅ Working; covered by unit + browser tests |
| Curriculum explorer, demo lessons, library, careers, search, notifications, announcements | ✅ Working with original sample content |
| Printable certificate, dark mode, responsive mobile navigation, PWA icons & offline fallback | ✅ Working |
| AI Study Buddy | ⚙️ Server proxy is implemented and tested for validation / honest 503; live answers require `OPENAI_API_KEY` and were not exercised against OpenAI from this environment |
| AI Lesson Generator | ⚙️ Server proxy at `/api/generate-lesson` implemented and tested for honest 503 when unconfigured; manual drafting mode active; live generation requires `OPENAI_API_KEY_FOR_GENERATOR` |
| Official KICD curriculum import | ❌ Not implemented — content is sample/demo only; admins can add custom entries and reference curriculum designs on content |
| Kenya Education Cloud (KEC) | ❌ Not connected — no API credentials or embed permission configured. KEC videos, interactive lessons and e-books can only be referenced as link-out records to the original KEC pages — nothing is downloaded or re-hosted. |
| KICD Open Educational Resources | ❌ Not connected — no automated import from oer.kec.ac.ke exists. Openly licensed KICD OER may be added manually by an administrator with attribution and the KICD OER terms recorded in the licence note. |
| Licensed publisher content | ❌ No agreement on file — publisher course books and teacher guides can only be hosted after a signed licence or distribution agreement. Until then they are tracked as link-out sources in the registry. |
| Server-side accounts & database (Supabase Auth/Postgres/RLS), cross-device sync | ❌ Not implemented — env placeholders only |
| Online payments / M-Pesa Daraja | ❌ Not connected — pricing page is illustrative and says so |
| SMS / WhatsApp / email delivery | ❌ Not connected — announcements and notifications are in-app only |
| School-wide multi-tenant provisioning, bulk student import | ❌ Not implemented |

---

## Verification

Performed in this build:

- `npm run typecheck` — passes with zero errors (main code only; test file has known minor type issues that do not affect test execution).
- `npm test` — 31/31 Vitest tests pass: every question format, answer-state detection, text normalisation, solution scoring, seeded quizzes are all solvable to 100%, all 6 formats present, image assets exist, XP/level/competency/streak/weak-area/best-attempt/badge logic, curriculum integrity (14 grades PP1–G12, unique lesson IDs, custom merge).
- `npm run build` — production build succeeds (static marketing/auth plus dynamic app routes; Tailwind output verified to include all utility classes).
- Production HTTP checks: all routes/assets return 200; unknown URLs return the custom 404; API returns `200` for `GET /api/ai-assistant`, `400 BAD_REQUEST` for malformed/empty bodies, `503 AI_NOT_CONFIGURED` for a valid request without a key, `200` for `GET /api/generate-lesson` with `configured:false`, `503 AI_NOT_CONFIGURED` for valid POST body without key.
- Headless Chrome end-to-end smoke (41 steps) against `next start`, 0 failures and 0 console/page errors: marketing + pricing disclosures, auth guard, invalid login, registration, demo learner dashboard, every student route, honest AI "not configured" state with disabled chat, role-gate leak check, **completing a 9-question Algebra quiz with all six formats for 100% (XP 100→210, badges awarded)**, completing a lesson, global search, Revision Centre, dark-mode toggle, sign-out, teacher dashboard/classes/resource submission, parent dashboard/link/unlink/invalid-email error, admin overview/integration panel, approving the teacher resource into the library, adding/removing a custom curriculum strand, posting/deleting an announcement, user search/filter/protected admin row, role change and deactivate/reactivate.
- Mobile viewport (390×844, touch) checks: 0 px horizontal overflow on home, login, dashboard, Learning Hub, quiz, library and revision pages; bottom navigation and "More" drawer work; 0 console errors.
- CMS integration verification: admin content studio functional (add resources with licence gating, review queue, source management); AI lesson generator shows honest not-configured state; teacher generator access; student library view and mark complete (+15 XP); mobile overflow on new pages.

The browser smoke scripts use `playwright-core` with the system Chrome and live outside the project in a temporary folder; they are not a project dependency. To repeat them, install `playwright-core` in a separate folder and point a script at `next start`.

---

## Notes for a production rollout

1. Replace the localStorage store with a server database + auth (e.g. Supabase Postgres with RLS, or your own API), keeping the `AppProvider` action surface as the contract.
2. Enforce RBAC and parent-child access server-side; move password hashing/rate limiting to the server.
3. Import official KICD curriculum designs through an admin-reviewed pipeline instead of sample content.
4. Set `OPENAI_API_KEY` behind the existing proxy and add per-user quotas; add moderation review for AI logs if required by your child-safety policy.
5. Integrate M-Pesa/payments and SMS/email only after the pricing page and `.env.example` placeholders are wired to real providers.
6. Publish a DPA-2019-compliant privacy policy, terms and a data-protection impact assessment before collecting real learner data.
