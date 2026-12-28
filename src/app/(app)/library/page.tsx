'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Clock, ExternalLink, FileText, Library, Link2, Search, Sparkles } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { ReviewStatusBadge } from '@/components/content/resource-experience'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Card, EmptyState, Input, Select, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { LICENSE_META, RESOURCE_TYPES, isPubliclyVisible, isVisibleInLibrary, resourceSearchText } from '@/lib/content'
import { LEVELS, gradeName } from '@/lib/curriculum'
import { cn } from '@/lib/utils'

export default function LibraryPage() {
  const { user, db, progress, toggleBookmark } = useApp()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [levelFilter, setLevelFilter] = useState<string>('all')
  const [bookmarksOnly, setBookmarksOnly] = useState(false)

  const viewer = user ? { id: user.id, role: user.role } : null
  const progressMap = progress.resourceProgress ?? {}

  const visible = useMemo(() => db.resources.filter((resource) => isVisibleInLibrary(resource, viewer)), [db.resources, viewer?.id, viewer?.role])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return visible
      .filter((resource) => {
        if (typeFilter !== 'all' && resource.type !== typeFilter) return false
        if (levelFilter !== 'all' && resource.levelId !== levelFilter) return false
        if (bookmarksOnly && !progress.bookmarkedResources.includes(resource.id)) return false
        if (q.length === 0) return true
        return resourceSearchText(resource).includes(q)
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }, [visible, typeFilter, levelFilter, bookmarksOnly, query, progress.bookmarkedResources])

  const bookmarkCount = progress.bookmarkedResources.filter((id) => visible.some((resource) => resource.id === id)).length
  const pendingReview = visible.filter((resource) => !isPubliclyVisible(resource)).length
  const completedCount = visible.filter((resource) => Boolean(progressMap[resource.id]?.completedAt)).length

  return (
    <div>
      <PageHeader
        eyebrow="Digital Library"
        title="Read, save and come back later"
        description="Approved lessons, study guides, revision notes, worksheets, videos, diagrams and PDFs for PP1 to Grade 12. Each resource shows its source and licence, and you can bookmark or mark it complete to track your progress."
        crumbs={[{ label: 'Digital Library' }]}
        actions={
          <button
            type="button"
            onClick={() => setBookmarksOnly((value) => !value)}
            aria-pressed={bookmarksOnly}
            className={buttonClass(bookmarksOnly ? 'primary' : 'secondary', 'md')}
          >
            {bookmarksOnly ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
            My bookmarks ({bookmarkCount})
          </button>
        }
      />

      {pendingReview > 0 ? (
        <Alert tone="info" title="Some resources are awaiting approval" className="mb-5">
          {pendingReview} resource{pendingReview === 1 ? ' is' : 's are'} shown with a status badge because you submitted {pendingReview === 1 ? 'it' : 'them'} or you are an administrator. Only published resources appear in the public library.
        </Alert>
      ) : null}

      <Card className="mb-6 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_200px]">
          <div>
            <label htmlFor="lib-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Search the library
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                id="lib-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. fractions, photosynthesis, digestion…"
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="lib-type" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Resource type
            </label>
            <Select id="lib-type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="all">All types</option>
              {RESOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="lib-level" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Education level
            </label>
            <Select id="lib-level" value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}>
              <option value="all">All levels</option>
              {LEVELS.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>
            Showing <strong className="text-fg">{filtered.length}</strong> of {visible.length} resources
          </span>
          {user?.role === 'student' ? (
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> {completedCount} completed
            </span>
          ) : null}
        </p>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Library className="h-6 w-6" />}
          title={bookmarksOnly ? 'No bookmarked resources match' : 'No resources match your filters'}
          description={
            bookmarksOnly
              ? 'Open a resource and tap “Bookmark” to save it here for quick revision.'
              : 'Try a different search word or clear the type and level filters.'
          }
          action={
            <button
              type="button"
              className={buttonClass('secondary', 'md')}
              onClick={() => {
                setQuery('')
                setTypeFilter('all')
                setLevelFilter('all')
                setBookmarksOnly(false)
              }}
            >
              Clear all filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((resource) => {
            const accent = ACCENTS[resource.accent]
            const bookmarked = progress.bookmarkedResources.includes(resource.id)
            const completed = Boolean(progressMap[resource.id]?.completedAt)
            const publicResource = isPubliclyVisible(resource)
            const license = LICENSE_META[resource.licenseStatus]
            const isLinkOut = resource.deliveryMode === 'link_out'
            return (
              <Card key={resource.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', accent.soft)}>
                    <SubjectIcon name={resource.icon} className="h-6 w-6" />
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {!publicResource ? <ReviewStatusBadge status={resource.reviewStatus} /> : null}
                    {completed ? (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Completed
                      </Badge>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => toggleBookmark(resource.id)}
                      aria-label={bookmarked ? `Remove bookmark from ${resource.title}` : `Bookmark ${resource.title}`}
                      aria-pressed={bookmarked}
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl border transition-colors',
                        bookmarked
                          ? 'border-golden-300 bg-golden-100 text-golden-700 dark:border-golden-700 dark:bg-golden-700/25 dark:text-golden-200'
                          : 'border-line bg-surface text-muted hover:border-golden-300 hover:text-golden-700',
                      )}
                    >
                      {bookmarked ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">
                  {resource.type}
                  {resource.areaName ? ` • ${resource.areaName}` : ''}
                  {resource.deliveryMode === 'link_out' ? ' • External link' : ''}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold leading-snug tracking-tight text-fg">{resource.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{resource.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge tone="neutral">
                    <Clock className="h-3 w-3" aria-hidden="true" /> {resource.readMin} min read
                  </Badge>
                  <Badge tone="neutral">{LEVELS.find((level) => level.id === resource.levelId)?.shortName ?? resource.levelId}</Badge>
                  {resource.gradeIds.slice(0, 2).map((gradeId) => (
                    <Badge key={gradeId} tone="neutral">
                      {gradeName(gradeId)}
                    </Badge>
                  ))}
                  {resource.gradeIds.length > 2 ? <Badge tone="neutral">+{resource.gradeIds.length - 2}</Badge> : null}
                  <Badge tone={license.tone}>{license.short}</Badge>
                </div>
                <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                  {isLinkOut ? (
                    <Link2 className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Sparkles className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="min-w-0 break-words">
                    Source: {resource.sourceName} • {resource.author}
                  </span>
                </p>
                <Link href={`/library/${resource.id}`} className={buttonClass('soft', 'md', 'mt-5 w-full')}>
                  {isLinkOut ? (
                    <>
                      Open resource <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Read resource <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Link>
              </Card>
            )
          })}
        </div>
      )}

      {user?.role === 'teacher' ? (
        <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-forest-700 dark:text-forest-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-fg">Created a study guide or lesson for your class?</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">Share it with the library or draft a full lesson with the AI Lesson Generator. An administrator reviews every submission before it becomes visible to learners.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/teacher/generate" className={buttonClass('secondary', 'sm')}>
              <Sparkles className="h-4 w-4" aria-hidden="true" /> AI Lesson Generator
            </Link>
            <Link href="/teacher/resources" className={buttonClass('primary', 'sm')}>
              <FileText className="h-4 w-4" aria-hidden="true" /> Share a resource
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
