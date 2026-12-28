# Elimu-KE Architecture

## Overview

Elimu-KE is a Kenyan Competency-Based Curriculum (CBC/CBE) digital learning platform built with **Next.js 15 (App Router)**, **React 19**, **TypeScript (strict)**, and **Tailwind CSS v4**.

The platform currently runs in **local-first mode** (browser `localStorage` + IndexedDB for media blobs) so every workflow functions out of the box without external credentials, while keeping a clean contract ready for a **Supabase Postgres + Auth + RLS** production rollout (`supabase/schema.sql`).

## Layers

1. **Curriculum Engine (`src/lib/curriculum-kit.ts`, `src/lib/curriculum.ts`, `src/lib/blueprints/*`)**
   - Hierarchy: `Education Level → Grade (PP1–Grade 12) → Learning Area → Strand → Sub-strand → Topic → Lesson`.
   - Every lesson carries CBC/CBE metadata: `objective`, `specificLearningOutcomes`, `learningExperiences`, `assessmentCriteria`, `keyPoints`, optional `keyInquiryQuestion`, `kicdReference`, `example`, and `tryIt`.
   - Senior School (Grades 10–12) supports Core subjects plus the four CBE pathways: STEM, Social Sciences, Arts & Sports Science, and TVET.
   - All seeded blueprint content is original sample material; administrators can extend the curriculum and record KICD curriculum design references.

2. **Assessment Engine (`src/lib/engine.ts`, `src/lib/quizzes.ts`, `src/components/quiz-runner.tsx`)**
   - Supports 6 question formats: MCQ (including image-based), True/False, Fill-in-the-Blank, Short Answer (keyword rubric), Matching, and Drag-and-Drop sorting.
   - Pure scoring, XP, level progression, daily streaks, badges, weak-area analytics, and CBC competency bands (`Exceeding`, `Meeting`, `Approaching`, `Below expectations`).
   - Seeded quizzes cover all 14 grades from PP1 through Grade 12.

3. **Content Management System & Licensing (`src/lib/content.ts`, `src/lib/sources.ts`, `src/components/content/*`)**
   - Tracks content sources (KICD Curriculum Designs, Kenya Education Cloud, KICD OER, Licensed Publishers, AI Lesson Generator, Educator Originals) with honest integration statuses.
   - Enforces licence-based delivery gating (`hosted` vs `link_out`) and an editorial review workflow (`draft` / `ai_draft` → `in_review` → `approved` / `changes_requested` → `archived`).
   - AI-generated drafts are never visible to learners until reviewed and approved by an administrator.

4. **Server-Side AI Proxies (`src/app/api/ai-assistant/route.ts`, `src/app/api/generate-lesson/route.ts`)**
   - API keys remain strictly server-side (`OPENAI_API_KEY`, `OPENAI_API_KEY_FOR_GENERATOR`).
   - Both routes enforce Zod request validation, IP rate limiting, timeouts, child-safety system instructions, and honest `503 AI_NOT_CONFIGURED` responses when keys are unset.
   - `/api/ai-assistant` accepts grade, learning area, strand/sub-strand, tutor mode, and weak-area context for curriculum-aligned tutoring.

5. **Security & Kenya Data Protection Act (2019) Readiness**
   - Local passwords use PBKDF2-SHA256 (120,000 iterations, per-user random salt) via Web Crypto.
   - Role-based guards (`AppShell` + `RoleGate`) protect student, teacher, parent, and admin views.
   - Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) are configured in `next.config.mjs`.
   - `supabase/schema.sql` provides the relational schema and Row-Level Security (RLS) baseline required before collecting real learner data in production.
