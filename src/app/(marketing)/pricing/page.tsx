import Link from 'next/link'
import { ArrowRight, Check, CreditCard, Info, Minus, Puzzle, Sparkles } from 'lucide-react'
import { buttonClass } from '@/components/ui'

export const metadata = { title: 'Pricing' }

const PLANS = [
  {
    name: 'Learn Free',
    tagline: 'For every learner, teacher and parent',
    price: 'KES 0',
    period: 'forever',
    highlight: false,
    badge: 'Available now',
    features: [
      'All demo lessons across PP1–Grade 12',
      'Quizzes with instant feedback and explanations',
      'Revision Centre and weak-area practice',
      'Digital Library and bookmarking',
      'Career exploration and achievements',
      'Local progress saved on your device',
      'Installable PWA with offline fallback',
    ],
    missing: ['Cloud sync across devices', 'Official KICD content packs', 'AI Study Buddy (needs server key)'],
  },
  {
    name: 'School Starter',
    tagline: 'For a single school or small learning centre',
    price: 'Planned',
    period: 'per term, per school',
    highlight: true,
    badge: 'Monetisation module — not yet connected',
    features: [
      'Everything in Learn Free',
      'Hosted school workspace with cloud sync',
      'Teacher classes, assignments and approvals',
      'Admin console for users, roles and curriculum',
      'School announcements and notifications',
      'Parent linking and progress oversight',
      'Priority email/WhatsApp support',
    ],
    missing: ['Automated M-Pesa billing', 'Custom school branding'],
  },
  {
    name: 'School Network',
    tagline: 'For groups of schools and counties',
    price: 'Custom',
    period: 'annual agreement',
    highlight: false,
    badge: 'Planned',
    features: [
      'Everything in School Starter',
      'Multi-school administration and reporting',
      'Official KICD content import service',
      'AI Study Buddy with school-controlled budgets',
      'Bulk learner onboarding (CSV)',
      'Low-bandwidth content packs for offline labs',
      'Dedicated onboarding and training',
    ],
    missing: ['Invoicing and procurement workflow', 'SLA-backed uptime guarantee'],
  },
]

const ADDONS = [
  { name: 'AI Study Buddy', icon: Sparkles, description: 'Server-proxied, child-safe tutoring with guardrails, rate limits and usage budgets.', status: 'Code included — needs an AI provider key' },
  { name: 'Parent SMS alerts', icon: Info, description: 'Weekly progress summaries and assignment reminders by SMS for guardians without smartphones.', status: 'Planned — needs an SMS gateway (e.g. Africa’s Talking)' },
  { name: 'Exam & revision packs', icon: Puzzle, description: 'Termly revision packs and printable practice papers mapped to strands and sub-strands.', status: 'Planned content add-on' },
  { name: 'School analytics', icon: CreditCard, description: 'Aggregate competency dashboards by grade, class, learning area and gender for school leaders.', status: 'Base reporting included; advanced analytics planned' },
]

const COMPARE: { feature: string; free: boolean | string; starter: boolean | string; network: boolean | string }[] = [
  { feature: 'Lessons, quizzes, revision centre', free: true, starter: true, network: true },
  { feature: 'Library, careers, achievements', free: true, starter: true, network: true },
  { feature: 'Local device progress (demo mode)', free: true, starter: 'Cloud sync', network: 'Cloud sync' },
  { feature: 'Teacher classes & assignments', free: 'Demo mode', starter: true, network: true },
  { feature: 'Parent linked dashboard', free: 'Demo mode', starter: true, network: true },
  { feature: 'Admin users, roles & curriculum', free: 'Demo mode', starter: true, network: true },
  { feature: 'AI Study Buddy', free: 'When key is configured', starter: 'Add-on', network: 'Included (budgeted)' },
  { feature: 'Official KICD content import', free: false, starter: 'Add-on', network: 'Included' },
  { feature: 'Automated M-Pesa billing', free: false, starter: 'Not connected', network: 'Not connected' },
  { feature: 'Multi-school reporting', free: false, starter: false, network: true },
]

const FAQ = [
  {
    q: 'Is anything charged today?',
    a: 'No. Payments are not connected in this build, so no plan can be purchased and no card or M-Pesa number is collected. The paid tiers describe how the platform is designed to be packaged once billing is integrated.',
  },
  {
    q: 'Why does the free plan say “Demo mode”?',
    a: 'This version stores accounts and progress in your browser (local-first) so every feature can be explored without a server. Production rollout replaces that layer with hosted authentication, a database and role-based access control.',
  },
  {
    q: 'How would M-Pesa billing work later?',
    a: 'The planned integration uses Safaricom Daraja STK Push on the server, with payment confirmations written to a billing table and a webhook to activate or renew a school subscription. None of that is connected yet.',
  },
  {
    q: 'Are the lessons official KICD content?',
    a: 'Not yet. The lessons and sample curriculum outlines in the Learning Hub are original demonstration content. Administrators can add strands and learning areas, and official KICD designs should be imported before a school rollout.',
  },
]

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">Simple, modular pricing</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">Start free. Add what your school needs.</h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Learning should never be locked behind a paywall. The core platform is free for learners; schools pay only for hosted collaboration, administration and optional add-ons.
        </p>
        <div className="mt-6 inline-flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs leading-relaxed text-amber-900 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Honest note:</strong> online payments are not connected in this build. Paid plans below are a preview of planned packages — nothing can be purchased and no billing details are collected.
          </span>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={
              plan.highlight
                ? 'relative flex flex-col rounded-3xl border-2 border-forest-600 bg-surface p-6 shadow-xl dark:border-forest-400 sm:p-7'
                : 'flex flex-col rounded-3xl border border-line bg-surface p-6 sm:p-7'
            }
          >
            {plan.highlight ? (
              <span className="absolute -top-3 left-6 rounded-full bg-forest-700 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-forest-400 dark:text-forest-950">
                Most popular for schools
              </span>
            ) : null}
            <h2 className="font-display text-xl font-semibold text-fg">{plan.name}</h2>
            <p className="mt-1 text-sm text-muted">{plan.tagline}</p>
            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tracking-tight text-fg">{plan.price}</span>
              <span className="text-xs font-semibold text-muted">{plan.period}</span>
            </div>
            <span className="mt-3 inline-flex w-fit rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">{plan.badge}</span>
            <ul className="mt-6 flex-1 space-y-2.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-sm leading-relaxed text-fg/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                  {feature}
                </li>
              ))}
              {plan.missing.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted/70" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link href={plan.name === 'Learn Free' ? '/register' : '/login'} className={buttonClass(plan.highlight ? 'primary' : 'secondary', 'lg', 'mt-7 w-full')}>
              {plan.name === 'Learn Free' ? 'Start learning free' : 'Explore the demo'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold tracking-tight text-fg">Modular add-ons</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Each capability is built as a separate module so schools only pay for what they switch on.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADDONS.map((addon) => (
            <div key={addon.name} className="rounded-2xl border border-line bg-surface p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                <addon.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-display text-base font-semibold text-fg">{addon.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{addon.description}</p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-forest-700 dark:text-forest-300">{addon.status}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="px-5 py-5 sm:px-7">
          <h2 className="font-display text-xl font-bold tracking-tight text-fg">Compare plans</h2>
          <p className="mt-1 text-sm text-muted">A clear view of what is available today and what is planned.</p>
        </div>
        <div className="scrollbar-none overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-line bg-surface-2/70 text-xs font-bold uppercase tracking-wider text-muted">
                <th className="px-5 py-3 sm:px-7">Feature</th>
                <th className="px-4 py-3">Learn Free</th>
                <th className="px-4 py-3">School Starter</th>
                <th className="px-4 py-3">School Network</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.feature} className="border-b border-line last:border-0">
                  <td className="px-5 py-3.5 font-medium text-fg sm:px-7">{row.feature}</td>
                  {[row.free, row.starter, row.network].map((value, index) => (
                    <td key={index} className="px-4 py-3.5 text-muted">
                      {value === true ? (
                        <Check className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-label="Included" />
                      ) : value === false ? (
                        <Minus className="h-4 w-4 text-muted/60" aria-label="Not included" />
                      ) : (
                        <span className="text-xs font-semibold">{value}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold tracking-tight text-fg">Questions schools ask</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="text-sm font-bold text-fg">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-forest-900 px-6 py-7 text-white sm:px-8">
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">Try every feature today — free</h2>
          <p className="mt-1 text-sm text-forest-100/85">One-click demo accounts for learner, teacher, parent and administrator.</p>
        </div>
        <Link href="/login" className={buttonClass('accent', 'lg')}>
          Open demo accounts <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
