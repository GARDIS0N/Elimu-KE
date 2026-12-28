'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  Archive,
  ArrowRight,
  Bot,
  CheckCircle2,
  Database,
  ExternalLink,
  FilePlus2,
  FileText,
  Filter,
  FolderCog,
  ListChecks,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { ReviewStatusBadge } from '@/components/content/resource-experience'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Button, Card, EmptyState, Input, Select, Tabs, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import {
  LICENSE_META,
  RESOURCE_TYPES,
  REVIEW_STATUSES,
  REVIEW_STATUS_META,
  contentStats,
  curriculumPathLabel,
  isPubliclyVisible,
  resourceSearchText,
} from '@/lib/content'
import { GRADES, gradeName } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import type { LibraryResource } from '@/lib/types'
import { cn } from '@/lib/utils'

const LICENSE_TONE: Record<LibraryResource['licenseStatus'], 'success' | 'info' | 'golden' | 'violet' | 'danger' | 'warning'> = Object.fromEntries(
  Object.entries(LICENSE_META).map(([key, value]) => [key, value.tone]),
) as Record<LibraryResource['licenseStatus'], 'success' | 'info' | 'golden' | 'violet' | 'danger' | 'warning'>

function AdminContentStudioInner() {
  const { db, reviewContent } = useApp()
  const { toast } = useToast()

  const [tab, setTab] = useState<'all' | 'queue' | 'published' | 'drafts'>('all')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [gradeFilter, setGradeFilter] = useState('all')
  const [actionError, setActionError] = useState('')

  const stats = useMemo(() => contentStats(db.resources), [db.resources])

  const queueCount = db.resources.filter((resource) => resource.reviewStatus === 'in_review' || resource.reviewStatus === 'ai_draft').length
  const publishedCount = stats.approved
  const draftsCount = stats.drafts + stats.changesRequested + stats.aiDrafts

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return db.resources
      .filter((resource) => {
        if (tab === 'queue' && !['in_review', 'ai_draft', 'changes_requested'].includes(resource.reviewStatus)) return false
        if (tab === 'published' && resource.reviewStatus !== 'approved') return false
        if (tab === 'drafts' && !['draft', 'ai_draft', 'changes_requested'].includes(resource.reviewStatus)) return false
        if (tab === 'all' && statusFilter !== 'all' && resource.reviewStatus !== statusFilter) return false
        if (typeFilter !== 'all' && resource.type !== typeFilter) return false
        if (sourceFilter !== 'all' && resource.sourceId !== sourceFilter) return false
        if (gradeFilter !== 'all' && !resource.gradeIds.includes(gradeFilter)) return false
        if (q.length > 0 && !resourceSearchText(resource).includes(q)) return false
        return true
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
  }, [db.resources, tab, statusFilter, typeFilter, sourceFilter, gradeFilter, query])

  function runAction(resource: LibraryResource, action: 'approve' | 'archive' | 'restore') {
    setActionError('')
    const result = reviewContent(resource.id, action)
    if (!result.ok) {
      setActionError(result.error ?? 'The action could not be completed.')
      toast({ title: 'Action not completed', description: result.error ?? 'Please try again.', tone: 'danger' })
      return
    }
    const label = action === 'approve' ? 'published' : action === 'archive' ? 'archived' : 'restored as a draft'
    toast({ title: `Resource ${label}`, description: `“${resource.title}” was ${label}.`, tone: 'success' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Content Studio"
        title="Learning materials for PP1 to Grade 12"
        description="Add lessons, study guides, worksheets, videos, diagrams and PDFs; organise them by grade, learning area, strand and sub-strand; track each source and licence; and send AI-drafted lessons through review before learners see them."
        crumbs={[
          { label: 'Admin Overview', href: '/admin' },
          { label: 'Content Studio' },
        ]}
        actions={
          <>
            <Link href="/admin/content/review" className={buttonClass('secondary', 'md')}>
              <ListChecks className="h-4 w-4" aria-hidden="true" /> Review queue{queueCount > 0 ? ` (${queueCount})` : ''}
            </Link>
            <Link href="/admin/content/new" className={buttonClass('primary', 'md')}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Add learning material
            </Link>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{stats.approved}</p>
            <p className="mt-1 text-xs text-muted">Published for learners</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
            <ListChecks className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{queueCount}</p>
            <p className="mt-1 text-xs text-muted">Awaiting review decision</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{stats.aiDrafts}</p>
            <p className="mt-1 text-xs text-muted">AI drafts awaiting review</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
            <Database className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{stats.total}</p>
            <p className="mt-1 text-xs text-muted">Total resources • {stats.linkOut} link-out</p>
          </div>
        </Card>
      </div>

      {/* Shortcuts */}
      <div className="mb-5 grid gap-3 md:grid-cols-3">
        <Link href="/admin/content/generate" className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-fg">AI Lesson Generator</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Draft a complete CBC lesson for any grade, learning area, strand and sub-strand, then review and publish it.</p>
          </div>
          <ArrowRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link href="/admin/content/review" className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
            <ListChecks className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-fg">Review queue</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Check teacher submissions and AI drafts, approve them for learners or send them back with a note.</p>
          </div>
          <ArrowRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link href="/admin/content/sources" className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200">
            <FolderCog className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-fg">Content sources</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">See how KICD, Kenya Education Cloud, KICD OER, licensed publishers and AI are integrated — and what is still needed.</p>
          </div>
          <ArrowRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      <Tabs
        ariaLabel="Content filters"
        value={tab}
        onChange={(value) => setTab(value as typeof tab)}
        tabs={[
          { id: 'all', label: 'All resources', count: stats.total },
          { id: 'queue', label: 'Needs attention', count: queueCount + stats.changesRequested },
          { id: 'published', label: 'Published', count: publishedCount },
          { id: 'drafts', label: 'Drafts', count: draftsCount },
        ]}
        className="mb-4"
      />

      <Card className="mb-5 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <label htmlFor="cms-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Search resources
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                id="cms-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, strand, source, author, tag…"
                className="pl-10"
              />
            </div>
          </div>
          {tab === 'all' ? (
            <div>
              <label htmlFor="cms-filter-status" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
                Review status
              </label>
              <Select id="cms-filter-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">All statuses</option>
                {REVIEW_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {REVIEW_STATUS_META[status].label}
                  </option>
                ))}
              </Select>
            </div>
          ) : (
            <div className="hidden xl:block" />
          )}
          <div>
            <label htmlFor="cms-filter-type" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Type
            </label>
            <Select id="cms-filter-type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="all">All types</option>
              {RESOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="cms-filter-source" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Source
            </label>
            <Select id="cms-filter-source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
              <option value="all">All sources</option>
              {db.sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="cms-filter-grade" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Grade
            </label>
            <Select id="cms-filter-grade" value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}>
              <option value="all">All grades</option>
              {GRADES.map((grade) => (
                <option key={grade.id} value={grade.id}>
                  {grade.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {(query || typeFilter !== 'all' || sourceFilter !== 'all' || gradeFilter !== 'all' || statusFilter !== 'all') && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted">
              Showing {filtered.length} of {db.resources.length} resources
            </p>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Filter className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                setQuery('')
                setStatusFilter('all')
                setTypeFilter('all')
                setSourceFilter('all')
                setGradeFilter('all')
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      {actionError ? (
        <Alert tone="danger" title="The action could not be completed" className="mb-4">
          {actionError}
        </Alert>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title={db.resources.length === 0 ? 'No learning materials yet' : 'No resources match these filters'}
          description={
            db.resources.length === 0
              ? 'Add your first lesson, study guide, video, PDF or illustration. You can also draft a lesson with the AI Lesson Generator.'
              : 'Try a different search word or clear some filters.'
          }
          action={
            <Link href="/admin/content/new" className={buttonClass('primary', 'md')}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add learning material
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((resource) => {
            const accent = ACCENTS[resource.accent]
            const license = LICENSE_META[resource.licenseStatus]
            const publicResource = isPubliclyVisible(resource)
            const needsDecision = resource.reviewStatus === 'in_review' || resource.reviewStatus === 'ai_draft'
            return (
              <li key={resource.id}>
                <Card className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', accent.soft)}>
                      <SubjectIcon name={resource.icon} className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ReviewStatusBadge status={resource.reviewStatus} />
                        <Badge tone="neutral">{resource.type}</Badge>
                        <Badge tone={LICENSE_TONE[resource.licenseStatus]}>{license.short}</Badge>
                        {resource.deliveryMode === 'link_out' ? <Badge tone="outline">Link-out only</Badge> : null}
                        {resource.aiModel ? (
                          <Badge tone="violet">
                            <Sparkles className="h-3 w-3" aria-hidden="true" /> AI: {resource.aiModel}
                          </Badge>
                        ) : null}
                        {resource.attachments.some((attachment) => attachment.blobKey) ? (
                          <Badge tone="info">
                            <Upload className="h-3 w-3" aria-hidden="true" /> {resource.attachments.length} file{resource.attachments.length === 1 ? '' : 's'}
                          </Badge>
                        ) : null}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-fg">
                        <Link href={`/admin/content/${resource.id}`} className="hover:text-forest-700 hover:underline dark:hover:text-forest-300">
                          {resource.title}
                        </Link>
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{resource.description}</p>
                      <p className="mt-2 text-xs text-muted">
                        {curriculumPathLabel(resource)} • {resource.gradeIds.map((gradeId) => gradeName(gradeId)).join(', ') || 'No grade'}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {resource.sourceName} • by {resource.author} • {relativeTime(resource.updatedAt)}
                        {resource.submittedByName && resource.reviewStatus !== 'approved' ? ` • submitted by ${resource.submittedByName}` : ''}
                      </p>
                      {resource.reviewStatus === 'changes_requested' && resource.reviewNote ? (
                        <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-2 text-xs leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                          <strong>Reviewer note:</strong> {resource.reviewNote}
                        </p>
                      ) : null}
                      {resource.reviewStatus === 'archived' && resource.reviewNote ? (
                        <p className="mt-2 text-xs text-muted">
                          <strong className="text-fg">Archive note:</strong> {resource.reviewNote.replace(/^Archived:\s*/i, '')}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-col sm:items-stretch">
                      <Link href={`/admin/content/${resource.id}`} className={buttonClass('secondary', 'sm', 'justify-center')}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                      </Link>
                      <Link href={`/library/${resource.id}`} className={buttonClass('ghost', 'sm', 'justify-center')} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Preview
                      </Link>
                      {needsDecision ? (
                        <Button variant="primary" size="sm" leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => runAction(resource, 'approve')}>
                          Approve
                        </Button>
                      ) : null}
                      {resource.reviewStatus === 'archived' ? (
                        <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => runAction(resource, 'restore')}>
                          Restore
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => runAction(resource, 'archive')}>
                          Archive
                        </Button>
                      )}
                    </div>
                  </div>
                  {publicResource ? null : (
                    <p className="mt-3 rounded-xl bg-surface-2/50 px-3 py-2 text-[11px] leading-relaxed text-muted">
                      Not visible to learners: {REVIEW_STATUS_META[resource.reviewStatus].description}
                      {resource.deliveryMode === 'link_out' ? ' Link-out resource: learners are sent to the original source.' : ''}
                    </p>
                  )}
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-6 rounded-2xl border border-line bg-surface-2/40 p-4 text-xs leading-relaxed text-muted">
        <p className="font-bold text-fg">How delivery works</p>
        <p className="mt-1">
          <strong>Hosted on Elimu KE</strong> stores lesson text and uploaded files in this browser (IndexedDB for files) for learners on this device. Only licences that permit hosting
          (original, Creative Commons, CC0, public domain, official KICD publications with a licence note, or licensed proprietary content with an agreement note) can be hosted.{' '}
          <strong>Link to the original</strong> keeps only a title, description and link, so it is always safe for all-rights-reserved or unverified material.
        </p>
      </div>
    </div>
  )
}

export default function AdminContentStudioPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminContentStudioInner />
    </RoleGate>
  )
}
