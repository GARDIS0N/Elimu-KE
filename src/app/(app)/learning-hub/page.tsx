'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Clock, ExternalLink, GraduationCap, Layers, Library, Search } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Badge, Card, EmptyState, Input, ProgressBar, Select, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { LICENSE_META, isPubliclyVisible } from '@/lib/content'
import { GRADES, LEVELS, countLessons, flattenArea, gradeNumber, levelOfGrade, type FlatLesson } from '@/lib/curriculum'
import type { LearningArea, LibraryResource } from '@/lib/types'
import { cn } from '@/lib/utils'

function lessonLessons(area: LearningArea, completed: string[]): { done: number; total: number } {
  const total = countLessons(area)
  const done = flattenArea(area).filter((entry) => completed.includes(entry.lesson.id)).length
  return { done, total }
}

/** Approved materials from the Digital Library that match a learning area (CMS integration). */
function libraryMaterialsForGrade(dbResources: LibraryResource[], gradeId: string, areaId?: string, areaName?: string): LibraryResource[] {
  return dbResources
    .filter((resource) => {
      if (!isPubliclyVisible(resource)) return false
      if (!resource.gradeIds.includes(gradeId)) return false
      if (!areaId) return true
      if (resource.areaId === areaId) return true
      return Boolean(areaName && resource.areaName === areaName && resource.areaId !== areaId && resource.gradeIds.includes(gradeId))
    })
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

function LibraryMaterials({ gradeId, areaId, areaName }: { gradeId: string; areaId: string; areaName: string }) {
  const { db, progress } = useApp()
  const items = useMemo(() => libraryMaterialsForGrade(db.resources, gradeId, areaId, areaName), [db.resources, gradeId, areaId, areaName])
  const completedMap = progress.resourceProgress ?? {}
  if (items.length === 0) return null
  return (
    <Card className="mt-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-forest-50/60 px-5 py-4 dark:bg-forest-950/20">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
            <Library className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Lessons &amp; materials from the content library
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Approved lessons, videos, worksheets, diagrams and PDFs linked to {areaName}. Each shows its source and licence.
          </p>
        </div>
        <Link href="/library" className={buttonClass('secondary', 'sm')}>
          Open Digital Library <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {items.map((resource) => {
          const accent = ACCENTS[resource.accent]
          const license = LICENSE_META[resource.licenseStatus]
          const done = Boolean(completedMap[resource.id]?.completedAt)
          const linkOut = resource.deliveryMode === 'link_out'
          return (
            <li key={resource.id}>
              <Link href={`/library/${resource.id}`} className="group flex flex-wrap items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2/50">
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', accent.soft)}>
                  <SubjectIcon name={resource.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">{resource.type}</span>
                    {resource.subStrandTitle ? <span className="text-[11px] text-muted">• {resource.subStrandTitle}</span> : null}
                    {done ? (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Completed
                      </Badge>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-bold text-fg">{resource.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {resource.description}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    <Badge tone={license.tone}>{license.short}</Badge>
                    <span>Source: {resource.sourceName}</span>
                    <span>• {resource.readMin} min</span>
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-forest-700 group-hover:underline dark:text-forest-300">
                  {linkOut ? 'Open resource' : 'Read resource'}
                  {linkOut ? <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function LearningHubInner() {
  const { user, areas, progress, db } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryGrade = searchParams.get('grade')
  const queryArea = searchParams.get('area')

  const defaultGrade = user?.gradeId ?? 'g7'
  const initialGrade = queryGrade && GRADES.some((grade) => grade.id === queryGrade) ? queryGrade : defaultGrade
  const [gradeId, setGradeId] = useState(initialGrade)
  const [areaFilter, setAreaFilter] = useState('all')
  const [search, setSearch] = useState('')

  const gradeAreas = useMemo(() => areas.filter((area) => area.gradeId === gradeId), [areas, gradeId])
  const selectedArea = gradeAreas.find((area) => area.id === queryArea)
  const completed = progress.completedLessons

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return gradeAreas.filter((area) => {
      if (areaFilter !== 'all' && area.id !== areaFilter) return false
      if (q.length === 0) return true
      if (area.name.toLowerCase().includes(q) || area.description.toLowerCase().includes(q)) return true
      return flattenArea(area).some(
        (entry) =>
          entry.lesson.title.toLowerCase().includes(q) ||
          entry.strand.title.toLowerCase().includes(q) ||
          entry.lesson.keyPoints.some((point) => point.toLowerCase().includes(q)),
      )
    })
  }, [gradeAreas, areaFilter, search])

  const gradeMaterials = useMemo(() => {
    const all = libraryMaterialsForGrade(db.resources, gradeId)
    const q = search.trim().toLowerCase()
    return all
      .filter((resource) => {
        if (areaFilter !== 'all' && resource.areaId !== areaFilter) return false
        if (q.length === 0) return true
        return `${resource.title} ${resource.description} ${resource.type} ${resource.areaName ?? ''} ${resource.strandTitle ?? ''} ${resource.subStrandTitle ?? ''} ${resource.tags.join(' ')}`.toLowerCase().includes(q)
      })
      .slice(0, 6)
  }, [db.resources, gradeId, areaFilter, search])
  const gradeMaterialsTotal = useMemo(() => libraryMaterialsForGrade(db.resources, gradeId).length, [db.resources, gradeId])

  function changeGrade(next: string) {
    setGradeId(next)
    setAreaFilter('all')
    const params = new URLSearchParams(searchParams.toString())
    params.set('grade', next)
    params.delete('area')
    router.replace(`/learning-hub?${params.toString()}`, { scroll: false })
  }

  if (selectedArea) {
    return (
      <LearningAreaView
        area={selectedArea}
        completed={completed}
        onBack={() => router.replace(`/learning-hub?grade=${gradeId}`, { scroll: false })}
      />
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Learning Hub"
        title="What would you like to learn today?"
        description="Choose a grade, pick a learning area, then open a strand to explore lessons with objectives, key points and worked examples."
        crumbs={[{ label: 'Learning Hub' }]}
      />

      <Card className="mb-6 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[200px_1fr_200px]">
          <div>
            <label htmlFor="hub-grade" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Grade
            </label>
            <Select id="hub-grade" value={gradeId} onChange={(event) => changeGrade(event.target.value)}>
              {LEVELS.map((level) => (
                <optgroup key={level.id} label={level.name}>
                  {GRADES.filter((grade) => grade.levelId === level.id).map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.name} — {grade.longName}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="hub-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Search this grade
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                id="hub-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search learning areas, strands or lessons…"
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="hub-area" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Learning area
            </label>
            <Select id="hub-area" value={areaFilter} onChange={(event) => setAreaFilter(event.target.value)}>
              <option value="all">All learning areas</option>
              {gradeAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {user?.gradeId && gradeId !== user.gradeId ? (
          <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs leading-relaxed text-sky-900 dark:bg-sky-900/40 dark:text-sky-100">
            You are viewing <strong>{GRADES.find((grade) => grade.id === gradeId)?.name}</strong> content. Your profile grade is{' '}
            {GRADES.find((grade) => grade.id === user.gradeId)?.name}.{' '}
            <button type="button" className="font-bold underline" onClick={() => changeGrade(user.gradeId as string)}>
              Jump back to my grade
            </button>
          </p>
        ) : null}
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No learning areas match your filters"
          description="Try clearing the search or choosing a different learning area."
          action={
            <button
              type="button"
              className={buttonClass('secondary', 'md')}
              onClick={() => {
                setSearch('')
                setAreaFilter('all')
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((area) => {
            const { done, total } = lessonLessons(area, completed)
            const accent = ACCENTS[area.accent]
            const hasQuiz = ['math', 'intscience', 'pretech', 'kiswahili', 'science', 'biology', 'physics', 'compsci'].includes(
              area.id.split('-').slice(1).join('-'),
            )
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => router.push(`/learning-hub?grade=${gradeId}&area=${area.id}`, { scroll: false })}
                className="group flex flex-col rounded-3xl border border-line bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', accent.soft)}>
                    <SubjectIcon name={area.icon} className="h-6 w-6" />
                  </span>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {area.isCustom ? <Badge tone="golden">Custom</Badge> : null}
                    {hasQuiz ? <Badge tone="outline">Quiz available</Badge> : null}
                  </div>
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold tracking-tight text-fg">{area.name}</h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{area.description}</p>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted">
                    <span>
                      {area.strands.length} strand{area.strands.length === 1 ? '' : 's'} • {total} lesson{total === 1 ? '' : 's'}
                    </span>
                    <span className={done === total && total > 0 ? 'text-forest-700 dark:text-forest-300' : ''}>
                      {done}/{total} done
                    </span>
                  </div>
                  <ProgressBar value={done} max={Math.max(total, 1)} tone={area.accent} size="sm" className="mt-2" label={`${area.name} progress`} />
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 dark:text-forest-300">
                  Open learning area <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>
      )}

      {gradeMaterials.length > 0 ? (
        <Card className="mt-8 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2/50 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <Library className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Lessons &amp; materials from the content library
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Approved resources for {GRADES.find((grade) => grade.id === gradeId)?.name ?? gradeId}{gradeMaterialsTotal > gradeMaterials.length ? ` • showing ${gradeMaterials.length} of ${gradeMaterialsTotal}` : ''}.
              </p>
            </div>
            <Link href="/library" className={buttonClass('secondary', 'sm')}>
              Open Digital Library <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {gradeMaterials.map((resource) => {
              const accent = ACCENTS[resource.accent]
              const license = LICENSE_META[resource.licenseStatus]
              const linkOut = resource.deliveryMode === 'link_out'
              return (
                <li key={resource.id}>
                  <Link href={`/library/${resource.id}`} className="group flex flex-wrap items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2/50">
                    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', accent.soft)}>
                      <SubjectIcon name={resource.icon} className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">
                        {resource.type}
                        {resource.areaName ? ` • ${resource.areaName}` : ''}
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-bold text-fg">{resource.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                        <Badge tone={license.tone}>{license.short}</Badge>
                        <span>Source: {resource.sourceName}</span>
                        <span>• {resource.readMin} min</span>
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-forest-700 group-hover:underline dark:text-forest-300">
                      {linkOut ? 'Open resource' : 'Read resource'}
                      {linkOut ? <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Card>
      ) : null}
    </div>
  )
}

function LearningAreaView({
  area,
  completed,
  onBack,
}: {
  area: LearningArea
  completed: string[]
  onBack: () => void
}) {
  const accent = ACCENTS[area.accent]
  const flat = flattenArea(area)
  const done = flat.filter((entry) => completed.includes(entry.lesson.id)).length
  const nextLesson = flat.find((entry) => !completed.includes(entry.lesson.id)) ?? flat[0]

  return (
    <div>
      <PageHeader
        eyebrow={`${GRADES.find((grade) => grade.id === area.gradeId)?.name ?? area.gradeId} • Learning area`}
        title={
          <span className="flex items-center gap-3">
            <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', accent.soft)}>
              <SubjectIcon name={area.icon} className="h-5.5 w-5.5" />
            </span>
            {area.name}
          </span>
        }
        description={area.description}
        crumbs={[
          { label: 'Learning Hub', href: `/learning-hub?grade=${area.gradeId}` },
          { label: GRADES.find((grade) => grade.id === area.gradeId)?.name ?? area.gradeId, href: `/learning-hub?grade=${area.gradeId}` },
          { label: area.name },
        ]}
        actions={
          <>
            <button type="button" onClick={onBack} className={buttonClass('secondary', 'md')}>
              Change learning area
            </button>
            {nextLesson ? (
              <Link href={`/learning-hub/${nextLesson.lesson.id}`} className={buttonClass('primary', 'md')}>
                {done > 0 ? 'Continue learning' : 'Start first lesson'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </>
        }
      />

      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4" aria-hidden="true" /> {area.strands.length} strand{area.strands.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> {flat.length} lesson{flat.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {done} completed
            </span>
          </div>
          <Badge tone="neutral">Demo curriculum content</Badge>
        </div>
        <ProgressBar value={done} max={Math.max(flat.length, 1)} tone={area.accent} className="mt-4" label={`${area.name} progress`} />
      </Card>

      <div className="space-y-4">
        {area.strands.map((strand, strandIndex) => {
          const strandLessons = strand.subStrands.flatMap((sub) => sub.topics.flatMap((topic) => topic.lessons))
          const strandDone = strandLessons.filter((lesson) => completed.includes(lesson.id)).length
          return (
            <Card key={strand.id} className="overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface-2/50 px-5 py-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-xs font-bold text-white dark:bg-forest-500 dark:text-forest-950">
                    {strandIndex + 1}
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold tracking-tight text-fg">{strand.title}</h2>
                    {strand.description ? <p className="mt-0.5 text-sm leading-relaxed text-muted">{strand.description}</p> : null}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {strand.isCustom ? <Badge tone="golden">School addition</Badge> : null}
                  <Badge tone={strandDone === strandLessons.length && strandLessons.length > 0 ? 'success' : 'neutral'}>
                    {strandDone}/{strandLessons.length} done
                  </Badge>
                </div>
              </div>
              <div className="divide-y divide-line">
                {strand.subStrands.map((subStrand) => (
                  <div key={subStrand.id} className="px-5 py-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Sub-strand</p>
                    <h3 className="mt-0.5 text-sm font-bold text-fg">{subStrand.title}</h3>
                    {subStrand.description ? <p className="mt-1 text-xs leading-relaxed text-muted">{subStrand.description}</p> : null}
                    <div className="mt-3 grid gap-2.5">
                      {subStrand.topics.flatMap((topic) =>
                        topic.lessons.map((lesson) => {
                          const isDone = completed.includes(lesson.id)
                          return (
                            <Link
                              key={lesson.id}
                              href={`/learning-hub/${lesson.id}`}
                              className={cn(
                                'group flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-all',
                                isDone
                                  ? 'border-forest-200 bg-forest-50/60 dark:border-forest-800 dark:bg-forest-900/30'
                                  : 'border-line bg-surface hover:border-forest-300 hover:bg-surface-2/50',
                              )}
                            >
                              <span
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                                  isDone ? 'bg-forest-600 text-white' : accent.soft,
                                )}
                              >
                                {isDone ? <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" /> : <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold text-fg">{lesson.title}</span>
                                <span className="mt-0.5 block truncate text-xs text-muted">{lesson.objective}</span>
                              </span>
                              <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold text-muted sm:inline-flex">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMin} min
                              </span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </Link>
                          )
                        }),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      <LibraryMaterials gradeId={area.gradeId} areaId={area.id} areaName={area.name} />
    </div>
  )
}

export default function LearningHubPage() {
  return (
    <Suspense fallback={<div className="h-24" />}>
      <LearningHubInner />
    </Suspense>
  )
}
