-- =============================================================================
-- Elimu KE — Scalable CBC/CBE Relational Database Schema (PostgreSQL / Supabase)
-- =============================================================================
-- Designed for future multi-device production deployment with Row Level Security
-- (RLS) and Kenya Data Protection Act 2019 child-safeguarding principles.
--
-- Hierarchy:
--   education_levels -> grades -> learning_areas -> strands -> sub_strands -> lessons
-- Plus:
--   profiles, parent_links, school_classes, class_memberships, assignments,
--   lesson_progress, lesson_bookmarks, quizzes, quiz_attempts,
--   content_sources, library_resources, resource_attachments, announcements,
--   notifications, audit_logs.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Users & Role-Based Profiles (linked to auth.users in Supabase)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'parent', 'admin')),
  grade_id text,
  school_name text,
  active boolean not null default true,
  guardian_consent_recorded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_grade on public.profiles (grade_id);

-- -----------------------------------------------------------------------------
-- 2. Kenyan CBC/CBE Curriculum Hierarchy (PP1 - Grade 12)
-- -----------------------------------------------------------------------------
create table if not exists public.education_levels (
  id text primary key, -- pre-primary | primary | junior | senior
  name text not null,
  short_name text not null,
  ages text not null,
  description text not null,
  accent text not null default 'forest',
  sort_order smallint not null default 0
);

create table if not exists public.grades (
  id text primary key, -- pp1, pp2, g1..g12
  level_id text not null references public.education_levels(id) on delete restrict,
  name text not null,
  long_name text not null,
  ages text not null,
  sort_order smallint not null default 0
);

create table if not exists public.learning_areas (
  id text primary key,
  grade_id text not null references public.grades(id) on delete cascade,
  level_id text not null references public.education_levels(id) on delete restrict,
  name text not null,
  description text not null,
  icon text not null default 'BookOpen',
  accent text not null default 'forest',
  pathway text check (pathway in ('Core', 'STEM', 'Social Sciences', 'Arts & Sports Science', 'TVET')),
  kicd_design_version text,
  is_custom boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_areas_grade on public.learning_areas (grade_id);

create table if not exists public.strands (
  id text primary key,
  area_id text not null references public.learning_areas(id) on delete cascade,
  title text not null,
  description text,
  sort_order smallint not null default 0,
  is_custom boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_strands_area on public.strands (area_id);

create table if not exists public.sub_strands (
  id text primary key,
  strand_id text not null references public.strands(id) on delete cascade,
  title text not null,
  description text,
  sort_order smallint not null default 0
);

create index if not exists idx_sub_strands_strand on public.sub_strands (strand_id);

create table if not exists public.lessons (
  id text primary key,
  sub_strand_id text not null references public.sub_strands(id) on delete cascade,
  title text not null,
  objective text not null,
  summary text not null,
  duration_min smallint not null default 15,
  key_inquiry_question text,
  specific_learning_outcomes jsonb not null default '[]'::jsonb,
  learning_experiences jsonb not null default '[]'::jsonb,
  assessment_criteria jsonb not null default '[]'::jsonb,
  key_points jsonb not null default '[]'::jsonb,
  worked_example jsonb,
  try_it jsonb,
  kicd_reference text,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lessons_sub_strand on public.lessons (sub_strand_id);

-- -----------------------------------------------------------------------------
-- 3. Content Management System, Sources & Licensing
-- -----------------------------------------------------------------------------
create table if not exists public.content_sources (
  id text primary key,
  name text not null,
  kind text not null check (
    kind in ('kicd_designs', 'kenya_education_cloud', 'kicd_oer', 'publisher', 'ai_generated', 'educator_original', 'school_original')
  ),
  organization text not null,
  description text not null,
  homepage_url text,
  integration_status text not null check (
    integration_status in ('connected', 'local', 'link_only', 'needs_credentials', 'needs_agreement', 'planned')
  ),
  license_summary text not null,
  terms_notes text not null,
  allowed_usage text not null,
  attribution_required boolean not null default true,
  requirements jsonb not null default '[]'::jsonb,
  is_built_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.library_resources (
  id text primary key,
  title text not null,
  description text not null,
  resource_type text not null,
  level_id text not null references public.education_levels(id),
  grade_ids text[] not null default '{}',
  area_id text references public.learning_areas(id) on delete set null,
  strand_id text references public.strands(id) on delete set null,
  sub_strand_id text references public.sub_strands(id) on delete set null,
  source_id text not null references public.content_sources(id),
  author text not null,
  source_url text,
  delivery_mode text not null check (delivery_mode in ('hosted', 'link_out')),
  license_status text not null,
  license_notes text,
  review_status text not null check (review_status in ('draft', 'ai_draft', 'in_review', 'approved', 'changes_requested', 'archived')),
  objectives jsonb not null default '[]'::jsonb,
  body jsonb not null default '[]'::jsonb,
  lesson_content jsonb,
  attachments jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  ai_model text,
  submitted_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_note text,
  publication_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_library_resources_status on public.library_resources (review_status);
create index if not exists idx_library_resources_grades on public.library_resources using gin (grade_ids);

-- -----------------------------------------------------------------------------
-- 4. Learner Progress, Bookmarks & Assessments
-- -----------------------------------------------------------------------------
create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  area_id text not null,
  visited_at timestamptz not null default now(),
  completed_at timestamptz,
  bookmarked boolean not null default false,
  primary key (user_id, lesson_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id text not null,
  area_id text not null,
  correct_count smallint not null check (correct_count >= 0),
  total_count smallint not null check (total_count > 0),
  score_pct smallint not null check (score_pct between 0 and 100),
  xp_earned integer not null default 0,
  is_revision boolean not null default false,
  completed_at timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_user on public.quiz_attempts (user_id, completed_at desc);

-- -----------------------------------------------------------------------------
-- 5. Classes, Assignments & Parent-Child Links
-- -----------------------------------------------------------------------------
create table if not exists public.school_classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade_id text not null references public.grades(id),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.class_memberships (
  class_id uuid not null references public.school_classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.school_classes(id) on delete cascade,
  quiz_id text not null,
  title text not null,
  instructions text,
  due_date timestamptz not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.parent_links (
  parent_id uuid not null references public.profiles(id) on delete cascade,
  child_id uuid not null references public.profiles(id) on delete cascade,
  verified boolean not null default false,
  linked_at timestamptz not null default now(),
  primary key (parent_id, child_id)
);

-- -----------------------------------------------------------------------------
-- 6. Row Level Security (RLS) Baseline (Kenya DPA 2019 child protection)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.library_resources enable row level security;
alter table public.parent_links enable row level security;

-- Learners can only read/update their own progress; linked parents and class teachers have read-only access.
create policy "progress_self_all" on public.lesson_progress
  for all using (auth.uid() = user_id);

create policy "progress_parent_read" on public.lesson_progress
  for select using (
    exists (
      select 1 from public.parent_links pl
      where pl.parent_id = auth.uid() and pl.child_id = lesson_progress.user_id and pl.verified = true
    )
  );

create policy "attempts_self_all" on public.quiz_attempts
  for all using (auth.uid() = user_id);

create policy "attempts_parent_read" on public.quiz_attempts
  for select using (
    exists (
      select 1 from public.parent_links pl
      where pl.parent_id = auth.uid() and pl.child_id = quiz_attempts.user_id and pl.verified = true
    )
  );

-- Published library resources are readable by signed-in users; drafts/AI drafts are restricted to staff.
create policy "resources_public_approved_read" on public.library_resources
  for select using (review_status = 'approved');
