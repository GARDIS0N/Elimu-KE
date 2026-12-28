'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Link2,
  Plus,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Select, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import {
  DELIVERY_MODE_META,
  EXTERNAL_MEDIA_KINDS,
  LICENSE_META,
  LICENSE_STATUSES,
  MAX_UPLOAD_BYTES,
  MEDIA_KIND_META,
  RESOURCE_TYPES,
  RESOURCE_TYPE_META,
  REVIEW_STATUS_META,
  UPLOAD_ACCEPT,
  UPLOAD_MEDIA_KINDS,
  bodyFromLesson,
  defaultAccentForType,
  formatBytes,
  isUploadKind,
  isValidHttpUrl,
  lessonHasContent,
  licenseAllowsHosting,
  normalizeResource,
  parseLines,
  parseSectionText,
  parseTags,
  publishBlockReason,
  sectionToEditorText,
  validateUpload,
} from '@/lib/content'
import { GRADES, LEVELS, gradeName, levelOfGrade } from '@/lib/curriculum'
import { generateId } from '@/lib/engine'
import { deleteMediaBlob, putMediaBlob } from '@/lib/media-store'
import { BUILT_IN_SOURCE_IDS, selectableSources } from '@/lib/sources'
import type {
  Accent,
  DeliveryMode,
  LicenseStatus,
  LibraryResource,
  MediaKind,
  ResourceAttachment,
  ResourceLike,
  ResourceType,
} from '@/lib/types'
// `LibraryResource` is used in the helper signatures below.
import { cn } from '@/lib/utils'
import { LessonContentEditor } from './lesson-content-editor'
import {
  emptyLessonDraft,
  lessonContentFromDraft,
  lessonDraftFromContent,
  newSectionDraft,
  type LessonDraft,
  type LessonSectionDraft,
} from './lesson-draft'

const ACCENT_OPTIONS: Accent[] = ['forest', 'golden', 'sky', 'violet', 'rose', 'amber', 'teal', 'orange']
const LINK_KIND_OPTIONS: MediaKind[] = EXTERNAL_MEDIA_KINDS

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function bodyToDraft(resource: LibraryResource): LessonSectionDraft[] {
  if (resource.body.length === 0) return [{ key: generateId('sec-'), heading: 'Overview', text: '' }]
  return resource.body.map((section) => ({
    key: generateId('sec-'),
    heading: section.heading,
    text: sectionToEditorText(section),
  }))
}

function Toggle2({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: DeliveryMode; label: string }[]
  value: DeliveryMode
  onChange: (next: DeliveryMode) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2 sm:grid-cols-2">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-xl border px-3.5 py-3 text-left transition-colors',
              active
                ? 'border-forest-600 bg-forest-50 text-forest-900 dark:border-forest-400 dark:bg-forest-900/40 dark:text-forest-100'
                : 'border-line bg-surface text-muted hover:border-forest-300 hover:text-fg',
            )}
          >
            <span className="block text-sm font-bold">{option.label}</span>
            <span className="mt-0.5 block text-xs leading-relaxed opacity-80">{DELIVERY_MODE_META[option.value].description}</span>
          </button>
        )
      })}
    </div>
  )
}

export function ResourceEditor({ resourceId }: { resourceId?: string }) {
  const router = useRouter()
  const { toast } = useToast()
  const { user, areas, db, saveResource, reviewContent, deleteContent } = useApp()

  const existing = resourceId ? db.resources.find((item) => item.id === resourceId) : undefined
  const isNew = !resourceId
  const sources = selectableSources(db.sources)

  const [initializedFor, setInitializedFor] = useState<string | null>(null)

  /* ----- core metadata ----- */
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<ResourceType>('Lesson')
  const [accent, setAccent] = useState<Accent>('forest')
  const [accentTouched, setAccentTouched] = useState(false)
  const [gradeIds, setGradeIds] = useState<string[]>(['g7'])
  const [areaId, setAreaId] = useState('')
  const [strandId, setStrandId] = useState('')
  const [subStrandId, setSubStrandId] = useState('')
  const [topicTitle, setTopicTitle] = useState('')
  const [sourceId, setSourceId] = useState<string>(BUILT_IN_SOURCE_IDS.educatorOriginals)
  const [author, setAuthor] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('hosted')
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>('original')
  const [licenseNotes, setLicenseNotes] = useState('')
  const [publicationDate, setPublicationDate] = useState(todayIso())
  const [tagsText, setTagsText] = useState('')
  const [aiModel, setAiModel] = useState('')

  /* ----- content ----- */
  const [lessonDraft, setLessonDraft] = useState<LessonDraft>(() => emptyLessonDraft())
  const [bodySections, setBodySections] = useState<LessonSectionDraft[]>(() => [{ key: generateId('sec-'), heading: 'Overview', text: '' }])
  const [objectivesText, setObjectivesText] = useState('')

  /* ----- attachments ----- */
  const [attachments, setAttachments] = useState<ResourceAttachment[]>([])
  const [uploadKind, setUploadKind] = useState<MediaKind>('pdf')
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadAlt, setUploadAlt] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [fileInputKey, setFileInputKey] = useState(0)

  const [linkKind, setLinkKind] = useState<MediaKind>('video_link')
  const [linkTitle, setLinkTitle] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [linkCaption, setLinkCaption] = useState('')
  const [linkEmbed, setLinkEmbed] = useState(false)
  const [linkError, setLinkError] = useState('')

  const [error, setError] = useState('')
  const [confirmAction, setConfirmAction] = useState<'delete' | null>(null)
  const [showChangesNote, setShowChangesNote] = useState(false)
  const [changesNote, setChangesNote] = useState('')
  const [changesNoteError, setChangesNoteError] = useState('')

  // Initialise the form from the resource once the store is ready (existing resource).
  if (existing && initializedFor !== existing.id) {
    setInitializedFor(existing.id)
    setTitle(existing.title)
    setDescription(existing.description)
    setType(existing.type)
    setAccent(existing.accent)
    setAccentTouched(true)
    setGradeIds(existing.gradeIds.length > 0 ? existing.gradeIds : ['g7'])
    setAreaId(existing.areaId ?? '')
    setStrandId(existing.strandId ?? '')
    setSubStrandId(existing.subStrandId ?? '')
    setTopicTitle(existing.topicTitle ?? '')
    setSourceId(existing.sourceId)
    setAuthor(existing.author)
    setSourceUrl(existing.sourceUrl ?? '')
    setDeliveryMode(existing.deliveryMode)
    setLicenseStatus(existing.licenseStatus)
    setLicenseNotes(existing.licenseNotes ?? '')
    setPublicationDate(existing.publicationDate)
    setTagsText(existing.tags.join(', '))
    setAiModel(existing.aiModel ?? '')
    if (existing.lesson && lessonHasContent(existing.lesson)) {
      setLessonDraft(lessonDraftFromContent(existing.lesson))
    } else {
      const empty = emptyLessonDraft()
      setLessonDraft({ ...empty, objectives: existing.objectives.join('\n') })
    }
    setBodySections(bodyToDraft(existing))
    setObjectivesText(existing.objectives.join('\n'))
    setAttachments(existing.attachments)
    if (existing.deliveryMode === 'link_out' && existing.attachments.some((a) => !isUploadKind(a.kind))) {
      const firstLink = existing.attachments.find((a) => !isUploadKind(a.kind))
      if (firstLink) {
        setLinkKind(firstLink.kind)
        setLinkTitle(firstLink.title)
        setLinkUrl(firstLink.url ?? '')
        setLinkCaption(firstLink.caption ?? '')
        setLinkEmbed(Boolean(firstLink.embed))
      }
    }
  }
  if (isNew && initializedFor !== 'new') {
    setInitializedFor('new')
    if (user) setAuthor(user.name)
  }

  const area = useMemo(() => (areaId ? areas.find((item) => item.id === areaId) : undefined), [areas, areaId])
  const strand = useMemo(() => (strandId && area ? area.strands.find((item) => item.id === strandId) : undefined), [area, strandId])
  const subStrand = useMemo(() => (subStrandId && strand ? strand.subStrands.find((item) => item.id === subStrandId) : undefined), [strand, subStrandId])

  const areaChoices = useMemo(() => {
    const selected = new Set(gradeIds)
    return areas.filter((item) => selected.has(item.gradeId))
  }, [areas, gradeIds])

  const source = sources.find((item) => item.id === sourceId)
  const hostingAllowed = deliveryMode === 'hosted' && licenseAllowsHosting(licenseStatus)
  const isLesson = type === 'Lesson'

  /* ----- readiness check (publish gate preview) ----- */
  const readiness = useMemo(() => {
    const lesson = isLesson && deliveryMode === 'hosted' ? lessonContentFromDraft(lessonDraft) : undefined
    const body =
      deliveryMode !== 'hosted'
        ? []
        : bodySections
            .map((section) => ({ heading: section.heading.trim(), ...parseSectionText(section.text) }))
            .filter((section) => section.heading.length > 0 && (section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0))
            .map((section) => ({ heading: section.heading, paragraphs: section.paragraphs, ...(section.bullets?.length ? { bullets: section.bullets } : {}) }))
    const lessonForSave = lesson && (lessonHasContent(lesson) || isLesson) ? lesson : undefined
    const objectives = isLesson ? (lessonForSave?.objectives ?? []) : parseLines(objectivesText)
    const candidateLike: ResourceLike = {
      id: existing?.id ?? 'preview',
      title: title.trim() || 'Untitled',
      description: description.trim(),
      type,
      levelId: levelOfGrade(gradeIds[0] ?? 'g7'),
      gradeIds,
      accent,
      icon: existing?.icon ?? 'FileText',
      body: body.length > 0 ? body : lessonForSave ? bodyFromLesson(lessonForSave) : [],
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      objectives,
      ...(lessonForSave ? { lesson: lessonForSave } : {}),
      sourceId,
      sourceName: source?.name ?? 'Unknown source',
      author: author.trim(),
      ...(sourceUrl.trim() ? { sourceUrl: sourceUrl.trim() } : {}),
      deliveryMode,
      licenseStatus,
      ...(licenseNotes.trim() ? { licenseNotes: licenseNotes.trim() } : {}),
      publicationDate,
      attachments,
      ...(aiModel ? { aiModel } : {}),
    }
    const candidate = normalizeResource({ ...candidateLike, reviewStatus: 'draft' })
    const block = publishBlockReason(candidate)
    const lessonWordCount = lesson && lessonHasContent(lesson) ? JSON.stringify(lesson).split(/\s+/).filter(Boolean).length : 0
    return { block, candidate, lessonWordCount }
  }, [
    accent,
    aiModel,
    areaId,
    attachments,
    author,
    bodySections,
    deliveryMode,
    description,
    existing,
    gradeIds,
    isLesson,
    lessonDraft,
    licenseNotes,
    licenseStatus,
    objectivesText,
    publicationDate,
    source,
    sourceId,
    sourceUrl,
    title,
    type,
    strandId,
    subStrandId,
  ])

  if (!user) return null

  if (!isNew && !existing) {
    return (
      <EmptyState
        icon={<FileText className="h-6 w-6" />}
        title="Resource not found"
        description="This learning material may have been deleted or the link is out of date."
        action={
          <Link href="/admin/content" className={buttonClass('primary', 'md')}>
            Back to Content Studio
          </Link>
        }
      />
    )
  }

  const existingStatus = existing?.reviewStatus
  const canApproveDirectly = !existingStatus || ['draft', 'ai_draft', 'in_review', 'changes_requested'].includes(existingStatus)
  const canSubmit = !existingStatus || ['draft', 'ai_draft', 'changes_requested'].includes(existingStatus)
  const editingPublished = existingStatus === 'approved'
  const editingArchived = existingStatus === 'archived'

  function toggleGrade(gradeId: string) {
    setGradeIds((current) => {
      const next = current.includes(gradeId) ? current.filter((id) => id !== gradeId) : [...current, gradeId]
      const currentArea = areaId ? areas.find((item) => item.id === areaId) : undefined
      if (currentArea && !next.includes(currentArea.gradeId)) {
        setAreaId('')
        setStrandId('')
        setSubStrandId('')
      }
      return next
    })
  }

  function handleAreaChange(next: string) {
    setAreaId(next)
    setStrandId('')
    setSubStrandId('')
    const match = areas.find((item) => item.id === next)
    if (match && !accentTouched && isNew) setAccent(match.accent)
  }

  function handleStrandChange(next: string) {
    setStrandId(next)
    setSubStrandId('')
  }

  function handleSubStrandChange(next: string) {
    setSubStrandId(next)
    const match = strand?.subStrands.find((item) => item.id === next)
    if (match && !topicTitle.trim()) setTopicTitle(match.title)
  }

  function handleTypeChange(next: ResourceType) {
    setType(next)
    if (!accentTouched) setAccent(defaultAccentForType(next))
  }

  function updateBodySection(index: number, partial: Partial<LessonSectionDraft>) {
    setBodySections((current) => current.map((item, i) => (i === index ? { ...item, ...partial } : item)))
  }

  /* ----- uploads ----- */
  async function handleAddUpload() {
    setUploadError('')
    if (!licenseAllowsHosting(licenseStatus)) {
      setUploadError(
        `The licence “${LICENSE_META[licenseStatus].short}” does not permit hosting uploaded files on Elimu KE. Verify the licence and record a licence note, or switch to “Link to the original”.`,
      )
      return
    }
    if (deliveryMode === 'link_out') {
      setUploadError('Link-out records cannot store uploaded files. Switch to “Host on Elimu KE” with a licence that permits hosting.')
      return
    }
    if (!isUploadKind(uploadKind)) {
      setUploadError('Choose a supported upload type.')
      return
    }
    if (!uploadFile) {
      setUploadError('Choose a file to upload first.')
      return
    }
    const validation = validateUpload(uploadKind, uploadFile)
    if (validation) {
      setUploadError(validation)
      return
    }
    setUploading(true)
    try {
      const blobKey = generateId('blob-')
      await putMediaBlob(blobKey, uploadFile, uploadFile.name)
      const attachment: ResourceAttachment = {
        id: generateId('att-'),
        kind: uploadKind,
        title: uploadTitle.trim() || uploadFile.name,
        fileName: uploadFile.name,
        mimeType: uploadFile.type || '',
        sizeBytes: uploadFile.size,
        blobKey,
        addedAt: new Date().toISOString(),
        ...(uploadAlt.trim() ? { altText: uploadAlt.trim() } : {}),
      }
      setAttachments((current) => [...current, attachment])
      setUploadFile(null)
      setUploadTitle('')
      setUploadAlt('')
      setFileInputKey((value) => value + 1)
      toast({
        title: 'File stored on this device',
        description: `${attachment.title} was added. Save the resource to keep it attached.`,
        tone: 'success',
      })
    } catch (uploadFailure) {
      setUploadError(uploadFailure instanceof Error ? uploadFailure.message : 'The file could not be stored in this browser.')
    } finally {
      setUploading(false)
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setUploadFile(file)
    setUploadError('')
    if (file && !uploadTitle.trim()) setUploadTitle(file.name.replace(/\.[^.]+$/, ''))
  }

  function handleAddLink() {
    setLinkError('')
    const cleanUrl = linkUrl.trim()
    if (!linkTitle.trim()) {
      setLinkError('Give the link a short title.')
      return
    }
    if (!isValidHttpUrl(cleanUrl)) {
      setLinkError('Enter a full web address starting with http:// or https://.')
      return
    }
    if (attachments.some((item) => item.url === cleanUrl)) {
      setLinkError('That link has already been added.')
      return
    }
    const attachment: ResourceAttachment = {
      id: generateId('att-'),
      kind: linkKind,
      title: linkTitle.trim(),
      url: cleanUrl,
      ...(linkKind === 'video_link' || linkKind === 'audio_link' ? { embed: linkEmbed } : {}),
      ...(linkCaption.trim() ? { caption: linkCaption.trim() } : {}),
      addedAt: new Date().toISOString(),
    }
    setAttachments((current) => [...current, attachment])
    if (deliveryMode === 'hosted' && !sourceUrl.trim() && linkKind !== 'link') {
      // keep the source URL field empty unless the admin explicitly fills it; the first attachment is used as the link
    }
    setLinkTitle('')
    setLinkUrl('')
    setLinkCaption('')
    setLinkEmbed(false)
  }

  async function removeAttachment(attachment: ResourceAttachment) {
    setAttachments((current) => current.filter((item) => item.id !== attachment.id))
    // Saved uploads are cleaned up by the store when the change is saved (so cancelling keeps them).
    const alreadySaved = Boolean(existing?.attachments.some((item) => item.blobKey === attachment.blobKey))
    if (attachment.blobKey && !alreadySaved) {
      try {
        await deleteMediaBlob(attachment.blobKey)
      } catch {
        /* best effort cleanup */
      }
    }
  }

  /* ----- save ----- */
  function persist(mode: 'draft' | 'submit' | 'publish') {
    setError('')
    const hosted = deliveryMode === 'hosted'
    const lesson = isLesson && hosted ? lessonContentFromDraft(lessonDraft) : undefined
    const body = hosted
      ? bodySections
          .map((section) => ({ heading: section.heading.trim(), ...parseSectionText(section.text) }))
          .filter((section) => section.heading.length > 0 && (section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0))
          .map((section) => ({ heading: section.heading, paragraphs: section.paragraphs, ...(section.bullets?.length ? { bullets: section.bullets } : {}) }))
      : []
    const objectives = isLesson ? (lesson?.objectives ?? []) : parseLines(objectivesText)
    const cleanAttachments = hosted ? attachments : attachments.filter((item) => !isUploadKind(item.kind) && !item.blobKey)

    const result = saveResource({
      ...(existing ? { id: existing.id } : {}),
      title,
      description,
      type,
      gradeIds,
      ...(area ? { areaId: area.id, areaName: area.name } : {}),
      ...(strand ? { strandId: strand.id, strandTitle: strand.title } : {}),
      ...(subStrand ? { subStrandId: subStrand.id, subStrandTitle: subStrand.title } : {}),
      ...(topicTitle.trim() ? { topicTitle: topicTitle.trim() } : {}),
      objectives,
      ...(lesson ? { lesson } : {}),
      body,
      sourceId,
      author,
      ...(sourceUrl.trim() ? { sourceUrl: sourceUrl.trim() } : {}),
      deliveryMode,
      licenseStatus,
      ...(licenseNotes.trim() ? { licenseNotes: licenseNotes.trim() } : {}),
      publicationDate,
      tags: parseTags(tagsText),
      accent,
      attachments: cleanAttachments,
      ...(aiModel ? { aiModel } : {}),
      submitForReview: mode === 'submit',
      publishNow: mode === 'publish',
    })
    if (!result.ok) {
      setError(result.error ?? 'The resource could not be saved.')
      return
    }
    const verb = mode === 'publish' ? 'published' : mode === 'submit' ? 'submitted for review' : 'saved'
    toast({
      title: mode === 'publish' ? 'Resource published' : mode === 'submit' ? 'Submitted for review' : 'Draft saved',
      description: `“${title.trim()}” was ${verb}.`,
      tone: 'success',
    })
    if (mode === 'publish' || mode === 'submit') {
      router.push('/admin/content/review')
    } else {
      router.push(`/admin/content/${result.id}`)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    persist('draft')
  }

  function handleDelete() {
    if (!existing) return
    const result = deleteContent(existing.id)
    setConfirmAction(null)
    if (!result.ok) {
      setError(result.error ?? 'The resource could not deleted.')
      return
    }
    toast({ title: 'Resource deleted', description: `“${existing.title}” and its uploaded files were removed.`, tone: 'info' })
    router.push('/admin/content')
  }

  function handleReviewAction(action: 'approve' | 'request_changes' | 'archive' | 'restore') {
    if (!existing) return
    let note: string | undefined
    if (action === 'request_changes') {
      const entered = changesNote.trim()
      if (entered.length < 3) {
        setChangesNoteError('Add a short reviewer note (at least 3 characters) telling the author what to change.')
        return
      }
      note = entered
    }
    const result = reviewContent(existing.id, action, note)
    if (!result.ok) {
      const message = result.error ?? 'The review action could not be completed.'
      setError(message)
      toast({ title: 'Action not completed', description: message, tone: 'danger' })
      return
    }
    setShowChangesNote(false)
    setChangesNote('')
    setChangesNoteError('')
    const messages: Record<'approve' | 'request_changes' | 'archive' | 'restore', string> = {
      approve: 'Resource approved and published.',
      request_changes: 'Changes requested from the author.',
      archive: 'Resource archived and hidden from learners.',
      restore: 'Resource restored as a draft.',
    }
    toast({ title: messages[action], tone: 'success' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Content Studio"
        title={existing ? `Edit: ${existing.title}` : 'Add learning material'}
        description="Create or update a curriculum-aligned resource. Record its source, author and licence honestly, link it to the curriculum, and attach only files you are permitted to host."
        crumbs={[
          { label: 'Admin Overview', href: '/admin' },
          { label: 'Content Studio', href: '/admin/content' },
          { label: existing ? 'Edit resource' : 'Add material' },
        ]}
        actions={
          <>
            <Link href="/admin/content" className={buttonClass('secondary', 'md')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Content Studio
            </Link>
            {existing ? (
              <Link href={`/library/${existing.id}`} className={buttonClass('ghost', 'md')}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Preview
              </Link>
            ) : null}
          </>
        }
      />

      {existing ? (
        <Card className="mb-5 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={existing.reviewStatus === 'approved' ? 'success' : existing.reviewStatus === 'archived' ? 'neutral' : existing.reviewStatus === 'changes_requested' ? 'danger' : existing.reviewStatus === 'ai_draft' ? 'violet' : 'warning'} dot>
                {REVIEW_STATUS_META[existing.reviewStatus].label}
              </Badge>
              <span className="text-xs text-muted">
                Created {new Date(existing.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })} • Last updated{' '}
                {new Date(existing.updatedAt).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {existing.reviewStatus === 'in_review' || existing.reviewStatus === 'ai_draft' ? (
                <Button variant="primary" size="sm" leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />} onClick={() => handleReviewAction('approve')}>
                  Approve &amp; publish
                </Button>
              ) : null}
              {existing.reviewStatus === 'in_review' || existing.reviewStatus === 'ai_draft' ? (
                <Button variant="secondary" size="sm" onClick={() => setShowChangesNote((value) => !value)} aria-expanded={showChangesNote}>
                  Request changes
                </Button>
              ) : null}
              {existing.reviewStatus === 'archived' ? (
                <Button variant="secondary" size="sm" onClick={() => handleReviewAction('restore')}>
                  Restore as draft
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => handleReviewAction('archive')}>
                  Archive
                </Button>
              )}
            </div>
          </div>
          {showChangesNote ? (
            <div className="mt-3 rounded-2xl border border-line bg-surface-2/40 p-3.5">
              <label htmlFor="cms-reviewer-note" className="mb-1.5 block text-sm font-semibold text-fg">
                Reviewer note for the author
              </label>
              <Textarea
                id="cms-reviewer-note"
                value={changesNote}
                onChange={(event) => {
                  setChangesNote(event.target.value)
                  setChangesNoteError('')
                }}
                placeholder="Tell the author what needs to change, e.g. add a Kenyan example and check the answer key on question 3."
                className="min-h-[72px]"
                maxLength={500}
              />
              {changesNoteError ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {changesNoteError}
                </p>
              ) : null}
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button variant="primary" size="sm" onClick={() => handleReviewAction('request_changes')} disabled={changesNote.trim().length < 3}>
                  Send changes request
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowChangesNote(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}
          {existing.reviewNote ? (
            <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
              <strong className="text-fg">Reviewer note:</strong> {existing.reviewNote}
            </p>
          ) : null}
        </Card>
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
        <div className="space-y-5">
          {/* 1. Basics */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">1. Resource details</h2>
            <p className="mt-0.5 text-xs text-muted">What is this material and who is it for?</p>
            <div className="mt-4 space-y-4">
              <Field label="Title" htmlFor="cms-title" required hint="At least 5 characters. Shown as the resource heading in the library.">
                <Input id="cms-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Equivalent Fractions — Grade 7 Lesson" maxLength={140} />
              </Field>
              <Field label="Short description" htmlFor="cms-desc" required hint="At least 10 characters. Shown on library cards and in search results.">
                <Textarea
                  id="cms-desc"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What will learners learn, watch or practise?"
                  className="min-h-[76px]"
                  maxLength={800}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Resource type" htmlFor="cms-type" required hint={RESOURCE_TYPE_META[type]?.description}>
                  <Select id="cms-type" value={type} onChange={(event) => handleTypeChange(event.target.value as ResourceType)}>
                    {RESOURCE_TYPES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Colour accent" htmlFor="cms-accent" hint="Used for the icon tile in the library.">
                  <Select
                    id="cms-accent"
                    value={accent}
                    onChange={(event) => {
                      setAccent(event.target.value as Accent)
                      setAccentTouched(true)
                    }}
                  >
                    {ACCENT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <fieldset>
                <legend className="text-sm font-semibold text-fg">
                  Grades <span className="text-rose-600">*</span>
                </legend>
                <p className="mt-0.5 text-xs text-muted">Choose every grade this resource is suitable for (PP1 to Grade 12).</p>
                <div className="mt-2 space-y-2.5">
                  {LEVELS.map((level) => (
                    <div key={level.id}>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{level.name}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {GRADES.filter((grade) => grade.levelId === level.id).map((grade) => {
                          const checked = gradeIds.includes(grade.id)
                          return (
                            <label
                              key={grade.id}
                              className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                                checked
                                  ? 'border-forest-600 bg-forest-50 text-forest-800 dark:border-forest-400 dark:bg-forest-900/50 dark:text-forest-100'
                                  : 'border-line bg-surface text-muted hover:border-forest-300 hover:text-fg',
                              )}
                            >
                              <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleGrade(grade.id)} />
                              {grade.name}
                              {checked ? <X className="h-3 w-3 opacity-60" aria-hidden="true" /> : null}
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {gradeIds.length > 0 ? (
                  <p className="mt-2 text-xs text-muted">
                    Education level: <strong className="text-fg">{LEVELS.find((level) => level.id === levelOfGrade(gradeIds[0] ?? 'g7'))?.name}</strong>
                    {gradeIds.length > 1 ? ' (set from the first selected grade)' : ''}
                  </p>
                ) : null}
              </fieldset>
            </div>
          </Card>

          {/* 2. Curriculum */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">2. Curriculum reference</h2>
            <p className="mt-0.5 text-xs text-muted">
              Organise the resource by learning area, strand and sub-strand, following the structure of KICD curriculum designs. Choose grades above first.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Learning area" htmlFor="cms-area" hint={gradeIds.length === 0 ? 'Select at least one grade first.' : 'Grouped by grade.'}>
                <Select id="cms-area" value={areaId} onChange={(event) => handleAreaChange(event.target.value)}>
                  <option value="">General / not linked to a learning area</option>
                  {areaChoices.map((item) => (
                    <option key={item.id} value={item.id}>
                      {gradeName(item.gradeId)} — {item.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Strand" htmlFor="cms-strand" hint={area ? `From ${area.name}` : 'Choose a learning area first.'}>
                <Select id="cms-strand" value={strandId} onChange={(event) => handleStrandChange(event.target.value)} disabled={!area}>
                  <option value="">{area ? 'Choose a strand…' : 'No learning area selected'}</option>
                  {area?.strands.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Sub-strand" htmlFor="cms-substrand" hint={strand ? `From ${strand.title}` : 'Choose a strand first.'}>
                <Select id="cms-substrand" value={subStrandId} onChange={(event) => handleSubStrandChange(event.target.value)} disabled={!strand}>
                  <option value="">{strand ? 'Choose a sub-strand…' : 'No strand selected'}</option>
                  {strand?.subStrands.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Topic / lesson focus" htmlFor="cms-topic" hint="The specific topic this resource covers.">
                <Input id="cms-topic" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} placeholder="e.g. Comparing fractions on a number line" maxLength={160} />
              </Field>
            </div>
            {!isLesson ? (
              <div className="mt-4">
                <Field label="Learning objectives (optional)" htmlFor="cms-objectives" hint="One objective per line. Recommended for assessments, worksheets and revision notes.">
                  <Textarea id="cms-objectives" value={objectivesText} onChange={(event) => setObjectivesText(event.target.value)} placeholder="By the end of this activity, the learner should be able to…" className="min-h-[80px]" />
                </Field>
              </div>
            ) : null}
            {isLesson ? (
              <Alert tone={areaId && strandId && subStrandId ? 'info' : 'warning'} className="mt-4">
                Full lessons must be linked to a learning area, a strand and a sub-strand before they can be submitted or published.
              </Alert>
            ) : null}
          </Card>

          {/* 3. Delivery & licence */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">3. Source, delivery &amp; licence</h2>
            <p className="mt-0.5 text-xs text-muted">
              Only host content on Elimu KE when the licence allows it. If you do not have permission, create a link-out record to the original instead — nothing is copied.
            </p>
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Content source" htmlFor="cms-source" required hint={source?.description ?? 'Where does this material come from?'}>
                  <Select id="cms-source" value={sourceId} onChange={(event) => setSourceId(event.target.value)}>
                    {sources.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Author / creator" htmlFor="cms-author" required hint="The person or organisation who wrote or made this material.">
                  <Input id="cms-author" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="e.g. Grace Njeri or KICD" maxLength={120} />
                </Field>
              </div>

              {source ? (
                <div className="rounded-2xl border border-line bg-surface-2/40 p-3.5 text-xs leading-relaxed text-muted">
                  <p className="font-bold text-fg">Licence summary for {source.name}</p>
                  <p className="mt-1">{source.licenseSummary}</p>
                  <p className="mt-1">{source.termsNotes}</p>
                  {source.homepageUrl ? (
                    <a href={source.homepageUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 font-bold text-forest-700 hover:underline dark:text-forest-300">
                      Official source page <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}

              {sourceId === BUILT_IN_SOURCE_IDS.aiGenerated ? (
                <Alert tone="info" title="AI-drafted content" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
                  This resource is marked as AI-drafted ({aiModel || 'model not recorded'}). AI drafts must be edited and approved by an administrator before learners see them; the model name is shown on the resource.
                </Alert>
              ) : null}

              <div>
                <p className="mb-1.5 text-sm font-semibold text-fg">How is it delivered?</p>
                <Toggle2
                  label="Delivery mode"
                  value={deliveryMode}
                  onChange={setDeliveryMode}
                  options={[
                    { value: 'hosted', label: 'Host on Elimu KE' },
                    { value: 'link_out', label: 'Link to the original' },
                  ]}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Source URL (optional)" htmlFor="cms-source-url" hint="Original web page. Required for link-out records if no external link is added below.">
                  <Input id="cms-source-url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Publication date" htmlFor="cms-date" required hint="When the material was published or last updated by its author.">
                  <Input id="cms-date" type="date" value={publicationDate} onChange={(event) => setPublicationDate(event.target.value)} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Copyright / licence status" htmlFor="cms-license" required hint={LICENSE_META[licenseStatus].description}>
                  <Select
                    id="cms-license"
                    value={licenseStatus}
                    onChange={(event) => setLicenseStatus(event.target.value as LicenseStatus)}
                  >
                    {LICENSE_STATUSES.map((option) => (
                      <option key={option} value={option}>
                        {LICENSE_META[option].label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label="Tags"
                  htmlFor="cms-tags"
                  hint="Comma-separated keywords to help learners find this resource (up to 12)."
                >
                  <Input id="cms-tags" value={tagsText} onChange={(event) => setTagsText(event.target.value)} placeholder="e.g. fractions, grade 7, revision" />
                </Field>
              </div>

              <Field
                label={`Licence / attribution note ${LICENSE_META[licenseStatus].requiresNote && deliveryMode === 'hosted' ? '(required for this licence)' : '(recommended)'}`}
                htmlFor="cms-license-notes"
                hint="Cite the licence, permission, agreement reference, KICD attribution or any changes you made. Required when hosting official publications or licensed proprietary content."
              >
                <Textarea
                  id="cms-license-notes"
                  value={licenseNotes}
                  onChange={(event) => setLicenseNotes(event.target.value)}
                  placeholder="e.g. Creative Commons BY-SA 4.0 — adapted from KICD OER ‘Fractions’, changes: added Kenyan examples. Original: https://oer.kec.ac.ke/…"
                  className="min-h-[76px]"
                />
              </Field>

              {deliveryMode === 'hosted' && !licenseAllowsHosting(licenseStatus) ? (
                <Alert tone="warning" title="This licence does not allow hosting" icon={<ShieldAlert className="h-4 w-4" aria-hidden="true" />}>
                  “{LICENSE_META[licenseStatus].short}” content cannot be stored or uploaded on Elimu KE. Switch to “Link to the original” to publish a link-out record, or verify the licence (and record a licence note) if you have permission.
                </Alert>
              ) : null}
              {licenseAllowsHosting(licenseStatus) && deliveryMode === 'link_out' ? (
                <Alert tone="info">
                  You are creating a link-out record: any lesson text or uploaded files below will not be saved. Only the title, description, link and attachment links are kept.
                </Alert>
              ) : null}
            </div>
          </Card>

          {/* 4. Content */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">
              4. {deliveryMode === 'link_out' ? 'Description only (link-out)' : isLesson ? 'Lesson content' : 'Reading content'}
            </h2>
            {deliveryMode === 'link_out' ? (
              <div className="mt-4">
                <Alert tone="info" title="No copied content for link-out records">
                  Link-out records hold only a title, description, curriculum reference, link and attribution. Learners are sent to the original website to read or watch the material. Add the link under “Media &amp; links” below or in “Source URL”.
                </Alert>
              </div>
            ) : isLesson ? (
              <div className="mt-4">
                <p className="mb-4 rounded-xl bg-surface-2/50 px-3.5 py-3 text-xs leading-relaxed text-muted">
                  Build the complete CBC lesson here: introduction, objectives, detailed explanations, worked examples, real-life applications, activities, practice questions, a quick multiple-choice quiz and a summary. You can save a draft at any time; a lesson cannot be published until the essential parts are present.
                </p>
                <LessonContentEditor value={lessonDraft} onChange={setLessonDraft} idPrefix="cms-lesson" />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs leading-relaxed text-muted">
                  Write the content section by section. Separate paragraphs with a blank line. Start lines with “- ” to create a bullet list.
                </p>
                {bodySections.map((section, index) => (
                  <div key={section.key} className="rounded-2xl border border-line bg-surface-2/40 p-3.5">
                    <div className="mb-2.5 flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <label htmlFor={`cms-body-${index}-heading`} className="sr-only">
                          Section {index + 1} heading
                        </label>
                        <Input
                          id={`cms-body-${index}-heading`}
                          value={section.heading}
                          onChange={(event) => updateBodySection(index, { heading: event.target.value })}
                          placeholder="Section heading"
                          maxLength={140}
                        />
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove section ${index + 1}`}
                        onClick={() => setBodySections((current) => current.filter((_, i) => i !== index))}
                        disabled={bodySections.length <= 1}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-40 dark:text-rose-300 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <label htmlFor={`cms-body-${index}-text`} className="sr-only">
                      Section {index + 1} text
                    </label>
                    <Textarea
                      id={`cms-body-${index}-text`}
                      value={section.text}
                      onChange={(event) => updateBodySection(index, { text: event.target.value })}
                      placeholder={'Write the section content…\n\n- Bullet point one\n- Bullet point two'}
                      className="min-h-[130px]"
                    />
                  </div>
                ))}
                <Button type="button" variant="secondary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => setBodySections((current) => [...current, newSectionDraft()])}>
                  Add section
                </Button>
              </div>
            )}
          </Card>

          {/* 5. Media & links */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">5. Media &amp; links</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Upload PDFs, illustrations/diagrams, audio or short videos you created or are licensed to host, or link to authorised external videos and pages. Uploaded files are stored in this browser (IndexedDB) and work offline on this device.
            </p>

            {attachments.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {attachments.map((attachment) => (
                  <li key={attachment.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-2/30 p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                      {isUploadKind(attachment.kind) ? <Upload className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-fg">{attachment.title}</p>
                      <p className="truncate text-xs text-muted">
                        {MEDIA_KIND_META[attachment.kind].label}
                        {attachment.sizeBytes ? ` • ${formatBytes(attachment.sizeBytes)}` : ''}
                        {attachment.fileName ? ` • ${attachment.fileName}` : ''}
                        {attachment.url ? ` • ${attachment.url}` : ''}
                        {attachment.embed ? ' • embed' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeAttachment(attachment)}
                      aria-label={`Remove attachment ${attachment.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-muted">No media or links attached yet.</p>
            )}

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {/* Upload */}
              <div className="rounded-2xl border border-line p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-fg">
                  <Upload className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Upload a file
                </h3>
                <div className="mt-3 space-y-3">
                  <Field label="File type" htmlFor="cms-upload-kind">
                    <Select
                      id="cms-upload-kind"
                      value={uploadKind}
                      onChange={(event) => {
                        setUploadKind(event.target.value as MediaKind)
                        setUploadFile(null)
                        setFileInputKey((value) => value + 1)
                        setUploadError('')
                      }}
                      disabled={!hostingAllowed}
                    >
                      {UPLOAD_MEDIA_KINDS.map((kind) => (
                        <option key={kind} value={kind}>
                          {MEDIA_KIND_META[kind].label} — up to {formatBytes(MAX_UPLOAD_BYTES[kind as keyof typeof MAX_UPLOAD_BYTES])}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <div>
                    <label htmlFor="cms-upload-file" className="mb-1.5 block text-sm font-semibold text-fg">
                      File
                    </label>
                    <input
                      key={fileInputKey}
                      id="cms-upload-file"
                      type="file"
                      accept={isUploadKind(uploadKind) ? UPLOAD_ACCEPT[uploadKind] : undefined}
                      onChange={handleFileChange}
                      disabled={!hostingAllowed || uploading}
                      className="block w-full cursor-pointer rounded-xl border border-line bg-surface px-3 py-2 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-forest-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-forest-800 disabled:cursor-not-allowed disabled:opacity-60 dark:file:bg-forest-900/60 dark:file:text-forest-100"
                    />
                    <p className="mt-1 text-xs text-muted">{MEDIA_KIND_META[uploadKind].description}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title (optional)" htmlFor="cms-upload-title">
                      <Input id="cms-upload-title" value={uploadTitle} onChange={(event) => setUploadTitle(event.target.value)} placeholder="Defaults to the file name" disabled={!hostingAllowed} maxLength={120} />
                    </Field>
                    <Field label="Alt text (images)" htmlFor="cms-upload-alt">
                      <Input id="cms-upload-alt" value={uploadAlt} onChange={(event) => setUploadAlt(event.target.value)} placeholder="Describe the diagram for screen readers" disabled={!hostingAllowed} maxLength={240} />
                    </Field>
                  </div>
                  {uploadError ? (
                    <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                      {uploadError}
                    </p>
                  ) : null}
                  {!hostingAllowed ? (
                    <p className="text-xs leading-relaxed text-muted">Uploads are disabled until hosting is permitted by the licence and delivery mode.</p>
                  ) : null}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleAddUpload()}
                    disabled={!hostingAllowed || uploading || !uploadFile}
                    leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {uploading ? 'Storing file…' : 'Add upload'}
                  </Button>
                </div>
              </div>

              {/* External link */}
              <div className="rounded-2xl border border-line p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-fg">
                  <Link2 className="h-4 w-4 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Add an external video or link
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">Link to the original page. Nothing is copied or downloaded. Embeds are only allowed where the source permits embedding.</p>
                <div className="mt-3 space-y-3">
                  <Field label="Link type" htmlFor="cms-link-kind">
                    <Select id="cms-link-kind" value={linkKind} onChange={(event) => setLinkKind(event.target.value as MediaKind)}>
                      {LINK_KIND_OPTIONS.map((kind) => (
                        <option key={kind} value={kind}>
                          {MEDIA_KIND_META[kind].label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Title" htmlFor="cms-link-title">
                    <Input id="cms-link-title" value={linkTitle} onChange={(event) => setLinkTitle(event.target.value)} placeholder="e.g. KEC video: Comparing fractions" maxLength={120} />
                  </Field>
                  <Field label="URL" htmlFor="cms-link-url">
                    <Input id="cms-link-url" type="url" value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://…" />
                  </Field>
                  <Field label="Caption (optional)" htmlFor="cms-link-caption">
                    <Input id="cms-link-caption" value={linkCaption} onChange={(event) => setLinkCaption(event.target.value)} placeholder="What will learners find there?" maxLength={200} />
                  </Field>
                  {linkKind === 'video_link' || linkKind === 'audio_link' ? (
                    <label className="flex items-start gap-2.5 rounded-xl bg-surface-2/50 px-3 py-2.5 text-xs leading-relaxed text-muted">
                      <input type="checkbox" checked={linkEmbed} onChange={(event) => setLinkEmbed(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-line accent-forest-600" />
                      <span>
                        <strong className="text-fg">Embed on the resource page.</strong> Tick only if the source&apos;s terms allow embedding (for example an official embed code or an openly licensed video).
                      </span>
                    </label>
                  ) : null}
                  {linkError ? (
                    <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                      {linkError}
                    </p>
                  ) : null}
                  <Button type="button" variant="secondary" size="sm" onClick={handleAddLink} leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}>
                    Add link
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-5 xl:sticky xl:top-24">
          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Publishing checklist</h2>
            {readiness.block ? (
              <Alert tone="warning" className="mt-3" title="Not ready to publish yet" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
                {readiness.block}
              </Alert>
            ) : (
              <Alert tone="success" className="mt-3" title="Ready to submit or publish" icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}>
                All publishing checks pass for this version. An administrator still makes the final approval decision.
              </Alert>
            )}
            <dl className="mt-4 space-y-2 text-xs text-muted">
              <div className="flex items-center justify-between gap-2">
                <dt>Resource type</dt>
                <dd className="font-semibold text-fg">{type}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Delivery</dt>
                <dd className="font-semibold text-fg">{DELIVERY_MODE_META[deliveryMode].label}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Licence allows hosting</dt>
                <dd className={cn('font-semibold', licenseAllowsHosting(licenseStatus) ? 'text-forest-700 dark:text-forest-300' : 'text-amber-700 dark:text-amber-300')}>
                  {licenseAllowsHosting(licenseStatus) ? 'Yes' : 'No — link out only'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>Attachments</dt>
                <dd className="font-semibold text-fg">{attachments.length}</dd>
              </div>
              {isLesson ? (
                <div className="flex items-center justify-between gap-2">
                  <dt>Lesson sections</dt>
                  <dd className="font-semibold text-fg">{lessonDraft.sections.length}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-4 rounded-2xl border border-line bg-surface-2/40 p-3.5 text-xs leading-relaxed text-muted">
              <p className="font-bold text-fg">Source checklist</p>
              <p className="mt-1">Before publishing, confirm the licence is recorded honestly, copied text is permitted, and attribution (including KICD where required) is in the licence note.</p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Save this resource</h2>
            {editingPublished ? (
              <p className="mt-1 text-xs leading-relaxed text-muted">This resource is published. Saving updates the live version immediately; publishing checks still apply.</p>
            ) : editingArchived ? (
              <p className="mt-1 text-xs leading-relaxed text-muted">This resource is archived and hidden from learners. Save changes or restore it as a draft from the status bar above.</p>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-muted">Save a private draft, send it to the review queue, or publish it now. Submitting and publishing run the same checks as the review queue.</p>
            )}
            {error ? (
              <Alert tone="danger" className="mt-3" title="Could not save">
                {error}
              </Alert>
            ) : null}
            <div className="mt-4 space-y-2.5">
              <Button type="submit" variant={editingPublished || editingArchived ? 'primary' : 'secondary'} className="w-full" leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}>
                {editingPublished ? 'Save changes' : editingArchived ? 'Save archived changes' : 'Save draft'}
              </Button>
              {canSubmit && !editingPublished && !editingArchived ? (
                <Button type="button" variant="accent" className="w-full" onClick={() => persist('submit')} leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}>
                  Save &amp; submit for review
                </Button>
              ) : null}
              {canApproveDirectly && !editingPublished ? (
                <Button type="button" variant="primary" className="w-full" onClick={() => persist('publish')} leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
                  Save, approve &amp; publish
                </Button>
              ) : null}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Drafts and unpublished resources are only visible to administrators and the author. Approved resources appear in the Digital Library for every learner.
            </p>
          </Card>

          {existing ? (
            <Card className="border-rose-200 p-5 dark:border-rose-900/60">
              <h2 className="font-display text-base font-semibold text-fg">Delete this resource</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">Permanently removes the resource and its uploaded files from this device. Prefer archiving if you may need it later.</p>
              {confirmAction === 'delete' ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button variant="danger" size="sm" onClick={handleDelete} leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}>
                    Yes, delete permanently
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button variant="ghost" size="sm" className="mt-3 !text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30" onClick={() => setConfirmAction('delete')}>
                  Delete resource…
                </Button>
              )}
            </Card>
          ) : null}
        </div>
      </form>
    </div>
  )
}

/** Compact one-line summary of a resource's licensing position, used by admin lists. */
export function resourceLicenceLine(resource: LibraryResource): string {
  const license = LICENSE_META[resource.licenseStatus]
  return `${license.short} • ${DELIVERY_MODE_META[resource.deliveryMode].label}`
}
