'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  Archive,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  History,
  Pencil,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { ResourceExperience, ReviewStatusBadge } from '@/components/content/resource-experience'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Button, Card, EmptyState, Modal, Tabs, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { LICENSE_META, curriculumPathLabel, isAiDrafted, publishBlockReason } from '@/lib/content'
import { gradeName } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import type { LibraryResource } from '@/lib/types'
import { cn } from '@/lib/utils'

type QueueTab = 'awaiting' | 'changes' | 'reviewed' | 'archived'

function formatDateTime(iso: string | undefined): string {
  if (!iso) return 'Not recorded'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function AdminReviewQueueInner() {
  const { db, reviewContent } = useApp()
  const { toast } = useToast()

  const awaiting = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.reviewStatus === 'in_review' || resource.reviewStatus === 'ai_draft')
        .slice()
        .sort((a, b) => ((a.submittedAt ?? a.updatedAt) < (b.submittedAt ?? b.updatedAt) ? -1 : 1)),
    [db.resources],
  )
  const changesRequested = useMemo(
    () => db.resources.filter((resource) => resource.reviewStatus === 'changes_requested').slice().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [db.resources],
  )
  const reviewed = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.reviewStatus === 'approved' && Boolean(resource.reviewedAt) && Boolean(resource.submittedBy))
        .slice()
        .sort((a, b) => ((a.reviewedAt ?? '') < (b.reviewedAt ?? '') ? 1 : -1)),
    [db.resources],
  )
  const archived = useMemo(
    () => db.resources.filter((resource) => resource.reviewStatus === 'archived').slice().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [db.resources],
  )

  const [tab, setTab] = useState<QueueTab>('awaiting')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [previewId, setPreviewId] = useState<string | null>(null)

  const previewResource = previewId ? db.resources.find((resource) => resource.id === previewId) : undefined

  function setError(id: string, message: string | undefined) {
    setErrors((current) => {
      const next = { ...current }
      if (message) next[id] = message
      else delete next[id]
      return next
    })
  }

  function approve(resource: LibraryResource) {
    setError(resource.id, undefined)
    const result = reviewContent(resource.id, 'approve')
    if (!result.ok) {
      setError(resource.id, result.error ?? 'The resource could not be approved.')
      toast({ title: 'Could not approve the resource', description: result.error ?? 'Please try again.', tone: 'danger' })
      return
    }
    toast({
      title: 'Resource published',
      description: `“${resource.title}” is now visible in the Digital Library${resource.submittedByName ? ` and ${resource.submittedByName} has been notified` : ''}.`,
      tone: 'success',
    })
  }

  function requestChanges(resource: LibraryResource) {
    const note = (notes[resource.id] ?? '').trim()
    if (note.length < 3) {
      setError(resource.id, 'Add a reviewer note (at least 3 characters) telling the author what to change.')
      return
    }
    setError(resource.id, undefined)
    const result = reviewContent(resource.id, 'request_changes', note)
    if (!result.ok) {
      setError(resource.id, result.error ?? 'The changes request could not be sent.')
      toast({ title: 'Could not request changes', description: result.error ?? 'Please try again.', tone: 'danger' })
      return
    }
    setNotes((current) => ({ ...current, [resource.id]: '' }))
    toast({ title: 'Changes requested', description: `${resource.submittedByName ?? 'The author'} has been notified with your note.`, tone: 'info' })
  }

  function archive(resource: LibraryResource) {
    setError(resource.id, undefined)
    const result = reviewContent(resource.id, 'archive')
    if (!result.ok) {
      setError(resource.id, result.error ?? 'The resource could not be archived.')
      toast({ title: 'Could not archive', description: result.error ?? 'Please try again.', tone: 'danger' })
      return
    }
    toast({ title: 'Resource archived', description: `“${resource.title}” is hidden from learners. You can restore it from the Archived tab.`, tone: 'info' })
  }

  function restore(resource: LibraryResource) {
    setError(resource.id, undefined)
    const result = reviewContent(resource.id, 'restore')
    if (!result.ok) {
      setError(resource.id, result.error ?? 'The resource could not be restored.')
      toast({ title: 'Could not restore', description: result.error ?? 'Please try again.', tone: 'danger' })
      return
    }
    toast({ title: 'Restored as a draft', description: `“${resource.title}” is back in Content Studio as a draft.` })
  }

  function rejectWithNote(resource: LibraryResource) {
    requestChanges(resource)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Content Studio"
        title="Review queue"
        description="Review teacher submissions and AI-drafted lessons before they reach learners. Approve to publish, request changes with a note, or archive outdated content. Every decision is checked against the licence and curriculum rules before it is saved."
        crumbs={[
          { label: 'Admin Overview', href: '/admin' },
          { label: 'Content Studio', href: '/admin/content' },
          { label: 'Review queue' },
        ]}
        actions={
          <>
            <Link href="/admin/content/generate" className={buttonClass('secondary', 'md')}>
              <Bot className="h-4 w-4" aria-hidden="true" /> AI Lesson Generator
            </Link>
            <Link href="/admin/content" className={buttonClass('primary', 'md')}>
              <FileText className="h-4 w-4" aria-hidden="true" /> Content Studio
            </Link>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{awaiting.length}</p>
            <p className="mt-1 text-xs text-muted">Awaiting a decision</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{db.resources.filter((resource) => resource.reviewStatus === 'ai_draft').length}</p>
            <p className="mt-1 text-xs text-muted">AI drafts need human review</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
            <XCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{changesRequested.length}</p>
            <p className="mt-1 text-xs text-muted">Waiting on author changes</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{db.resources.filter((resource) => resource.reviewStatus === 'approved').length}</p>
            <p className="mt-1 text-xs text-muted">Approved &amp; published</p>
          </div>
        </Card>
      </div>

      <Tabs
        ariaLabel="Review queue sections"
        value={tab}
        onChange={(value) => setTab(value as QueueTab)}
        tabs={[
          { id: 'awaiting', label: 'Awaiting review', count: awaiting.length },
          { id: 'changes', label: 'Changes requested', count: changesRequested.length },
          { id: 'reviewed', label: 'Recently approved', count: reviewed.length },
          { id: 'archived', label: 'Archived', count: archived.length },
        ]}
        className="mb-5"
      />

      {/* Awaiting review */}
      {tab === 'awaiting' ? (
        awaiting.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-6 w-6" />}
            title="Nothing waiting for review"
            description="When a teacher submits a resource, or when an AI draft is saved or submitted, it appears here for an administrator to review and approve."
            action={
              <Link href="/admin/content/generate" className={buttonClass('secondary', 'md')}>
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Draft a lesson with AI
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {awaiting.map((resource) => {
              const accent = ACCENTS[resource.accent]
              const license = LICENSE_META[resource.licenseStatus]
              const ai = isAiDrafted(resource)
              const blockers = publishBlockReason(resource)
              const error = errors[resource.id]
              return (
                <Card key={resource.id} className="overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-amber-50/60 px-5 py-4 dark:bg-amber-950/20">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ReviewStatusBadge status={resource.reviewStatus} />
                        <Badge tone="neutral">{resource.type}</Badge>
                        {resource.deliveryMode === 'link_out' ? <Badge tone="outline">Link-out only</Badge> : null}
                        <Badge tone={license.tone}>{license.short}</Badge>
                        {ai ? (
                          <Badge tone="violet">
                            <Sparkles className="h-3 w-3" aria-hidden="true" /> AI draft{resource.aiModel ? ` • ${resource.aiModel}` : ''}
                          </Badge>
                        ) : null}
                        {resource.gradeIds.map((gradeId) => (
                          <Badge key={gradeId} tone="outline">
                            {gradeName(gradeId)}
                          </Badge>
                        ))}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">{resource.title}</h2>
                      <p className="mt-1 text-xs text-muted">
                        {resource.updatedAt ? `Last updated ${relativeTime(resource.updatedAt)}` : `Created ${relativeTime(resource.createdAt)}`}
                        {' • '}Source: {resource.sourceName} • Author: {resource.author}
                      </p>
                      {resource.submittedBy ? (
                        <p className="mt-0.5 text-xs text-muted">
                          Submitted by {resource.submittedByName ?? 'Teacher'} on {formatDateTime(resource.submittedAt ?? resource.updatedAt)}
                          {resource.submittedBy ? ` • ${db.users.find((item) => item.id === resource.submittedBy)?.email ?? ''}` : ''}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-muted">
                          {ai ? 'Created in the AI Lesson Generator' : 'Added by an administrator'} • {formatDateTime(resource.updatedAt)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', accent.soft)}>
                        <SubjectIcon name={resource.icon} className="h-5 w-5" />
                      </span>
                      <div className="text-right">
                        <p>{resource.readMin} min read</p>
                        <p>{curriculumPathLabel(resource)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-5">
                    <p className="text-sm font-semibold leading-relaxed text-fg">{resource.description}</p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => setPreviewId(resource.id)}>
                        Preview full material
                      </Button>
                      <Link href={`/admin/content/${resource.id}`} className={buttonClass('ghost', 'sm')}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Open in editor
                      </Link>
                      <Link href={`/library/${resource.id}`} target="_blank" rel="noopener noreferrer" className={buttonClass('ghost', 'sm')}>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Open page in new tab
                      </Link>
                    </div>

                    <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
                      <div className="rounded-2xl border border-line bg-surface-2/30 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted">Summary of content</p>
                        {ai && resource.lesson ? (
                          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted">
                            <li>• {resource.lesson.introduction || 'No introduction'}</li>
                            <li>• {resource.lesson.sections.length} explanation section{resource.lesson.sections.length === 1 ? '' : 's'}, {resource.lesson.examples.length} worked example{resource.lesson.examples.length === 1 ? '' : 's'}</li>
                            <li>• {resource.lesson.practiceQuestions.length} practice question{resource.lesson.practiceQuestions.length === 1 ? '' : 's'}, {resource.lesson.quizQuestions.length} quiz question{resource.lesson.quizQuestions.length === 1 ? '' : 's'}</li>
                            <li>• {resource.lesson.objectives.length} learning objective{resource.lesson.objectives.length === 1 ? '' : 's'}</li>
                          </ul>
                        ) : resource.body.length > 0 ? (
                          <div className="mt-2 space-y-2">
                            {resource.body.slice(0, 2).map((section, index) => (
                              <div key={`${section.heading}-${index}`}>
                                <p className="text-xs font-bold text-fg">{section.heading}</p>
                                <p className="line-clamp-3 text-xs leading-relaxed text-fg/80">{section.paragraphs.join(' ')}{section.bullets?.length ? ` • ${section.bullets.join(' • ')}` : ''}</p>
                              </div>
                            ))}
                            {resource.body.length > 2 ? <p className="text-xs font-semibold text-muted">+ {resource.body.length - 2} more section{resource.body.length - 2 === 1 ? '' : 's'}</p> : null}
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-muted">No preview text. {resource.deliveryMode === 'link_out' ? 'This is a link-out record.' : 'Uploaded media will be shown to learners.'}</p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-line bg-surface-2/30 p-4 text-xs leading-relaxed text-muted">
                        <p className="font-bold text-fg">Licence &amp; attribution</p>
                        <p className="mt-1">{license.label}</p>
                        {resource.licenseNotes ? <p className="mt-1">“{resource.licenseNotes}”</p> : <p className="mt-1 italic">No licence note recorded.</p>}
                        <p className="mt-1">Attachments: {resource.attachments.length}</p>
                      </div>
                    </div>

                    {blockers ? (
                      <Alert tone="warning" title="This resource cannot be approved yet" className="mt-4">
                        {blockers}
                      </Alert>
                    ) : null}

                    <div className="mt-4">
                      <label htmlFor={`review-note-${resource.id}`} className="mb-1.5 block text-sm font-semibold text-fg">
                        Reviewer note <span className="font-normal text-muted">(required when requesting changes, optional when approving)</span>
                      </label>
                      <Textarea
                        id={`review-note-${resource.id}`}
                        value={notes[resource.id] ?? ''}
                        onChange={(event) => {
                          setNotes((current) => ({ ...current, [resource.id]: event.target.value }))
                          setError(resource.id, undefined)
                        }}
                        placeholder="e.g. Great lesson structure — please add a Kenyan local example and check the answer to quiz question 2."
                        className="min-h-[72px]"
                        maxLength={500}
                      />
                    </div>

                    {error ? (
                      <Alert tone="danger" title="Check this before continuing" className="mt-3">
                        {error}
                      </Alert>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button variant="primary" onClick={() => approve(resource)} leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
                        Approve and publish
                      </Button>
                      <Button variant="secondary" onClick={() => rejectWithNote(resource)} leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />} className="!text-rose-600 dark:!text-rose-300">
                        Request changes
                      </Button>
                      <Button variant="ghost" onClick={() => archive(resource)} leftIcon={<Archive className="h-4 w-4" aria-hidden="true" />}>
                        Archive
                      </Button>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted">
                      Approving publishes the material to the Digital Library immediately and notifies the author. AI-drafted content is never shown to learners before approval.
                    </p>
                  </div>
                </Card>
              )
            })}
          </div>
        )
      ) : null}

      {/* Changes requested */}
      {tab === 'changes' ? (
        changesRequested.length === 0 ? (
          <EmptyState
            icon={<XCircle className="h-6 w-6" />}
            title="No resources waiting on author changes"
            description="Resources sent back with a reviewer note appear here until the author edits and resubmits them, or an administrator approves them after the fixes are made."
          />
        ) : (
          <div className="space-y-4">
            {changesRequested.map((resource) => {
              const blockers = publishBlockReason(resource)
              const error = errors[resource.id]
              return (
                <Card key={resource.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ReviewStatusBadge status={resource.reviewStatus} />
                        <Badge tone="neutral">{resource.type}</Badge>
                        {resource.gradeIds.map((gradeId) => (
                          <Badge key={gradeId} tone="outline">
                            {gradeName(gradeId)}
                          </Badge>
                        ))}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">{resource.title}</h2>
                      <p className="mt-1 text-xs text-muted">
                        {resource.submittedByName ?? resource.author} • {resource.sourceName} • updated {relativeTime(resource.updatedAt)}
                        {resource.reviewedByName ? ` • reviewed by ${resource.reviewedByName}` : ''}
                      </p>
                      {resource.reviewNote ? (
                        <p className="mt-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                          <strong>Reviewer note:</strong> {resource.reviewNote}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/content/${resource.id}`} className={buttonClass('secondary', 'sm')}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Open in editor
                      </Link>
                      <Button variant="primary" size="sm" onClick={() => approve(resource)} disabled={Boolean(blockers)} leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}>
                        Approve now
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => archive(resource)} leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}>
                        Archive
                      </Button>
                    </div>
                  </div>
                  {blockers ? (
                    <Alert tone="warning" className="mt-3" title="Fix before approving">
                      {blockers}
                    </Alert>
                  ) : null}
                  {error ? (
                    <Alert tone="danger" className="mt-3">
                      {error}
                    </Alert>
                  ) : null}
                </Card>
              )
            })}
          </div>
        )
      ) : null}

      {/* Recently approved */}
      {tab === 'reviewed' ? (
        reviewed.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title="No reviewed submissions yet"
            description="Approved teacher and AI-drafted resources will be listed here with who approved them and when."
          />
        ) : (
          <Card className="p-5">
            <ul className="divide-y divide-line">
              {reviewed.map((resource) => (
                <li key={resource.id} className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200">
                    <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-fg">{resource.title}</p>
                    <p className="text-xs text-muted">
                      {resource.type} • by {resource.submittedByName ?? resource.author} • approved by {resource.reviewedByName ?? 'Administrator'} on {formatDateTime(resource.reviewedAt)}
                      {isAiDrafted(resource) ? ' • AI-assisted' : ''}
                    </p>
                  </div>
                  <Badge tone="success">Published</Badge>
                  <Button variant="ghost" size="sm" onClick={() => archive(resource)} leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}>
                    Archive
                  </Button>
                  <Link href={`/library/${resource.id}`} className={buttonClass('ghost', 'sm')}>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )
      ) : null}

      {/* Archived */}
      {tab === 'archived' ? (
        archived.length === 0 ? (
          <EmptyState
            icon={<Archive className="h-6 w-6" />}
            title="No archived resources"
            description="Outdated materials can be archived instead of deleted. Archived resources stay hidden from learners and can be restored as drafts at any time."
          />
        ) : (
          <Card className="p-5">
            <ul className="divide-y divide-line">
              {archived.map((resource) => (
                <li key={resource.id} className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted">
                    <Archive className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-fg">{resource.title}</p>
                    <p className="text-xs text-muted">
                      {resource.type} • {resource.sourceName} • archived {relativeTime(resource.updatedAt)}
                      {resource.reviewNote ? ` • ${resource.reviewNote}` : ''}
                    </p>
                  </div>
                  <ReviewStatusBadge status={resource.reviewStatus} />
                  <Button variant="secondary" size="sm" onClick={() => restore(resource)} leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}>
                    Restore as draft
                  </Button>
                  <Link href={`/admin/content/${resource.id}`} className={buttonClass('ghost', 'sm')}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Open
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )
      ) : null}

      {errors && Object.keys(errors).length > 0 && tab !== 'awaiting' && tab !== 'changes' ? (
        <Alert tone="danger" className="mt-4" title="Some actions could not be completed">
          {Object.values(errors).join(' ')}
        </Alert>
      ) : null}

      <Modal
        open={Boolean(previewResource)}
        onClose={() => setPreviewId(null)}
        title={previewResource ? `Preview: ${previewResource.title}` : 'Preview'}
        description={
          previewResource
            ? `This is how learners and reviewers see the material. ${previewResource.reviewStatus === 'approved' ? 'It is published.' : 'It is not visible to learners until approved.'}`
            : undefined
        }
        size="xl"
        footer={
          previewResource ? (
            <>
              <Link href={`/library/${previewResource.id}`} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open full page
              </Link>
              <Button variant="secondary" onClick={() => setPreviewId(null)}>
                Close preview
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setPreviewId(null)}>
              Close
            </Button>
          )
        }
      >
        {previewResource ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <ReviewStatusBadge status={previewResource.reviewStatus} />
              <Badge tone="neutral">{previewResource.type}</Badge>
              {previewResource.attachments.length > 0 ? <Badge tone="info">{previewResource.attachments.length} attachment{previewResource.attachments.length === 1 ? '' : 's'}</Badge> : null}
            </div>
            <ResourceExperience resource={previewResource} preview />
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

export default function AdminReviewQueuePage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminReviewQueueInner />
    </RoleGate>
  )
}
