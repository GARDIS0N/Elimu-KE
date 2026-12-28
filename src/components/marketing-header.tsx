'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LogIn, Menu, Moon, Sun, X } from 'lucide-react'
import { useApp } from './app-provider'
import { BrandLockup } from './brand'
import { buttonClass } from './ui'
import { ROLE_HOME } from '@/lib/badges'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#pathways', label: 'Curriculum' },
  { href: '/#audiences', label: 'For everyone' },
  { href: '/pricing', label: 'Pricing' },
]

export function MarketingHeader() {
  const { user, resolvedTheme, toggleTheme, ready } = useApp()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="rounded-xl" aria-label="Elimu KE home">
          <BrandLockup size="md" />
        </Link>
        <nav aria-label="Primary" className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          {ready && user ? (
            <Link href={ROLE_HOME[user.role]} className={buttonClass('primary', 'md', 'hidden sm:inline-flex')}>
              Open my dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className={buttonClass('ghost', 'md', 'hidden sm:inline-flex')}>
                Log in
              </Link>
              <Link href="/register" className={buttonClass('primary', 'md', 'hidden sm:inline-flex')}>
                Get started free
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-fg hover:bg-surface-2 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="animate-fade-up border-t border-line bg-surface px-4 py-4 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-fg hover:bg-surface-2"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
            {ready && user ? (
              <Link href={ROLE_HOME[user.role]} className={buttonClass('primary', 'md')}>
                Open my dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className={buttonClass('secondary', 'md')}>
                  <LogIn className="h-4 w-4" /> Log in
                </Link>
                <Link href="/register" className={buttonClass('primary', 'md')}>
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <BrandLockup size="md" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            A modern, low-bandwidth learning platform shaped around Kenya&apos;s CBC/CBE journey — from Pre-Primary to Senior School and TVET pathways.
          </p>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-muted">
            Demonstration content only. Lessons and sample curriculum outlines are original demo material, not official KICD curriculum designs.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Platform</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/#features" className="text-fg/80 hover:text-forest-700 dark:hover:text-forest-300">Features</Link></li>
            <li><Link href="/#pathways" className="text-fg/80 hover:text-forest-700 dark:hover:text-forest-300">Curriculum pathways</Link></li>
            <li><Link href="/pricing" className="text-fg/80 hover:text-forest-700 dark:hover:text-forest-300">Pricing</Link></li>
            <li><Link href="/login" className="text-fg/80 hover:text-forest-700 dark:hover:text-forest-300">Demo accounts</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Trust &amp; safety</p>
          <ul className="mt-3 space-y-2 text-sm text-fg/80">
            <li>Child-safe AI guardrails</li>
            <li>Role-based access</li>
            <li>Kenya Data Protection Act principles</li>
            <li>Progress stored on your device</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Elimu KE. Built for Kenyan learners, teachers, parents and schools.</p>
          <p>Made with care for low-bandwidth classrooms 🇰🇪</p>
        </div>
      </div>
    </footer>
  )
}
