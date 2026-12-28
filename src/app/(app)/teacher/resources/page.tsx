'use client'

import Link from 'next/link'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  FileText,
  Info,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { ReviewStatusBadge } from '@/components/content/resource-experience'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Alert, Badge, Button, Card, Field, Input, Select, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { GRADES, LEVELS, gradeName, levelOfGrade } from '@/lib/curriculum'
import { RESOURCE_TYPE_OPTIONS } from '@/lib/library'
import { relativeTime } from '@/lib/engine'
import type { Accent, ResourceType } from '@/lib/types'
import { cn } from '@/lib/utils'

const ACCENT_OPTIONS: Accent[] = ['forest', 'golden', 'sky', 'violet', 'rose', 'amber', 'teal', 'orange']
/** Full structured lessons are created in the AI Lesson Generator (or by an administrator in Content Studio). */
const SHAREABLE_TYPES = RESOURCE_TYPE_OPTIONS.filter((option) => option !== 'Lesson')

function TeacherResourcesInner() {
  const { user, areas, db, submitResource } = useApp()
  const { toast } = useToast()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<ResourceType>('Study guide')
  const [gradeIds, setGradeIds] = useState<string[]>(['g7'])
  const [areaId, setAreaId] = useState('')
  const [accent, setAccent] = useState<Accent>('forest')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const myResources = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.submittedBy === user?.id)
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [db.resources, user?.id],
  )

  const areaChoices = useMemo(() => {
    const selected = new Set(gradeIds)
    return areas.filter((area) => gradeIds.length === 0 || selected.has(area.gradeId))
  }, [areas, gradeIds])

  const paragraphs = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
  const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length
  const readMin = Math.max(1, Math.round(wordCount / 200))

  if (!user) return null

  function toggleGrade(gradeId: string) {
    setGradeIds((current) => {
      const next = current.includes(gradeId) ? current.filter((id) => id !== gradeId) : [...current, gradeId]
      const nextArea = areaId && areas.find((area) => area.id === areaId && next.includes(area.gradeId)) ? areaId : ''
      if (nextArea !== areaId) setAreaId(nextArea)
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const result = submitResource({
      title,
      description,
      type,
      gradeIds,
      ...(areaId ? { areaId } : {}),
      accent,
      content,
    })
    if (!result.ok) {
      setError(result.error ?? 'Could not submit the resource.')
      return
    }
    setTitle('')
    setDescription('')
    setContent('')
    setAreaId('')
    toast({
      title: 'Submitted for review',
      description: 'An administrator will check your resource before it appears in the Digital Library. You can track its status below.',
      tone: 'success',
    })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Teacher • Share a Resource"
        title="Share a study guide with the library"
        description="Write a short, original study guide or revision notes for your learners. Every submission is reviewed by an administrator before it becomes visible in the Digital Library."
        crumbs={[{ label: 'Teacher Dashboard', href: '/teacher' }, { label: 'Share a Resource' }]}
        actions={
          <>
            <Link href="/library" className={buttonClass('secondary', 'md')}>
              <Eye className="h-4 w-4" aria-hidden="true" /> View library
            </Link>
            <Link href="/teacher/generate" className={buttonClass('primary', 'md')}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Create a full lesson
            </Link>
          </>
        }
      />

      <Alert tone="info" title="Sharing a full lesson instead?" className="mb-5">
        This page is for study guides, revision notes, worksheets, assessments and other short materials. To build a complete structured lesson (introduction, objectives, explanations, worked examples, practice and quiz questions), use the{' '}
        <Link href="/teacher/generate" className="font-bold underline underline-offset-2">
          AI Lesson Generator
        </Link>{' '}
        — it also works as a manual editor when no AI provider is connected.
      </Alert>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
            <FilePlus2 className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> New resource submission
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <Field label="Title" htmlFor="res-title" required hint="At least 5 characters. Keep it clear and specific.">
              <Input
                id="res-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Understanding Fractions — Grade 7 Study Guide"
                maxLength={100}
              />
            </Field>

            <Field label="Short description" htmlFor="res-desc" required hint="Shown in the library list. At least 10 characters.">
              <Textarea
                id="res-desc"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What will learners learn from this resource?"
                className="min-h-[72px]"
                maxLength={240}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Resource type" htmlFor="res-type" required>
                <Select id="res-type" value={type} onChange={(event) => setType(event.target.value as ResourceType)}>
                  {SHAREABLE_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Colour accent" htmlFor="res-accent" hint="Used for the icon tile in the library.">
                <Select id="res-accent" value={accent} onChange={(event) => setAccent(event.target.value as Accent)}>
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
              <p className="mt-0.5 text-xs text-muted">Choose every grade this resource is suitable for.</p>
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
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={checked}
                              onChange={() => toggleGrade(grade.id)}
                            />
                            {checked ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                            {grade.name}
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
                  {gradeIds.length > 1 ? ' (level is set from the first selected grade)' : ''}
                </p>
              ) : null}
            </fieldset>

            <Field label="Learning area (optional)" htmlFor="res-area" hint="Link the resource to a learning area so it can be suggested alongside lessons.">
              <Select
                id="res-area"
                value={areaId}
                onChange={(event) => {
                  const next = event.target.value
                  setAreaId(next)
                  const match = areas.find((area) => area.id === next)
                  if (match) setAccent(match.accent)
                }}
              >
                <option value="">General — not linked to a specific learning area</option>
                {areaChoices.map((area) => (
                  <option key={area.id} value={area.id}>
                    {gradeName(area.gradeId)} — {area.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Content"
              htmlFor="res-content"
              required
              hint="Separate paragraphs with a blank line. Plain text only — no HTML. Aim for 150–800 words."
            >
              <Textarea
                id="res-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={'Write your first paragraph here…\n\nWrite your second paragraph after a blank line…'}
                className="min-h-[220px] font-medium leading-7"
              />
            </Field>

            {paragraphs.length > 0 ? (
              <div className="rounded-2xl border border-line bg-surface-2/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Preview</p>
                <p className="mt-1 text-xs text-muted">
                  {paragraphs.length} paragraph{paragraphs.length === 1 ? '' : 's'} • {wordCount} word{wordCount === 1 ? '' : 's'} • about {readMin} min read • level {LEVELS.find((level) => level.id === levelOfGrade((gradeIds[0] ?? 'g7')))?.name}
                </p>
                <div className="mt-3 space-y-2 rounded-xl bg-surface p-3.5">
                  {paragraphs.slice(0, 2).map((paragraph, index) => (
                    <p key={index} className="line-clamp-3 text-sm leading-relaxed text-fg/85">
                      {paragraph}
                    </p>
                  ))}
                  {paragraphs.length > 2 ? <p className="text-xs font-semibold text-muted">+ {paragraphs.length - 2} more paragraph{paragraphs.length - 2 === 1 ? '' : 's'}…</p> : null}
                </div>
              </div>
            ) : null}

            {error ? (
              <Alert tone="danger" title="Please fix this before submitting">
                {error}
              </Alert>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" size="lg" leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}>
                Submit for review
              </Button>
              <span className="text-xs text-muted">Submissions are saved on this device and reviewed by an administrator account.</span>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <ShieldCheck className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Review guidelines
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted">
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Write original content or content you have permission to share. Do not copy copyrighted textbooks.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Use Kenyan, CBC-appropriate examples and age-appropriate language.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Do not include personal data about learners, phone numbers or home addresses.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> An administrator may approve the resource or send it back with notes for changes.</li>
            </ul>
          </Card>

          <Alert tone="info" title="Demo library note" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
            In this local demo, submissions are stored in this browser and reviewed by the demo administrator account in the review queue (Content Studio → Review queue, or Curriculum → Resource review queue).
          </Alert>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <FileText className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> My submissions
            </h2>
            {myResources.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">You have not submitted any resources yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {myResources.map((resource) => {
                  const published = resource.reviewStatus === 'approved'
                  const needsChanges = resource.reviewStatus === 'changes_requested'
                  const inReview = resource.reviewStatus === 'in_review'
                  const archived = resource.reviewStatus === 'archived'
                  const isLesson = resource.type === 'Lesson'
                  return (
                    <li key={resource.id} className="rounded-2xl border border-line bg-surface-2/30 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-sm font-bold leading-snug text-fg">{resource.title}</p>
                        <ReviewStatusBadge status={resource.reviewStatus} />
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {resource.type} • {resource.gradeIds.map((id) => gradeName(id)).join(', ')} • {inReview || published ? relativeTime(resource.submittedAt ?? resource.createdAt) : relativeTime(resource.createdAt)}
                      </p>
                      {needsChanges ? (
                        <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-2 text-xs leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                          <strong>Reviewer note:</strong> {resource.reviewNote || 'No note was provided. Please review the guidelines and submit an improved version.'}
                        </p>
                      ) : null}
                      {archived && resource.reviewNote ? (
                        <p className="mt-2 text-xs leading-relaxed text-muted">{resource.reviewNote}</p>
                      ) : null}
                      {published ? (
                        <Link href={`/library/${resource.id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                          View in library <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : inReview ? (
                        <span className={cn('mt-2 inline-flex items-center gap-1 text-xs font-semibold', ACCENTS[resource.accent].text)}>
                          Waiting for administrator review
                        </span>
                      ) : needsChanges ? (
                        isLesson ? (
                          <Link href="/teacher/generate" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                            Revise the lesson and resubmit <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        ) : (
                          <Link href="/teacher/resources" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                            Submit an improved version above <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )
                      ) : resource.reviewStatus === 'draft' || resource.reviewStatus === 'ai_draft' ? (
                        <Link href={`/library/${resource.id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                          Preview draft <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function TeacherResourcesPage() {
  return (
    <RoleGate allow={['teacher']}>
      <TeacherResourcesInner />
    </RoleGate>
  )
}
