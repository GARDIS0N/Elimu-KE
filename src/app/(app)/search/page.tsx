'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Compass, FileText, Library, Search, Sparkles } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { Badge, Card, EmptyState, Input, buttonClass } from '@/components/ui'
import { CAREERS } from '@/lib/careers'
import { QUIZZES } from '@/lib/quizzes'
import { searchAll, type SearchKind } from '@/lib/search'
import { cn } from '@/lib/utils'

const KINDS: { id: SearchKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'Learning area', label: 'Learning areas' },
  { id: 'Lesson', label: 'Lessons' },
  { id: 'Quiz', label: 'Quizzes' },
  { id: 'Library', label: 'Library' },
  { id: 'Career', label: 'Careers' },
]

const KIND_ICON: Record<SearchKind, typeof BookOpen> = {
  'Learning area': BookOpen,
  Lesson: FileText,
  Quiz: Sparkles,
  Library: Library,
  Career: Compass,
}

const KIND_TONE: Record<SearchKind, 'success' | 'info' | 'violet' | 'warning' | 'golden'> = {
  'Learning area': 'success',
  Lesson: 'info',
  Quiz: 'violet',
  Library: 'warning',
  Career: 'golden',
}

const POPULAR = ['fractions', 'photosynthesis', 'algebra', 'cells', 'software', 'electrician', 'Kiswahili', 'digestion']

function SearchInner() {
  const { areas, db } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') ?? ''
  const [input, setInput] = useState(initialQuery)
  const [kind, setKind] = useState<SearchKind | 'all'>('all')

  useEffect(() => {
    setInput(initialQuery)
  }, [initialQuery])

  const results = useMemo(
    () => searchAll(initialQuery, areas, QUIZZES, db.resources, CAREERS),
    [initialQuery, areas, db.resources],
  )
  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const result of results) map[result.kind] = (map[result.kind] ?? 0) + 1
    return map
  }, [results])

  const filtered = kind === 'all' ? results : results.filter((result) => result.kind === kind)
  const trimmed = initialQuery.trim()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = input.trim()
    if (next.length > 0) router.push(`/search?q=${encodeURIComponent(next)}`)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Search"
        title={trimmed ? `Results for “${trimmed}”` : 'Search Elimu KE'}
        description="Search learning areas, lessons, quizzes, library resources and careers from one place."
        crumbs={[{ label: 'Search' }]}
      />

      <Card className="mb-5 p-4 sm:p-5">
        <form onSubmit={submit} role="search" className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="search-page-input" className="sr-only">Search query</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <Input
              id="search-page-input"
              type="search"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Search lessons, quizzes, library, careers…"
              className="pl-10"
            />
          </div>
          <button type="submit" className={buttonClass('primary', 'md')}>
            Search
          </button>
        </form>
        {!trimmed ? (
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Popular searches</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {POPULAR.map((term) => (
                <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-fg transition-colors hover:border-forest-300 hover:bg-forest-50 dark:hover:bg-forest-900/40">
                  {term}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {!trimmed ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="What are you looking for?"
          description="Type at least two letters in the search box above, or pick one of the popular searches."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title={`No ${kind === 'all' ? 'results' : kind.toLowerCase() + ' results'} for “${trimmed}”`}
          description={
            kind === 'all'
              ? 'Check your spelling or try a simpler word. You can also browse the Learning Hub, quizzes and library directly.'
              : `There are ${results.length} result${results.length === 1 ? '' : 's'} in other categories. Try “Everything” to see them.`
          }
          action={
            kind !== 'all' ? (
              <button type="button" onClick={() => setKind('all')} className={buttonClass('secondary', 'md')}>
                Show everything ({results.length})
              </button>
            ) : (
              <Link href="/learning-hub" className={buttonClass('primary', 'md')}>
                Browse Learning Hub
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="scrollbar-none mb-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter results by type">
            {KINDS.map((item) => {
              const count = item.id === 'all' ? results.length : counts[item.id] ?? 0
              const active = kind === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKind(item.id)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                    active
                      ? 'border-forest-700 bg-forest-700 text-white dark:border-forest-400 dark:bg-forest-400 dark:text-forest-950'
                      : 'border-line bg-surface text-muted hover:text-fg',
                  )}
                >
                  {item.label}
                  <span className={cn('rounded-full px-1.5 text-[10px]', active ? 'bg-white/20' : 'bg-surface-2')}>{count}</span>
                </button>
              )
            })}
          </div>

          <div className="space-y-3">
            {filtered.map((result) => {
              const Icon = KIND_ICON[result.kind]
              return (
                <Link
                  key={result.id}
                  href={result.href}
                  className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-4 transition-all hover:border-forest-300 hover:shadow-md sm:p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={KIND_TONE[result.kind]}>{result.kind}</Badge>
                      <span className="text-xs font-semibold text-muted">{result.meta}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold leading-snug text-fg sm:text-lg">{result.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{result.snippet}</p>
                  </div>
                  <ArrowRight className="mt-2 hidden h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
                </Link>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-24" />}>
      <SearchInner />
    </Suspense>
  )
}
