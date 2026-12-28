'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Bell, ChevronRight, LogOut, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useApp } from './app-provider'
import { BrandLockup, BrandMark } from './brand'
import { Avatar } from './ui'
import { gradeName } from '@/lib/curriculum-kit'
import { BOTTOM_NAV_BY_ROLE, NAV_BY_ROLE, isNavActive, pageTitleFor, type NavItem } from '@/lib/nav'
import { ROLE_HOME, ROLE_LABELS } from '@/lib/badges'
import { cn } from '@/lib/utils'
import type { Role } from '@/lib/types'

function loadingLabel(role: Role): string {
  return ROLE_LABELS[role]
}

function SidebarLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const active = isNavActive(pathname, item)
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
        active
          ? 'bg-forest-700 text-white shadow-sm dark:bg-forest-500 dark:text-forest-950'
          : 'text-muted hover:bg-surface-2 hover:text-fg',
      )}
    >
      <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? '' : 'text-muted group-hover:text-fg')} strokeWidth={2.1} aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function ThemeSegmented() {
  const { theme, setTheme } = useApp()
  const options: { id: 'light' | 'system' | 'dark'; label: string }[] = [
    { id: 'light', label: 'Light' },
    { id: 'system', label: 'System' },
    { id: 'dark', label: 'Dark' },
  ]
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface-2 p-1" role="group" aria-label="Colour theme">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={theme === option.id}
          onClick={() => setTheme(option.id)}
          className={cn(
            'rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors',
            theme === option.id ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, user, unreadCount, logout, resolvedTheme, toggleTheme } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (ready && !user) {
      const next = pathname && pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : ''
      router.replace(`/login${next}`)
    }
  }, [ready, user, pathname, router])

  useEffect(() => {
    setMoreOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!moreOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [moreOpen])

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-4 text-center">
        <BrandMark size="lg" />
        <div>
          <p className="font-display text-lg font-semibold text-fg">Elimu KE</p>
          <p className="mt-1 text-sm text-muted">{ready ? 'Redirecting you to sign in…' : 'Loading your learning space…'}</p>
        </div>
        {!ready ? (
          <div className="h-1 w-40 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-forest-500" />
          </div>
        ) : null}
      </div>
    )
  }

  const items = NAV_BY_ROLE[user.role]
  const bottomItems = BOTTOM_NAV_BY_ROLE[user.role]
  const accountItems = items.filter((item) => item.href === '/notifications' || item.href === '/settings')
  const rest = items.filter((item) => !accountItems.includes(item))
  const primaryCount = user.role === 'admin' ? 4 : user.role === 'teacher' ? 3 : 1
  const primaryItems = rest.slice(0, primaryCount)
  const exploreItems = rest.slice(primaryCount)
  const primaryLabel =
    user.role === 'student' ? 'Learning' : user.role === 'teacher' ? 'Teaching' : user.role === 'parent' ? 'Family' : 'Administration'
  const home = ROLE_HOME[user.role]
  const title = pageTitleFor(pathname)

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = query.trim()
    if (q.length > 0) router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  const searchField = (id: string) => (
    <form onSubmit={submitSearch} role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search the platform
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search lessons, quizzes, library, careers…"
        className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-sm text-fg placeholder:text-muted/70 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/25"
      />
    </form>
  )

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href={home} aria-label="Elimu KE home" className="rounded-xl">
          <BrandLockup size="md" />
        </Link>
      </div>

      <nav aria-label="Main navigation" className="scrollbar-none flex-1 space-y-5 overflow-y-auto px-3 pb-4 pt-2">
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/80">{primaryLabel}</p>
          <div className="space-y-0.5">
            {primaryItems.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </div>
        {exploreItems.length > 0 ? (
          <div>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/80">
              {primaryLabel === 'Administration' ? 'Explore' : 'Explore & practise'}
            </p>
            <div className="space-y-0.5">
              {exploreItems.map((item) => (
                <SidebarLink key={item.href} item={item} pathname={pathname} />
              ))}
            </div>
          </div>
        ) : null}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/80">Account</p>
          <div className="space-y-0.5">
            {accountItems.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-line p-3">
        <div className="rounded-2xl border border-line bg-surface-2/60 p-3">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} accent="forest" className="h-9 w-9 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">{user.name}</p>
              <p className="truncate text-xs text-muted">
                {loadingLabel(user.role)}
                {user.gradeId ? ` • ${gradeName(user.gradeId)}` : ''}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-fg transition-colors hover:bg-surface-2"
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              type="button"
              onClick={() => {
                logout()
                router.push('/')
              }}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface text-xs font-semibold text-fg transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-200"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-forest-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-line bg-surface lg:block">{sidebar}</aside>

      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur supports-[backdrop-filter]:bg-bg/75">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Link href={home} className="rounded-xl lg:hidden" aria-label="Elimu KE home">
              <BrandLockup size="sm" subtitle={null} />
            </Link>
            <h1 className="hidden min-w-0 flex-1 truncate font-display text-lg font-semibold tracking-tight text-fg lg:block">
              {title}
            </h1>
            <div className="hidden w-full max-w-md md:block lg:max-w-sm xl:max-w-md">{searchField('global-search-desktop')}</div>
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg"
              >
                {resolvedTheme === 'dark' ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
              </button>
              <Link
                href="/notifications"
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                ) : null}
              </Link>
              <Link
                href="/settings"
                className="ml-1 hidden items-center gap-2 rounded-xl border border-line bg-surface py-1 pl-1 pr-2.5 transition-colors hover:bg-surface-2 sm:flex"
                aria-label="Account settings"
              >
                <Avatar name={user.name} accent="forest" className="h-8 w-8 text-xs" />
                <span className="hidden max-w-[7rem] truncate text-sm font-semibold text-fg xl:inline">{user.name.split(' ')[0]}</span>
              </Link>
            </div>
          </div>
          <div className="px-4 pb-3 md:hidden">{searchField('global-search-mobile')}</div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {bottomItems.map((item) => {
            const active = isNavActive(pathname, item)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold transition-colors',
                  active ? 'text-forest-700 dark:text-forest-300' : 'text-muted',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                    active ? 'bg-forest-50 dark:bg-forest-900/60' : '',
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                </span>
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className="flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold text-muted"
          >
            <span className="flex h-7 w-12 items-center justify-center rounded-full">
              <Menu className="h-[19px] w-[19px]" aria-hidden="true" />
            </span>
            More
          </button>
        </div>
      </nav>

      {/* "More" sheet (mobile) */}
      {moreOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More navigation">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-charcoal-950/55 backdrop-blur-[2px]"
          />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-3xl border-t border-line bg-surface shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} accent="forest" className="h-10 w-10" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-fg">{user.name}</p>
                  <p className="truncate text-xs text-muted">
                    {ROLE_LABELS[user.role]}
                    {user.gradeId ? ` • ${gradeName(user.gradeId)}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
            <div className="scrollbar-none flex-1 overflow-y-auto px-4 py-4">
              <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/80">All pages</p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const active = isNavActive(pathname, item)
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                        active
                          ? 'bg-forest-50 text-forest-800 dark:bg-forest-900/60 dark:text-forest-100'
                          : 'text-fg hover:bg-surface-2',
                      )}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.href === '/notifications' && unreadCount > 0 ? (
                        <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
                      ) : null}
                      <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </Link>
                  )
                })}
              </div>

              <div className="mt-5 space-y-2 px-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted/80">Appearance</p>
                <ThemeSegmented />
              </div>

              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  logout()
                  router.push('/')
                }}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 text-sm font-semibold text-fg transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
