import Link from 'next/link'
import {
  ArrowRight,
  BellRing,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  Flame,
  Gauge,
  GraduationCap,
  HeartHandshake,
  Library,
  Lightbulb,
  ListChecks,
  Lock,
  MessagesSquare,
  MonitorSmartphone,
  Puzzle,
  School,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  WifiOff,
  Wrench,
} from 'lucide-react'
import { BrandMark } from '@/components/brand'
import { SubjectIcon } from '@/components/subject-icon'
import { buttonClass } from '@/components/ui'
import { BASE_AREAS, GRADES, getAllFlatLessons, LEVELS, SENIOR_PATHWAYS } from '@/lib/curriculum'

const FEATURES = [
  {
    icon: BookOpenCheck,
    title: 'Structured Learning Hub',
    body: 'Move from grade to learning area, strand, sub-strand and topic to bite-sized lessons with objectives, key points, worked examples and “try it” checks.',
    accent: 'bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200',
  },
  {
    icon: ClipboardCheck,
    title: '7 question types, instant feedback',
    body: 'Multiple choice, picture questions, true/false, fill-in-the-blank, matching, short answer and drag-and-drop sorting — each with clear explanations.',
    accent: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200',
  },
  {
    icon: Target,
    title: 'Revise My Weak Areas',
    body: 'The Revision Centre analyses quiz accuracy by learning area, spots where accuracy drops below 70% and builds a targeted practice path.',
    accent: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200',
  },
  {
    icon: Sparkles,
    title: 'Child-safe AI Study Buddy',
    body: 'A grade-adapted helper that gives hints instead of answers, refuses unsafe topics and asks no personal details. Runs through a secure server proxy.',
    accent: 'bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200',
  },
  {
    icon: Library,
    title: 'Digital Library',
    body: 'Readable study guides and revision notes with reading-time estimates, bookmarks, filters and a teacher submission workflow with admin approval.',
    accent: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
  },
  {
    icon: Compass,
    title: 'Career Exploration',
    body: 'Explore pathways, interests, school subjects, university and TVET routes across 18 careers, with honest notes that entry requirements change each year.',
    accent: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
  },
  {
    icon: Trophy,
    title: 'Motivation that matters',
    body: 'Earn XP, build daily streaks, unlock badges, climb the class leaderboard and print a certificate of achievement to celebrate progress.',
    accent: 'bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200',
  },
  {
    icon: Users,
    title: 'Built for the whole school',
    body: 'Teachers manage classes, assignments and resources. Parents follow their child’s progress. Administrators handle users, roles, curriculum and announcements.',
    accent: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200',
  },
  {
    icon: WifiOff,
    title: 'Low-bandwidth and offline-ready',
    body: 'Installable PWA, lightweight pages, system-aware dark mode and a service worker that keeps previously visited pages available when the network drops.',
    accent: 'bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200',
  },
]

const ASSESSMENT_TYPES = [
  { label: 'Multiple choice', icon: ListChecks, tint: 'bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200' },
  { label: 'Picture question', icon: Lightbulb, tint: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200' },
  { label: 'True or false', icon: CheckCircle2, tint: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200' },
  { label: 'Fill in the blank', icon: FileCheck2, tint: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200' },
  { label: 'Matching pairs', icon: Puzzle, tint: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200' },
  { label: 'Short answer', icon: MessagesSquare, tint: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200' },
  { label: 'Drag & drop sort', icon: Gauge, tint: 'bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200' },
]

const AUDIENCES = [
  {
    role: 'Learners',
    icon: GraduationCap,
    tint: 'from-forest-700 to-forest-500',
    points: ['Lessons matched to your grade', 'Instant quiz feedback and explanations', 'Streaks, badges and certificates', 'A safe AI buddy when you are stuck'],
    href: '/register',
    cta: 'Start learning',
  },
  {
    role: 'Teachers',
    icon: School,
    tint: 'from-sky-700 to-sky-500',
    points: ['Create classes and add learners', 'Assign quizzes with due dates', 'Share library resources for approval', 'See class performance and weak areas'],
    href: '/login',
    cta: 'Open Teacher Studio',
  },
  {
    role: 'Parents & guardians',
    icon: HeartHandshake,
    tint: 'from-amber-600 to-golden-400',
    points: ['Link your child’s account securely', 'See quiz results and learning areas', 'Know exactly where to support at home', 'Follow school announcements'],
    href: '/login',
    cta: 'View parent dashboard',
  },
  {
    role: 'School leaders',
    icon: ShieldCheck,
    tint: 'from-violet-700 to-violet-500',
    points: ['Manage users, roles and access', 'Extend curriculum for your school', 'Review teacher-submitted resources', 'Publish announcements to any audience'],
    href: '/login',
    cta: 'Open admin console',
  },
]

const STEPS = [
  { n: '01', title: 'Learn', body: 'Read a short, focused lesson with clear objectives and key points.' },
  { n: '02', title: 'Practise', body: 'Answer quizzes with instant feedback and explanations for every question.' },
  { n: '03', title: 'Revise', body: 'The Revision Centre picks your weakest areas and gives you a rerun path.' },
  { n: '04', title: 'Grow', body: 'Earn XP and badges, build streaks and explore careers that fit your strengths.' },
]

export default function HomePage() {
  const lessonCount = getAllFlatLessons(BASE_AREAS).length
  const areaCount = BASE_AREAS.length
  const quizCount = 10

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-golden-300/30 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-40 h-80 w-80 rounded-full bg-forest-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-800 dark:border-forest-800 dark:bg-forest-900/50 dark:text-forest-100">
              <span className="flex h-1.5 w-1.5 rounded-full bg-forest-500" aria-hidden="true" />
              Kenyan CBC / CBE learning platform
            </span>
            <h1 className="text-balance mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tight text-fg sm:text-5xl lg:text-6xl">
              Learning that grows with every <span className="relative whitespace-nowrap text-forest-700 dark:text-golden-300">Kenyan child<svg aria-hidden="true" viewBox="0 0 300 12" className="absolute -bottom-2 left-0 h-2.5 w-full text-golden-400" preserveAspectRatio="none"><path d="M2 9C60 2 130 2 190 6c40 3 78 2 108-2" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg></span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              From PP1 to Grade 12 — lessons, practice quizzes, weak-area revision, a digital library and career guidance in one calm, low-bandwidth space for learners, teachers and parents.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/register" className={buttonClass('primary', 'lg')}>
                Create a free account <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className={buttonClass('secondary', 'lg')}>
                Try a demo account
              </Link>
            </div>
            <ul className="mt-7 grid gap-2.5 text-sm text-muted sm:grid-cols-2">
              {['Works on low-cost phones', 'Installable, offline-friendly PWA', 'Child-safe AI with guardrails', 'No adverts, no distractions'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual: illustrative learner snapshot */}
          <div className="animate-fade-up relative mx-auto w-full max-w-lg [animation-delay:120ms]">
            <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-forest-600/10 via-golden-300/15 to-transparent blur-xl" />
            <div className="relative rounded-[1.75rem] border border-line bg-surface p-5 shadow-[0_24px_60px_-24px_rgba(15,63,35,0.35)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <BrandMark size="sm" />
                  <div>
                    <p className="text-sm font-bold text-fg">Brian&apos;s learning snapshot</p>
                    <p className="text-[11px] text-muted">Grade 7 • Demo preview</p>
                  </div>
                </div>
                <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-forest-700 dark:bg-forest-900/60 dark:text-forest-200">
                  Live demo
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                {[
                  { icon: Flame, label: 'Streak', value: '1 day', tint: 'text-orange-600 dark:text-orange-300' },
                  { icon: Star, label: 'XP', value: '100', tint: 'text-golden-600 dark:text-golden-300' },
                  { icon: Trophy, label: 'Badges', value: '2', tint: 'text-violet-600 dark:text-violet-300' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/60 p-3">
                    <stat.icon className={`h-4 w-4 ${stat.tint}`} aria-hidden="true" />
                    <p className="mt-2 font-display text-lg font-bold leading-none text-fg">{stat.value}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                  <Target className="h-4 w-4 text-rose-500" aria-hidden="true" /> Weak-area spotlight
                </div>
                <p className="mt-2 text-sm font-bold text-fg">Integrated Science • Cells and Ecosystems</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full w-[62%] rounded-full bg-amber-400" />
                  </div>
                  <span className="text-xs font-bold text-fg">62%</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">Below the 70% mastery mark — the Revision Centre suggests a rerun.</p>
              </div>

              <div className="mt-3 rounded-2xl border border-forest-200 bg-forest-50/70 p-4 dark:border-forest-800 dark:bg-forest-900/40">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-200">Suggested next lesson</p>
                  <BookOpenCheck className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-sm font-bold text-fg">Collecting like terms</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">Mathematics • Grade 7 • 15 min</p>
              </div>

              <div aria-hidden="true" className="animate-float absolute -left-5 top-24 hidden rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-lg sm:block">
                <p className="flex items-center gap-1.5 text-xs font-bold text-fg">
                  <Flame className="h-4 w-4 text-orange-500" /> Keep your streak alive
                </p>
              </div>
              <div aria-hidden="true" className="animate-float absolute -right-4 bottom-16 hidden rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-lg [animation-delay:1.5s] sm:block">
                <p className="flex items-center gap-1.5 text-xs font-bold text-fg">
                  <Sparkles className="h-4 w-4 text-golden-500" /> +20 XP for a lesson
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section aria-label="Platform at a glance" className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { value: `${GRADES.length}`, label: 'Grades from PP1 to Grade 12', icon: GraduationCap },
            { value: `${LEVELS.length}`, label: 'Education levels in one journey', icon: BookOpenCheck },
            { value: `${areaCount}`, label: 'Sample learning areas mapped', icon: School },
            { value: `${lessonCount}`, label: 'Demo lessons ready to explore', icon: Lightbulb },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3.5 py-6 md:justify-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none text-fg">{stat.value}</p>
                <p className="mt-1 max-w-[10rem] text-xs leading-snug text-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Audiences */}
      <section id="audiences" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">One platform, four roles</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">Everyone around the learner, connected</h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Each account type gets its own dashboard, navigation and permissions so people see only what matters to them.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {AUDIENCES.map((audience) => (
            <div key={audience.role} className="flex flex-col rounded-3xl border border-line bg-surface p-6 transition-shadow hover:shadow-lg">
              <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${audience.tint} text-white shadow-sm`}>
                <audience.icon className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-fg">{audience.role}</h3>
              <ul className="mt-4 flex-1 space-y-2.5">
                {audience.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-500" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link href={audience.href} className={buttonClass('soft', 'md', 'mt-6 w-full')}>
                {audience.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Pathways */}
      <section id="pathways" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">The CBC journey</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">From first steps to a chosen pathway</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                Content is organised the way Kenyan learners progress: Education Level → Grade → Learning Area → Strand → Sub-strand → Topic → Lesson.
              </p>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
              Demo content — not official KICD designs
            </span>
          </div>

          <ol className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {LEVELS.map((level, index) => (
              <li key={level.id} className="relative flex flex-col rounded-3xl border border-line bg-bg p-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-bold leading-none text-forest-200 dark:text-forest-800">0{index + 1}</span>
                  <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-bold text-muted">{level.ages}</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-fg">{level.name}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">
                  {level.grades.map((g) => g.toUpperCase().replace('G', 'Grade ')).join(' • ')}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{level.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 rounded-3xl border border-line bg-bg p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-semibold text-fg">Senior School pathways</h3>
                <p className="mt-1 text-sm text-muted">Grade 10–12 learners choose a pathway that matches their strengths and career goals.</p>
              </div>
              <Link href="/register" className={buttonClass('outline', 'md')}>
                Explore careers <Compass className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SENIOR_PATHWAYS.map((pathway) => (
                <div key={pathway.id} className="rounded-2xl border border-line bg-surface p-5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-forest-700 dark:text-forest-200">
                    <SubjectIcon name={pathway.icon} className="h-5 w-5" />
                  </span>
                  <h4 className="mt-3 font-display text-base font-semibold text-fg">{pathway.name}</h4>
                  <p className="mt-0.5 text-xs font-semibold text-forest-600 dark:text-forest-300">{pathway.tagline}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{pathway.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">Everything in one place</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">Thoughtfully built for real classrooms</h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            No bloated dashboards. Every feature has a clear learning purpose and works on the devices Kenyan schools already have.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-3xl border border-line bg-surface p-6 transition-shadow hover:shadow-lg">
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${feature.accent}`}>
                <feature.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-fg">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Learning loop */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">A simple learning loop</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">Learn. Practise. Revise. Grow.</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                Elimu KE is designed around one repeatable loop that helps learners master competencies instead of memorising answers.
              </p>
              <div className="mt-7 space-y-4">
                {STEPS.map((step) => (
                  <div key={step.n} className="flex gap-4">
                    <span className="font-display text-sm font-bold text-forest-600 dark:text-forest-300">{step.n}</span>
                    <div>
                      <p className="font-display text-base font-semibold text-fg">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-bg p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Assessment engine</p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-fg">Seven ways to show what you know</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Every quiz gives instant feedback and a clear explanation, then reports a competency band: Exceeding, Meeting, Approaching or Below expectations.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ASSESSMENT_TYPES.map((type) => (
                  <div key={type.label} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-3.5">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${type.tint}`}>
                      <type.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold leading-snug text-fg">{type.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Exceeding ≥ 80%', 'Meeting ≥ 60%', 'Approaching ≥ 40%', 'Below < 40%'].map((band) => (
                  <span key={band} className="rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-semibold text-muted">{band}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI safety + access */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-forest-900 p-7 text-forest-50 sm:p-9">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-golden-400/20 blur-2xl" />
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-golden-300">
              <BrainCircuit className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">An AI buddy with child-safety guardrails</h2>
            <p className="mt-3 text-sm leading-relaxed text-forest-100/85">
              The Study Buddy explains concepts step by step in grade-appropriate language, gives hints before answers and redirects unsafe questions to a trusted adult.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                'API keys live on the server only — never in the browser',
                'Prompts limit replies, block unsafe topics and protect personal information',
                'Rate-limited to prevent misuse',
                'If no AI key is configured, the page honestly says so and offers non-AI study tools',
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-forest-50/90">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-golden-300" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-line bg-surface p-7 sm:p-9">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">Made for real networks and real devices</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Many learners share a phone or study on limited bundles. Elimu KE is light by design.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { icon: WifiOff, title: 'Offline fallback', body: 'A service worker caches visited pages and shows a friendly offline page when the network drops.' },
                { icon: MonitorSmartphone, title: 'Installable PWA', body: 'Add Elimu KE to the home screen on Android, iOS or desktop — no app store needed.' },
                { icon: Gauge, title: 'Fast, lean pages', body: 'Server-rendered pages, minimal JavaScript and compressed responses keep data use low.' },
                { icon: Lock, title: 'Privacy by design', body: 'Progress stays on your device in demo mode. No trackers, no adverts, no data selling.' },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-line bg-bg p-4">
                  <item.icon className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-bold text-fg">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-forest-200 bg-gradient-to-br from-forest-50 via-golden-50 to-surface px-6 py-12 text-center dark:border-forest-800 dark:from-forest-950 dark:via-charcoal-900 dark:to-surface sm:px-12 sm:py-16">
          <div aria-hidden="true" className="bg-dots pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-2xl">
            <BrandMark size="lg" className="mx-auto" />
            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">Ready to see it in action?</h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Create a learner, teacher or parent account in under a minute, or sign in with a one-click demo account to explore every role.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/register" className={buttonClass('primary', 'lg')}>
                Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className={buttonClass('secondary', 'lg')}>
                Explore demo accounts
              </Link>
            </div>
            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><BellRing className="h-3.5 w-3.5" aria-hidden="true" /> No credit card needed</span>
              <span className="inline-flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5" aria-hidden="true" /> Works on any modern browser</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {quizCount} demo quizzes included</span>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
