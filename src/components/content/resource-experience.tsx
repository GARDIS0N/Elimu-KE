'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  ExternalLink,
  Eye,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  Link2,
  ListChecks,
  PenLine,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { Alert, Badge, Button, Card, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import {
  LICENSE_META,
  RESOURCE_COMPLETE_XP,
  curriculumPathLabel,
  gradeRangeLabel,
  isPubliclyVisible,
  isValidHttpUrl,
  lessonHasContent,
  sectionToEditorText,
} from '@/lib/content'
import { gradeName } from '@/lib/curriculum'
import type { LibraryResource, ReviewStatus } from '@/lib/types'
import { cn } from '@/lib/utils'
import { MediaAttachment } from './media-attachment'

function formatDate(iso: string | undefined): string {
  if (!iso) return 'Not recorded'
  const date = new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
}

function Paragraphs({ paragraphs, className }: { paragraphs: string[]; className?: string }) {
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 24)}`} className={cn('mt-3 text-[15px] leading-7 text-fg/90 first:mt-0', className)}>
          {paragraph}
        </p>
      ))}
    </>
  )
}

function BulletList({ items, tone = 'forest' }: { items: string[]; tone?: 'forest' | 'golden' | 'sky' }) {
  const dot = tone === 'golden' ? 'bg-golden-500' : tone === 'sky' ? 'bg-sky-500' : 'bg-forest-500'
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`} className="flex gap-3 rounded-xl bg-surface-2/50 px-3.5 py-2.5 text-sm leading-relaxed text-fg/90">
          <span className={cn('mt-2 h-1.5 w-1.5 shrink-0 rounded-full', dot)} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function PracticeCard({ index, prompt, answer, explanation }: { index: number; prompt: string; answer: string; explanation?: string }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="rounded-2xl border border-line bg-surface-2/40 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-forest-100 text-xs font-bold text-forest-800 dark:bg-forest-900/60 dark:text-forest-100">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-relaxed text-fg">{prompt}</p>
          {shown ? (
            <div className="mt-3 rounded-xl border border-forest-200 bg-forest-50/70 p-3.5 text-sm leading-relaxed text-forest-950 dark:border-forest-800 dark:bg-forest-950/40 dark:text-forest-100">
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">Model answer</p>
              <p className="mt-1 font-medium">{answer}</p>
              {explanation ? <p className="mt-2 opacity-90">{explanation}</p> : null}
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setShown((value) => !value)}
            aria-expanded={shown}
            className={buttonClass(shown ? 'ghost' : 'soft', 'sm', 'mt-3')}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" /> {shown ? 'Hide answer' : 'Show answer'}
          </button>
        </div>
      </div>
    </div>
  )
}

function QuizSelfCheck({ resource }: { resource: LibraryResource }) {
  const questions = useMemo(() => resource.lesson?.quizQuestions ?? [], [resource.lesson])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const answered = Object.keys(answers).length
  const correct = questions.filter((question) => answers[question.id] === question.correctIndex).length

  if (questions.length === 0) return null

  return (
    <section aria-label="Quick quiz" className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 dark:border-sky-900/60 dark:bg-sky-950/20">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
            <ListChecks className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Quick quiz — check yourself
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Choose one answer for each question. This self-check is not recorded on your profile. For XP and badges, open a curriculum quiz from the Quizzes page.
          </p>
        </div>
        {answered > 0 ? (
          <Badge tone={correct === questions.length ? 'success' : 'info'}>
            {correct} / {questions.length} correct
          </Badge>
        ) : null}
      </div>

      <ol className="mt-4 space-y-4">
        {questions.map((question, questionIndex) => {
          const chosen = answers[question.id]
          const hasChosen = typeof chosen === 'number'
          return (
            <li key={question.id} className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-sm font-semibold leading-relaxed text-fg">
                <span className="mr-1.5 text-muted">{questionIndex + 1}.</span>
                {question.prompt}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-label={`Options for question ${questionIndex + 1}`}>
                {question.options.map((option, optionIndex) => {
                  const isChosen = chosen === optionIndex
                  const isCorrectAnswer = question.correctIndex === optionIndex
                  const showCorrect = hasChosen && isCorrectAnswer
                  const showWrong = hasChosen && isChosen && !isCorrectAnswer
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={hasChosen}
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                      className={cn(
                        'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors',
                        showCorrect
                          ? 'border-forest-500 bg-forest-50 text-forest-900 dark:border-forest-400 dark:bg-forest-950/50 dark:text-forest-100'
                          : showWrong
                            ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100'
                            : isChosen
                              ? 'border-sky-400 bg-sky-50 text-sky-900 dark:bg-sky-950/40 dark:text-sky-100'
                              : 'border-line bg-surface text-fg hover:border-sky-300 hover:bg-sky-50/50 dark:hover:bg-sky-950/20',
                        hasChosen && !isChosen && !showCorrect ? 'opacity-60' : '',
                      )}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="min-w-0 flex-1">{option}</span>
                      {showCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                    </button>
                  )
                })}
              </div>
              {hasChosen ? (
                <div
                  role="status"
                  className={cn(
                    'mt-3 rounded-xl px-3.5 py-3 text-xs leading-relaxed',
                    chosen === question.correctIndex
                      ? 'bg-forest-50 text-forest-900 dark:bg-forest-950/40 dark:text-forest-100'
                      : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100',
                  )}
                >
                  <p className="font-bold">
                    {chosen === question.correctIndex
                      ? 'Correct — well done!'
                      : `Not quite. The correct answer is ${String.fromCharCode(65 + question.correctIndex)}.`}
                  </p>
                  {question.explanation ? <p className="mt-1">{question.explanation}</p> : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>

      {answered === questions.length ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <p className="text-sm font-semibold text-fg">
            You scored {correct} out of {questions.length}.
            {correct === questions.length ? ' Excellent work!' : ' Re-read the explanations and try again.'}
          </p>
          <Button variant="secondary" size="sm" leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />} onClick={() => setAnswers({})}>
            Try again
          </Button>
        </div>
      ) : null}
    </section>
  )
}

const REVIEW_BADGE_TONE: Record<ReviewStatus, 'neutral' | 'success' | 'info' | 'warning' | 'danger' | 'violet'> = {
  draft: 'neutral',
  ai_draft: 'violet',
  in_review: 'warning',
  approved: 'success',
  changes_requested: 'danger',
  archived: 'neutral',
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const meta = REVIEW_META[status]
  return <Badge tone={REVIEW_BADGE_TONE[status]}>{meta}</Badge>
}

const REVIEW_META: Record<ReviewStatus, string> = {
  draft: 'Draft',
  ai_draft: 'AI draft',
  in_review: 'In review',
  approved: 'Approved & published',
  changes_requested: 'Changes requested',
  archived: 'Archived',
}

/**
 * The learner-facing (and admin preview) rendering of a library resource:
 * structured lessons, legacy reading sections, uploaded/external media,
 * self-check quiz, attribution and completion tracking.
 */
export function ResourceExperience({ resource, preview = false }: { resource: LibraryResource; preview?: boolean }) {
  const { user, progress, markResourceViewed, completeResource } = useApp()
  const { toast } = useToast()
  const viewedRef = useRef(false)

  const lesson = resource.lesson
  const hasLesson = Boolean(lesson && lessonHasContent(lesson))
  const publicResource = isPubliclyVisible(resource)
  const isStudent = user?.role === 'student'
  const completedEntry = progress.resourceProgress?.[resource.id]
  const completed = Boolean(completedEntry?.completedAt)
  const license = LICENSE_META[resource.licenseStatus]
  const externalUrl = isValidHttpUrl(resource.sourceUrl) ? resource.sourceUrl?.trim() : undefined
  const attachments = resource.attachments ?? []

  // Record that a learner opened this approved material (once per mount, throttled in provider).
  useEffect(() => {
    if (preview || !isStudent || !publicResource || viewedRef.current) return
    viewedRef.current = true
    markResourceViewed(resource.id)
  }, [preview, isStudent, publicResource, resource.id, markResourceViewed])

  function handleComplete() {
    const result = completeResource(resource.id)
    if (result.alreadyDone) {
      toast({ title: 'Already completed', description: 'You have already earned XP for this material.', tone: 'info' })
      return
    }
    if (result.xpEarned > 0) {
      toast({
        title: 'Material completed',
        description: `Well done! You earned ${result.xpEarned} XP. Keep your streak going.`,
        tone: 'success',
      })
    }
  }

  return (
    <div className="space-y-8">
      {/* Link-out callout */}
      {resource.deliveryMode === 'link_out' ? (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">
                <Link2 className="h-4 w-4" aria-hidden="true" /> Hosted on the original website
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-fg">{resource.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{resource.description}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Elimu KE does not store or copy this material. The button below takes you to the original source
                ({resource.sourceName}) in a new tab so the creator receives the visit and attribution.
              </p>
            </div>
            {externalUrl ? (
              <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'lg')}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open original resource
              </a>
            ) : (
              <Alert tone="warning" title="Link missing">
                No valid link is recorded for this resource yet.
              </Alert>
            )}
          </div>
          {attachments.length > 0 ? (
            <div className="mt-5 space-y-4">
              {attachments.map((attachment) => (
                <MediaAttachment key={attachment.id} attachment={attachment} />
              ))}
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* Structured lesson */}
      {hasLesson && lesson && resource.deliveryMode === 'hosted' ? (
        <article className="space-y-8">
          {lesson.introduction ? (
            <section aria-label="Introduction">
              <div className="rounded-2xl border border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800/70 dark:bg-forest-950/30">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-forest-700 dark:text-forest-200">
                  <Quote className="h-4 w-4" aria-hidden="true" /> Introduction
                </h2>
                <p className="mt-2 text-[15px] leading-7 text-fg/90">{lesson.introduction}</p>
              </div>
            </section>
          ) : null}

          {lesson.objectives.length > 0 ? (
            <section aria-label="Learning objectives">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                <Target className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Learning objectives
              </h2>
              <p className="mt-1 text-sm text-muted">By the end of this lesson, you should be able to:</p>
              <ul className="mt-4 grid gap-2.5">
                {lesson.objectives.map((objective, index) => (
                  <li key={index} className="flex gap-3 rounded-xl border border-line bg-surface-2/40 px-3.5 py-3 text-sm leading-relaxed text-fg/90">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-100 text-[11px] font-bold text-forest-800 dark:bg-forest-900/60 dark:text-forest-100">
                      {index + 1}
                    </span>
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {lesson.sections.length > 0 ? (
            <section aria-label="Explanation">
              {lesson.sections.map((section, index) => (
                <div key={`${section.heading}-${index}`} className={cn(index > 0 ? 'mt-7' : '')}>
                  <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                    <BookOpen className="h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                    {section.heading}
                  </h2>
                  {section.paragraphs.length > 0 ? (
                    <div className="mt-3">
                      <Paragraphs paragraphs={section.paragraphs} />
                    </div>
                  ) : null}
                  {section.bullets && section.bullets.length > 0 ? <BulletList items={section.bullets} /> : null}
                </div>
              ))}
            </section>
          ) : null}

          {lesson.examples.length > 0 ? (
            <section aria-label="Worked examples">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                <PenLine className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Worked examples
              </h2>
              <div className="mt-4 space-y-4">
                {lesson.examples.map((example, index) => (
                  <div key={example.id} className="rounded-2xl border border-line bg-surface-2/30 p-4 sm:p-5">
                    <p className="text-sm font-bold text-fg">
                      <span className="mr-2 text-xs font-bold uppercase tracking-wider text-golden-700 dark:text-golden-300">Example {index + 1}</span>
                      {example.prompt}
                    </p>
                    {example.steps.length > 0 ? (
                      <ol className="mt-3 space-y-2">
                        {example.steps.map((step, stepIndex) => (
                          <li key={stepIndex} className="flex gap-3 text-sm leading-relaxed text-fg/90">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-bold text-muted ring-1 ring-line">
                              {stepIndex + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {example.answer ? (
                      <p className="mt-3 inline-flex rounded-xl bg-forest-50 px-3.5 py-2 text-sm font-bold text-forest-900 ring-1 ring-forest-200 dark:bg-forest-950/40 dark:text-forest-100 dark:ring-forest-800">
                        Answer: {example.answer}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {lesson.realLifeApplications.length > 0 || lesson.activities.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {lesson.realLifeApplications.length > 0 ? (
                <section aria-label="Real-life applications" className="rounded-2xl border border-line bg-surface-2/30 p-5">
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                    <Compass className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Real-life applications
                  </h2>
                  <BulletList items={lesson.realLifeApplications} tone="sky" />
                </section>
              ) : null}
              {lesson.activities.length > 0 ? (
                <section aria-label="Learning activities" className="rounded-2xl border border-line bg-surface-2/30 p-5">
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                    <Activity className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> Learning activities
                  </h2>
                  <BulletList items={lesson.activities} tone="golden" />
                </section>
              ) : null}
            </div>
          ) : null}

          {lesson.practiceQuestions.length > 0 ? (
            <section aria-label="Practice questions">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                <HelpCircle className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Practice questions
              </h2>
              <p className="mt-1 text-sm text-muted">Try each question in your exercise book first, then reveal the model answer to check your work.</p>
              <div className="mt-4 space-y-3">
                {lesson.practiceQuestions.map((question, index) => (
                  <PracticeCard key={question.id} index={index} prompt={question.prompt} answer={question.answer} explanation={question.explanation} />
                ))}
              </div>
            </section>
          ) : null}

          <QuizSelfCheck resource={resource} />

          {lesson.summary || lesson.keyPoints.length > 0 ? (
            <section aria-label="Lesson summary" className="rounded-2xl border border-golden-200 bg-golden-50/60 p-5 dark:border-golden-700/50 dark:bg-golden-700/10">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg">
                <Lightbulb className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Summary
              </h2>
              {lesson.summary ? <p className="mt-2 text-[15px] leading-7 text-fg/90">{lesson.summary}</p> : null}
              {lesson.keyPoints.length > 0 ? (
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">Key points to remember</p>
                  <BulletList items={lesson.keyPoints} tone="golden" />
                </div>
              ) : null}
            </section>
          ) : null}
        </article>
      ) : null}

      {/* Reading sections (legacy guides and non-lesson hosted resources) */}
      {resource.deliveryMode === 'hosted' && resource.body.length > 0 ? (
        <article className={cn('space-y-8', hasLesson ? 'border-t border-line pt-8' : '')}>
          {resource.body.map((section, index) => (
            <section key={`${section.heading}-${index}`}>
              <h2 className="font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">{section.heading}</h2>
              {section.paragraphs.length > 0 ? (
                <div className="mt-3">
                  <Paragraphs paragraphs={section.paragraphs} />
                </div>
              ) : null}
              {section.bullets && section.bullets.length > 0 ? <BulletList items={section.bullets} /> : null}
            </section>
          ))}
        </article>
      ) : null}

      {/* Uploaded & external media */}
      {attachments.length > 0 && resource.deliveryMode !== 'link_out' ? (
        <section aria-label="Media and attachments">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">
            <FileCheck2 className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Videos, files &amp; diagrams
          </h2>
          <div className="mt-4 space-y-4">
            {attachments.map((attachment) => (
              <MediaAttachment key={attachment.id} attachment={attachment} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Tags */}
      {resource.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 border-t border-line pt-5">
          {resource.tags.map((tag) => (
            <Badge key={tag} tone="neutral">#{tag}</Badge>
          ))}
        </div>
      ) : null}

      {/* Attribution & licence */}
      <section aria-label="Source and licence" className="rounded-2xl border border-line bg-surface-2/40 p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-fg">
          <ShieldCheck className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" /> About this resource, source and licence
        </h2>
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Source</dt>
            <dd className="mt-0.5 font-semibold text-fg">{resource.sourceName}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Author / creator</dt>
            <dd className="mt-0.5 font-semibold text-fg">{resource.author}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Publication date</dt>
            <dd className="mt-0.5 font-semibold text-fg">{formatDate(resource.publicationDate)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Licence status</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge tone={license.tone}>{license.label}</Badge>
              {license.tone !== 'danger' && license.tone !== 'warning' ? null : (
                <span className="text-[11px] text-muted">Link-out only unless permission is recorded.</span>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Curriculum path</dt>
            <dd className="mt-0.5 text-fg/90">
              {curriculumPathLabel(resource)} • {gradeRangeLabel(resource)}
            </dd>
          </div>
          {resource.licenseNotes ? (
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Licence &amp; attribution note</dt>
              <dd className="mt-0.5 text-fg/90">{resource.licenseNotes}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Review status</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge tone={REVIEW_BADGE_TONE[resource.reviewStatus]}>{REVIEW_META[resource.reviewStatus]}</Badge>
              {resource.reviewedByName ? (
                <span className="text-xs text-muted">
                  Reviewed by {resource.reviewedByName}
                  {resource.reviewedAt ? ` • ${formatDate(resource.reviewedAt)}` : ''}
                </span>
              ) : null}
            </dd>
          </div>
          {resource.publicationDate ? (
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">Grades</dt>
              <dd className="mt-0.5 text-fg/90">{resource.gradeIds.map((gradeId) => gradeName(gradeId)).join(', ')}</dd>
            </div>
          ) : null}
        </dl>
        {resource.sourceUrl && !externalUrl ? (
          <p className="mt-3 text-xs text-muted">Source URL recorded: {resource.sourceUrl}</p>
        ) : null}
        {externalUrl && resource.deliveryMode !== 'link_out' ? (
          <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'sm', 'mt-4')}>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View original source
          </a>
        ) : null}
        {resource.aiModel ? (
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Drafted with the AI Lesson Generator ({resource.aiModel}) and reviewed by a human before publication. Always compare with your class notes and official KICD materials.
          </p>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Always compare with your class notes and official KICD-approved materials where available.
          </p>
        )}
      </section>

      {/* Learner completion */}
      {!preview && isStudent && publicResource ? (
        <section aria-label="Progress" className="rounded-2xl border border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-950/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {completed ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              ) : (
                <Circle className="mt-0.5 h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-bold text-fg">{completed ? 'You have completed this material' : 'Finished reading or watching?'}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {completed
                    ? `Completed ${formatDate(completedEntry?.completedAt)} • +${completedEntry?.xpEarned ?? RESOURCE_COMPLETE_XP} XP earned${completedEntry?.firstViewedAt ? ` • first opened ${formatDate(completedEntry.firstViewedAt)}` : ''}`
                    : `Mark it as complete to record it in your progress and earn ${RESOURCE_COMPLETE_XP} XP (once per material).`}
                </p>
              </div>
            </div>
            <Button
              variant={completed ? 'secondary' : 'primary'}
              onClick={handleComplete}
              disabled={completed}
              leftIcon={completed ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              {completed ? 'Completed' : 'Mark as complete'}
            </Button>
          </div>
        </section>
      ) : null}

      {!preview && !isStudent ? (
        <p className="rounded-2xl border border-line bg-surface-2/40 px-4 py-3 text-xs leading-relaxed text-muted">
          Preview mode. Learner progress tracking (viewed/completed + {RESOURCE_COMPLETE_XP} XP) applies only when a learner opens an approved resource.
        </p>
      ) : null}
    </div>
  )
}

/** Small helper used by admin previews: list the text of each lesson section. */
export function lessonSectionPreview(resource: LibraryResource): { heading: string; text: string }[] {
  return (resource.lesson?.sections ?? []).map((section) => ({ heading: section.heading, text: sectionToEditorText(section) }))
}
