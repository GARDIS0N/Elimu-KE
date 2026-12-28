import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, BookOpenCheck, Flame, ShieldCheck, Sparkles } from 'lucide-react'
import { BrandLockup } from '@/components/brand'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-forest-900 text-forest-50 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-golden-400/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-forest-400/25 blur-3xl" />

        <div className="relative">
          <Link href="/" className="inline-flex rounded-xl" aria-label="Elimu KE home">
            <BrandLockup size="md" inverted />
          </Link>
        </div>

        <div className="relative my-10 max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-golden-300">Learner • Teacher • Parent • Leader</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white">
            One calm space for the whole Kenyan learning journey.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-forest-100/85">
            Lessons, practice, revision, a digital library and career guidance — from PP1 to Grade 12 and beyond.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: BookOpenCheck, text: 'Lessons and quizzes with instant explanations' },
              { icon: Flame, text: 'XP, streaks, badges and printable certificates' },
              { icon: Sparkles, text: 'Revision Centre that targets your weak areas' },
              { icon: ShieldCheck, text: 'Role-based accounts and child-safe AI guardrails' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-golden-400/20 text-golden-300">
                  <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-forest-50/95">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs leading-relaxed text-forest-100/60">
          Demo build: accounts and progress are stored locally in this browser. No official KICD content is included yet.
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6 lg:hidden">
          <Link href="/" className="rounded-xl" aria-label="Elimu KE home">
            <BrandLockup size="sm" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back home
          </Link>
        </div>
        <div className="hidden justify-end p-6 lg:flex">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
        </div>
        <main id="main-content" className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  )
}
