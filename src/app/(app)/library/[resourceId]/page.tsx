'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Bookmark, BookmarkCheck, Clock, Library, Pencil, Printer } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { ResourceExperience } from '@/components/content/resource-experience'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Card, EmptyState, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { REVIEW_STATUS_META, canViewResource, isPubliclyVisible } from '@/lib/content'
import { LEVELS, gradeName } from '@/lib/curriculum'
import { cn } from '@/lib/utils'

export default function LibraryResourcePage() {
  const params = useParams<{ resourceId: string }>()
  const resourceId = decodeURIComponent(params.resourceId ?? '')
  const { user, db, progress, toggleBookmark } = useApp()
  const resource = db.resources.find((item) => item.id === resourceId)
  const viewer = user ? { id: user.id, role: user.role } : null
  const canView = Boolean(resource && canViewResource(resource, viewer))

  if (!resource || !canView) {
    return (
      <EmptyState
        icon={<Library className="h-6 w-6" />}
        title="Resource not available"
        description="This resource may not exist, or it may still be waiting for administrator approval."
        action={
          <Link href="/library" className={buttonClass('primary', 'md')}>
            Back to the library
          </Link>
        }
      />
    )
  }

  const accent = ACCENTS[resource.accent]
  const bookmarked = progress.bookmarkedResources.includes(resource.id)
  const publicResource = isPubliclyVisible(resource)
  const statusMeta = REVIEW_STATUS_META[resource.reviewStatus]
  const related = db.resources
    .filter(
      (item) =>
        item.id !== resource.id &&
        isPubliclyVisible(item) &&
        (item.areaId === resource.areaId || item.levelId === resource.levelId),
    )
    .sort((a, b) => {
      const aSameArea = a.areaId && a.areaId === resource.areaId ? 1 : 0
      const bSameArea = b.areaId && b.areaId === resource.areaId ? 1 : 0
      return bSameArea - aSameArea || (a.createdAt < b.createdAt ? 1 : -1)
    })
    .slice(0, 3)

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print">
        <PageHeader
          crumbs={[{ label: 'Digital Library', href: '/library' }, { label: resource.title }]}
          eyebrow={`${resource.type}${resource.areaName ? ` • ${resource.areaName}` : ''}`}
          title={resource.title}
          description={resource.description}
          actions={
            <>
              {user?.role === 'admin' ? (
                <Link href={`/admin/content/${resource.id}`} className={buttonClass('ghost', 'md')}>
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit in Content Studio
                </Link>
              ) : null}
              <button type="button" onClick={() => toggleBookmark(resource.id)} className={buttonClass(bookmarked ? 'primary' : 'secondary', 'md')} aria-pressed={bookmarked}>
                {bookmarked ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button type="button" onClick={() => window.print()} className={buttonClass('secondary', 'md')}>
                <Printer className="h-4 w-4" aria-hidden="true" /> Print
              </button>
            </>
          }
        />
      </div>

      {!publicResource ? (
        <Alert
          tone={resource.reviewStatus === 'changes_requested' ? 'danger' : resource.reviewStatus === 'archived' ? 'info' : 'warning'}
          title={
            resource.reviewStatus === 'changes_requested'
              ? 'Changes requested by the reviewer'
              : resource.reviewStatus === 'archived'
                ? 'This resource is archived'
                : resource.reviewStatus === 'ai_draft'
                  ? 'AI draft — awaiting human review'
                  : 'Not yet approved for learners'
          }
          className="no-print mb-5"
        >
          <p>
            {resource.reviewStatus === 'archived'
              ? 'Archived resources are hidden from learners and only visible to administrators. An administrator can restore it as a draft from Content Studio.'
              : resource.reviewStatus === 'changes_requested'
                ? 'This submission was sent back for changes. The author can edit it from their submissions page or the reviewer can update it in Content Studio.'
                : `Only administrators${resource.submittedBy && user?.id === resource.submittedBy ? ' and you as the author' : ''} can see this resource until it is reviewed and approved for the library.`}
          </p>
          {resource.reviewNote ? <p className="mt-1 font-semibold">Reviewer note: {resource.reviewNote}</p> : null}
        </Alert>
      ) : null}

      <Card className="overflow-hidden">
        <div className={cn('no-print flex flex-wrap items-center gap-3 border-b border-line px-5 py-4 sm:px-8', accent.soft)}>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface/70">
            <SubjectIcon name={resource.icon} className="h-5.5 w-5.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">{resource.type}</p>
            <p className="text-sm font-semibold">
              {resource.areaName ?? 'General study resource'}
              {resource.strandTitle ? ` • ${resource.strandTitle}` : ''}
              {resource.subStrandTitle ? ` • ${resource.subStrandTitle}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {resource.gradeIds.slice(0, 3).map((gradeId) => (
              <span key={gradeId} className="rounded-full bg-surface/70 px-3 py-1 text-xs font-bold">
                {gradeName(gradeId)}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/70 px-3 py-1 text-xs font-bold">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {resource.readMin} min read
            </span>
          </div>
        </div>

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <ResourceExperience resource={resource} preview={!publicResource} />
        </div>
      </Card>

      {related.length > 0 ? (
        <div className="no-print mt-8">
          <h2 className="font-display text-lg font-semibold text-fg">More to read</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {related.map((item) => {
              const itemAccent = ACCENTS[item.accent]
              return (
                <Link key={item.id} href={`/library/${item.id}`} className="group rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', itemAccent.soft)}>
                    <SubjectIcon name={item.icon} className="h-4.5 w-4.5" />
                  </span>
                  <p className="mt-3 text-xs font-semibold text-forest-600 dark:text-forest-300">{item.type}</p>
                  <p className="mt-1 text-sm font-bold leading-snug text-fg">{item.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {LEVELS.find((level) => level.id === item.levelId)?.shortName} • {item.gradeIds.map((g) => gradeName(g)).join(', ')}
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="no-print mt-6 text-xs text-muted">
          Status: {statusMeta.label}. {statusMeta.description}
        </p>
      )}
    </div>
  )
}
