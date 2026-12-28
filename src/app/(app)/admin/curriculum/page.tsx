'use client'

import Link from 'next/link'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Layers,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, Select, Tabs, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { GRADES, LEVELS, countLessons, flattenArea, gradeName, mergeAreas } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import type { LibraryResource } from '@/lib/types'
import { cn } from '@/lib/utils'

function splitKeyPoints(value: string): string[] {
  return value
    .split(/\n+/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
}

type RemoveTarget = { kind: 'area' | 'strand'; id: string; title: string }

function AdminCurriculumInner() {
  const {
    user,
    db,
    areas,
    addCustomArea,
    addCustomStrand,
    removeCustomArea,
    removeCustomStrand,
    reviewResource,
  } = useApp()
  const { toast } = useToast()
  const [tab, setTab] = useState<'review' | 'builder'>('review')

  /* review queue: legacy tab lists submissions waiting for a decision (in_review) */
  const pending = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.reviewStatus === 'in_review')
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)),
    [db.resources],
  )
  const reviewed = useMemo(
    () =>
      db.resources
        .filter(
          (resource) =>
            Boolean(resource.submittedBy) &&
            ['approved', 'changes_requested', 'archived'].includes(resource.reviewStatus),
        )
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [db.resources],
  )
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({})

  /* add area form */
  const [areaGrade, setAreaGrade] = useState('g7')
  const [areaName, setAreaName] = useState('')
  const [areaDescription, setAreaDescription] = useState('')
  const [areaStrand, setAreaStrand] = useState('')
  const [areaTopic, setAreaTopic] = useState('')
  const [areaObjective, setAreaObjective] = useState('')
  const [areaSummary, setAreaSummary] = useState('')
  const [areaKeyPoints, setAreaKeyPoints] = useState('')
  const [areaError, setAreaError] = useState('')

  /* add strand form */
  const [strandAreaId, setStrandAreaId] = useState('g7-math')
  const [strandTitle, setStrandTitle] = useState('')
  const [strandDescription, setStrandDescription] = useState('')
  const [strandTopic, setStrandTopic] = useState('')
  const [strandObjective, setStrandObjective] = useState('')
  const [strandSummary, setStrandSummary] = useState('')
  const [strandKeyPoints, setStrandKeyPoints] = useState('')
  const [strandError, setStrandError] = useState('')

  /* remove confirm */
  const [removeTarget, setRemoveTarget] = useState<RemoveTarget | null>(null)

  const merged = useMemo(() => mergeAreas(db.customAreas, db.customStrands), [db.customAreas, db.customStrands])
  const customStrands = useMemo(
    () =>
      db.customStrands.map((strand) => ({
        ...strand,
        area: merged.find((area) => area.id === strand.areaId),
      })),
    [db.customStrands, merged],
  )

  const stats = useMemo(() => {
    const totalLessons = areas.reduce((sum, area) => sum + flattenArea(area).length, 0)
    const customLessonCount = [...db.customAreas, ...customStrands].reduce((sum, item) => {
      if ('strands' in item) return sum + item.strands.reduce((inner, strand) => inner + strand.subStrands.flatMap((sub) => sub.topics.flatMap((topic) => topic.lessons)).length, 0)
      return sum + item.subStrands.flatMap((sub) => sub.topics.flatMap((topic) => topic.lessons)).length
    }, 0)
    return { totalLessons, customLessonCount }
  }, [areas, db.customAreas, customStrands])

  const areasByGrade = useMemo(() => {
    return GRADES.map((grade) => ({ grade, list: areas.filter((area) => area.gradeId === grade.id) })).filter((row) => row.list.length > 0)
  }, [areas])

  if (!user) return null

  function setActionError(id: string, message: string | undefined) {
    setActionErrors((current) => {
      const next = { ...current }
      if (message) next[id] = message
      else delete next[id]
      return next
    })
  }

  function approve(resource: LibraryResource) {
    setActionError(resource.id, undefined)
    const result = reviewResource(resource.id, 'published')
    if (!result.ok) {
      const message = result.error ?? 'The resource could not be published. Check its licence, source and lesson details in Content Studio.'
      setActionError(resource.id, message)
      toast({ title: 'Resource not published', description: message, tone: 'danger' })
      return
    }
    toast({
      title: 'Resource published',
      description: `“${resource.title}” is now visible in the Digital Library${resource.submittedByName ? ` and ${resource.submittedByName} has been notified` : ''}.`,
      tone: 'success',
    })
  }

  function reject(resource: LibraryResource) {
    const note = (notes[resource.id] ?? '').trim()
    if (note.length < 3) {
      toast({ title: 'Add a reviewer note first', description: 'Tell the teacher what to change so they can submit an improved version.', tone: 'danger' })
      return
    }
    setActionError(resource.id, undefined)
    const result = reviewResource(resource.id, 'rejected', note)
    if (!result.ok) {
      const message = result.error ?? 'The changes request could not be sent.'
      setActionError(resource.id, message)
      toast({ title: 'Changes not sent', description: message, tone: 'danger' })
      return
    }
    setNotes((current) => ({ ...current, [resource.id]: '' }))
    toast({ title: 'Changes requested', description: `${resource.submittedByName ?? 'The teacher'} has been notified with your note.`, tone: 'info' })
  }

  function handleAddArea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAreaError('')
    const result = addCustomArea({
      gradeId: areaGrade,
      name: areaName,
      description: areaDescription,
      strandTitle: areaStrand,
      topicTitle: areaTopic,
      objective: areaObjective,
      summary: areaSummary,
      keyPoints: splitKeyPoints(areaKeyPoints),
    })
    if (!result.ok) {
      setAreaError(result.error ?? 'Could not add the learning area.')
      return
    }
    setAreaName('')
    setAreaDescription('')
    setAreaStrand('')
    setAreaTopic('')
    setAreaObjective('')
    setAreaSummary('')
    setAreaKeyPoints('')
    toast({
      title: 'Learning area added',
      description: `${areaName.trim()} is now available in ${gradeName(areaGrade)} in the Learning Hub.`,
      tone: 'success',
    })
  }

  function handleAddStrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStrandError('')
    const result = addCustomStrand({
      areaId: strandAreaId,
      title: strandTitle,
      description: strandDescription,
      topicTitle: strandTopic,
      objective: strandObjective,
      summary: strandSummary,
      keyPoints: splitKeyPoints(strandKeyPoints),
    })
    if (!result.ok) {
      setStrandError(result.error ?? 'Could not add the strand.')
      return
    }
    setStrandTitle('')
    setStrandDescription('')
    setStrandTopic('')
    setStrandObjective('')
    setStrandSummary('')
    setStrandKeyPoints('')
    toast({
      title: 'Strand added',
      description: `A new strand with a lesson was added to ${merged.find((area) => area.id === strandAreaId)?.name ?? 'the learning area'}.`,
      tone: 'success',
    })
  }

  function confirmRemove() {
    if (!removeTarget) return
    if (removeTarget.kind === 'area') removeCustomArea(removeTarget.id)
    else removeCustomStrand(removeTarget.id)
    setRemoveTarget(null)
    toast({ title: removeTarget.kind === 'area' ? 'Custom learning area removed' : 'Custom strand removed', tone: 'info' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Curriculum"
        title="Review resources and shape the curriculum"
        description="Approve or send back teacher submissions, and add school-specific learning areas, strands and lessons to the demo curriculum. For AI drafts, licences, attachments and the full content workflow, open Content Studio."
        crumbs={[{ label: 'Admin Overview', href: '/admin' }, { label: 'Curriculum' }]}
        actions={
          <>
            <Link href="/admin/content/review" className={buttonClass('secondary', 'md')}>
              Content review queue
            </Link>
            <Link href="/admin/content" className={buttonClass('primary', 'md')}>
              Open Content Studio
            </Link>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{pending.length}</p>
            <p className="mt-1 text-xs text-muted">Resources awaiting review</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{areas.length}</p>
            <p className="mt-1 text-xs text-muted">Learning areas across all grades</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{stats.totalLessons}</p>
            <p className="mt-1 text-xs text-muted">Lessons in the curriculum map</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{db.customAreas.length + db.customStrands.length}</p>
            <p className="mt-1 text-xs text-muted">School additions ({stats.customLessonCount} lessons)</p>
          </div>
        </Card>
      </div>

      <Tabs
        ariaLabel="Curriculum sections"
        value={tab}
        onChange={(value) => setTab(value as typeof tab)}
        tabs={[
          { id: 'review', label: 'Resource review queue', count: pending.length },
          { id: 'builder', label: 'Curriculum builder', count: db.customAreas.length + db.customStrands.length },
        ]}
        className="mb-5"
      />

      {tab === 'review' ? (
        <div className="space-y-6">
          {pending.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-6 w-6" />}
              title="Review queue is empty"
              description="When a teacher submits a study guide or revision notes from “Share a Resource”, it arrives here for your approval before it appears in the Digital Library."
              action={
                <Link href="/admin/users" className={buttonClass('secondary', 'md')}>
                  Manage users
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {pending.map((resource) => (
                <Card key={resource.id} className="overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-amber-50/60 px-5 py-4 dark:bg-amber-950/20">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="warning">Awaiting review</Badge>
                        <Badge tone="neutral">{resource.type}</Badge>
                        {resource.gradeIds.map((gradeId) => (
                          <Badge key={gradeId} tone="outline">{gradeName(gradeId)}</Badge>
                        ))}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">{resource.title}</h2>
                      <p className="mt-1 text-xs text-muted">
                        Submitted by {resource.submittedByName ?? 'Teacher'} • {relativeTime(resource.createdAt)} •{' '}
                        {resource.submittedBy ? user.email && db.users.find((item) => item.id === resource.submittedBy)?.email : ''}
                      </p>
                    </div>
                    <div className="text-right text-xs text-muted">
                      <p>{resource.readMin} min read</p>
                      <p>{resource.areaName ?? 'General'}</p>
                    </div>
                  </div>

                  <div className="px-5 py-5">
                    <p className="text-sm font-semibold text-fg">{resource.description}</p>
                    <div className="mt-4 space-y-4 rounded-2xl border border-line bg-surface-2/30 p-4">
                      {resource.body.map((section, index) => (
                        <div key={`${section.heading}-${index}`}>
                          <p className="text-xs font-bold uppercase tracking-wider text-muted">{section.heading}</p>
                          {section.paragraphs.map((paragraph) => (
                            <p key={paragraph} className="mt-2 text-sm leading-7 text-fg/90">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>

                    <div className="mt-4">
                      <label htmlFor={`note-${resource.id}`} className="mb-1.5 block text-sm font-semibold text-fg">
                        Reviewer note <span className="font-normal text-muted">(required when requesting changes, optional when approving)</span>
                      </label>
                      <Textarea
                        id={`note-${resource.id}`}
                        value={notes[resource.id] ?? ''}
                        onChange={(event) => setNotes((current) => ({ ...current, [resource.id]: event.target.value }))}
                        placeholder="e.g. Great content — please add a Kenyan local example and fix the spelling in paragraph 2."
                        className="min-h-[72px]"
                        maxLength={400}
                      />
                    </div>

                    {actionErrors[resource.id] ? (
                      <Alert tone="danger" title="This submission could not be updated" className="mt-4">
                        {actionErrors[resource.id]}
                      </Alert>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button variant="primary" onClick={() => approve(resource)} leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
                        Approve and publish
                      </Button>
                      <Button variant="secondary" onClick={() => reject(resource)} leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />} className="!text-rose-600 dark:!text-rose-300">
                        Request changes
                      </Button>
                      <Link href={`/library/${resource.id}`} className={buttonClass('ghost', 'md')}>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open full preview
                      </Link>
                      <Link href={`/admin/content/${resource.id}`} className={buttonClass('ghost', 'md')}>
                        Open in Content Studio
                      </Link>
                      <Link href="/admin/content/review" className={buttonClass('ghost', 'md')}>
                        Full review queue
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {reviewed.length > 0 ? (
            <Card className="p-5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Recently reviewed submissions</h2>
              <p className="mt-0.5 text-xs text-muted">Teacher submissions that were approved or sent back.</p>
              <ul className="mt-4 divide-y divide-line">
                {reviewed.map((resource) => {
                  const isPublished = resource.reviewStatus === 'approved'
                  const isArchived = resource.reviewStatus === 'archived'
                  return (
                    <li key={resource.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          isPublished
                            ? 'bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200'
                            : isArchived
                              ? 'bg-surface-2 text-muted'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200',
                        )}
                      >
                        {isPublished ? <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" /> : <XCircle className="h-4.5 w-4.5" aria-hidden="true" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-fg">{resource.title}</p>
                        <p className="text-xs text-muted">
                          {resource.submittedByName ?? 'Teacher'} • {resource.type}
                          {resource.reviewNote ? ` • Note: ${resource.reviewNote}` : ''}
                        </p>
                      </div>
                      <Badge tone={isPublished ? 'success' : isArchived ? 'neutral' : 'danger'}>
                        {isPublished ? 'Published' : isArchived ? 'Archived' : 'Changes requested'}
                      </Badge>
                      {isPublished ? (
                        <Link href={`/library/${resource.id}`} className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                          View
                        </Link>
                      ) : (
                        <Link href={`/admin/content/${resource.id}`} className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                          Open
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          ) : null}
        </div>
      ) : (
        <div className="space-y-6">
          <Alert tone="info" title="About the built-in curriculum" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
            The built-in learning areas, strands and lessons are original demonstration content aligned to the structure of Kenya&apos;s CBC/CBE (learning area → strand → sub-strand → topic → lesson). They are not official KICD curriculum designs. Add school-specific content below; new content is labelled “Custom” and appears immediately in the Learning Hub.
          </Alert>

          <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
            {/* Add learning area */}
            <Card className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                <Plus className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Add a learning area
              </h2>
              <p className="mt-1 text-sm text-muted">Creates a new custom learning area with one strand, one sub-strand and one lesson.</p>
              <form onSubmit={handleAddArea} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Grade" htmlFor="area-grade" required>
                    <Select id="area-grade" value={areaGrade} onChange={(event) => setAreaGrade(event.target.value)}>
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
                  </Field>
                  <Field label="Learning area name" htmlFor="area-name" required>
                    <Input id="area-name" value={areaName} onChange={(event) => setAreaName(event.target.value)} placeholder="e.g. Environmental Clubs" maxLength={60} />
                  </Field>
                </div>
                <Field label="Learning area description" htmlFor="area-desc" hint="Optional. Shown on the learning area card.">
                  <Input id="area-desc" value={areaDescription} onChange={(event) => setAreaDescription(event.target.value)} placeholder="What does this learning area cover?" maxLength={160} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Strand title" htmlFor="area-strand" required>
                    <Input id="area-strand" value={areaStrand} onChange={(event) => setAreaStrand(event.target.value)} placeholder="e.g. Caring for our school" maxLength={80} />
                  </Field>
                  <Field label="Lesson / topic title" htmlFor="area-topic" required>
                    <Input id="area-topic" value={areaTopic} onChange={(event) => setAreaTopic(event.target.value)} placeholder="e.g. Setting up a school environmental club" maxLength={100} />
                  </Field>
                </div>
                <Field label="Learning objective" htmlFor="area-objective" hint="Optional. If left blank, an objective is generated from the topic title.">
                  <Input id="area-objective" value={areaObjective} onChange={(event) => setAreaObjective(event.target.value)} placeholder="By the end of the lesson, the learner should be able to…" maxLength={200} />
                </Field>
                <Field label="Lesson notes / summary" htmlFor="area-summary" required hint="At least 20 characters. Plain text, written for learners.">
                  <Textarea id="area-summary" value={areaSummary} onChange={(event) => setAreaSummary(event.target.value)} placeholder="Write the main explanation learners will read…" className="min-h-[110px]" />
                </Field>
                <Field label="Key points" htmlFor="area-keypoints" hint="One key point per line. If left blank, the topic title is used as the key point.">
                  <Textarea id="area-keypoints" value={areaKeyPoints} onChange={(event) => setAreaKeyPoints(event.target.value)} placeholder={'First key point\nSecond key point'} className="min-h-[80px]" />
                </Field>
                {areaError ? (
                  <Alert tone="danger" title="Could not add the learning area">
                    {areaError}
                  </Alert>
                ) : null}
                <Button type="submit" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
                  Add learning area
                </Button>
              </form>
            </Card>

            {/* Add strand */}
            <div className="space-y-5">
              <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                  <Layers className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Add a strand + lesson
                </h2>
                <p className="mt-1 text-sm text-muted">Adds a new strand with one sub-strand, one topic and one lesson to an existing learning area.</p>
                <form onSubmit={handleAddStrand} className="mt-4 space-y-4">
                  <Field label="Learning area" htmlFor="strand-area" required>
                    <Select id="strand-area" value={strandAreaId} onChange={(event) => setStrandAreaId(event.target.value)}>
                      {areasByGrade.map(({ grade, list }) => (
                        <optgroup key={grade.id} label={gradeName(grade.id)}>
                          {list.map((area) => (
                            <option key={area.id} value={area.id}>
                              {area.name}{area.isCustom ? ' (Custom)' : ''}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </Select>
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Strand title" htmlFor="strand-title" required>
                      <Input id="strand-title" value={strandTitle} onChange={(event) => setStrandTitle(event.target.value)} placeholder="e.g. Fractions in real life" maxLength={80} />
                    </Field>
                    <Field label="Lesson / topic title" htmlFor="strand-topic" required>
                      <Input id="strand-topic" value={strandTopic} onChange={(event) => setStrandTopic(event.target.value)} placeholder="e.g. Sharing posho and chapati" maxLength={100} />
                    </Field>
                  </div>
                  <Field label="Strand description" htmlFor="strand-desc">
                    <Input id="strand-desc" value={strandDescription} onChange={(event) => setStrandDescription(event.target.value)} placeholder="Optional. Shown under the strand title." maxLength={160} />
                  </Field>
                  <Field label="Learning objective" htmlFor="strand-objective" hint="Optional. If left blank, an objective is generated.">
                    <Input id="strand-objective" value={strandObjective} onChange={(event) => setStrandObjective(event.target.value)} placeholder="By the end of the lesson, the learner should be able to…" maxLength={200} />
                  </Field>
                  <Field label="Lesson notes / summary" htmlFor="strand-summary" required hint="At least 20 characters.">
                    <Textarea id="strand-summary" value={strandSummary} onChange={(event) => setStrandSummary(event.target.value)} placeholder="Write the main explanation learners will read…" className="min-h-[110px]" />
                  </Field>
                  <Field label="Key points" htmlFor="strand-keypoints" hint="One key point per line.">
                    <Textarea id="strand-keypoints" value={strandKeyPoints} onChange={(event) => setStrandKeyPoints(event.target.value)} placeholder={'First key point\nSecond key point'} className="min-h-[80px]" />
                  </Field>
                  {strandError ? (
                    <Alert tone="danger" title="Could not add the strand">
                      {strandError}
                    </Alert>
                  ) : null}
                  <Button type="submit" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
                    Add strand
                  </Button>
                </form>
              </Card>

              <Alert tone="warning" title="Adding content changes what learners see">
                New lessons appear in the Learning Hub immediately and can be completed for XP like any other lesson. They do not have quizzes unless you ask your teacher or administrator to add them. Remove a custom addition below if you added it by mistake.
              </Alert>
            </div>
          </div>

          {/* Custom additions */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">School additions</h2>
            <p className="mt-0.5 text-xs text-muted">Custom learning areas and strands added on this device.</p>

            {db.customAreas.length === 0 && customStrands.length === 0 ? (
              <p className="mt-4 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">No custom content yet. Use the forms above to add a learning area or strand.</p>
            ) : (
              <div className="mt-4 space-y-5">
                {db.customAreas.length > 0 ? (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Custom learning areas</p>
                    <ul className="mt-2.5 space-y-2.5">
                      {db.customAreas.map((area) => (
                        <li key={area.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-2/30 p-3.5">
                          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', ACCENTS[area.accent].soft)}>
                            <SubjectIcon name={area.icon} className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-fg">
                              {area.name} <Badge tone="golden">Custom</Badge>
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              {gradeName(area.gradeId)} • {area.strands.length} strand{area.strands.length === 1 ? '' : 's'} • {countLessons(area)} lesson{countLessons(area) === 1 ? '' : 's'} • {area.strands[0]?.title}
                            </p>
                          </div>
                          <Link href={`/learning-hub?grade=${area.gradeId}&area=${area.id}`} className={buttonClass('secondary', 'sm')}>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                            onClick={() => setRemoveTarget({ kind: 'area', id: area.id, title: area.name })}
                            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {customStrands.length > 0 ? (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Custom strands</p>
                    <ul className="mt-2.5 space-y-2.5">
                      {customStrands.map((strand) => (
                        <li key={strand.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-2/30 p-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                            <Layers className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-fg">
                              {strand.title} <Badge tone="golden">Custom</Badge>
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              {strand.area ? `${strand.area.name} • ${gradeName(strand.area.gradeId)}` : 'Learning area not found'}
                            </p>
                          </div>
                          {strand.area ? (
                            <Link href={`/learning-hub?grade=${strand.area.gradeId}&area=${strand.area.id}`} className={buttonClass('secondary', 'sm')}>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View
                            </Link>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                            onClick={() => setRemoveTarget({ kind: 'strand', id: strand.id, title: strand.title })}
                            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={removeTarget ? `Remove “${removeTarget.title}”?` : 'Remove custom content'}
        description="This removes the custom content and its lessons from the Learning Hub. Built-in demo curriculum is not affected."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmRemove} leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
              Remove
            </Button>
          </>
        }
      >
        <p className="rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm leading-relaxed text-muted">
          Any learner progress recorded against these lessons stays in progress history but the lessons will no longer appear in the Learning Hub.
        </p>
      </Modal>
    </div>
  )
}

export default function AdminCurriculumPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminCurriculumInner />
    </RoleGate>
  )
}
