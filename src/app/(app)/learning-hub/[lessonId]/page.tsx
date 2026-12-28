'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Library,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Button, Card, EmptyState, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { BADGE_MAP } from '@/lib/badges'
import { isPubliclyVisible } from '@/lib/content'
import { findFlatLesson, flattenArea } from '@/lib/curriculum'
import { quizzesForArea } from '@/lib/quizzes'
import { gradeName } from '@/lib/curriculum-kit'
import { cn } from '@/lib/utils'

export default function LessonPage() {
  const params = useParams<{ lessonId: string }>()
  const lessonId = decodeURIComponent(params.lessonId ?? '')
  const { areas, db, progress, completeLesson, toggleLessonBookmark, recordLessonVisit } = useApp()
  const { toast } = useToast()
  const [showTryIt, setShowTryIt] = useState(false)
  const [showRubric, setShowRubric] = useState(false)
  const [celebration, setCelebration] = useState<{ xp: number; badges: string[] } | null>(null)

  const found = useMemo(() => findFlatLesson(areas, lessonId), [areas, lessonId])
  const quizList = useMemo(() => (found ? quizzesForArea(found.area.id) : []), [found])
  const areaLessons = useMemo(() => (found ? flattenArea(found.area) : []), [found])
  const relatedMaterials = useMemo(() => {
    if (!found) return []
    return db.resources
      .filter(
        (resource) =>
          isPubliclyVisible(resource) &&
          resource.gradeIds.includes(found.area.gradeId) &&
          (resource.areaId === found.area.id || resource.areaName === found.area.name),
      )
      .slice(0, 4)
  }, [db.resources, found])

  useEffect(() => {
    if (found) recordLessonVisit(found.lesson.id, found.area.id)
  }, [found?.lesson.id, found?.area.id, recordLessonVisit])
  const indexInArea = found ? areaLessons.findIndex((entry) => entry.lesson.id === found.lesson.id) : -1
  const previous = indexInArea > 0 ? areaLessons[indexInArea - 1] : undefined
  const next = indexInArea >= 0 && indexInArea < areaLessons.length - 1 ? areaLessons[indexInArea + 1] : undefined

  if (!found) {
    return (
      <EmptyState
        icon={<BookOpen className="h-6 w-6" />}
        title="Lesson not found"
        description="The lesson you are looking for may have been moved or removed. Browse the Learning Hub to find another lesson."
        action={
          <Link href="/learning-hub" className={buttonClass('primary', 'md')}>
            Back to Learning Hub
          </Link>
        }
      />
    )
  }

  const { lesson, area, strand, subStrand } = found
  const accent = ACCENTS[area.accent]
  const isDone = progress.completedLessons.includes(lesson.id)
  const isBookmarked = (progress.bookmarkedLessons ?? []).includes(lesson.id)

  function handleBookmark() {
    toggleLessonBookmark(lesson.id)
    toast({
      title: isBookmarked ? 'Bookmark removed' : 'Lesson bookmarked',
      description: isBookmarked
        ? 'Removed from your saved lessons.'
        : 'Saved! You can jump straight back to this lesson from your dashboard or Learning Hub.',
      tone: 'info',
    })
  }

  function handleComplete() {
    const result = completeLesson(lesson.id, area.id)
    if (result.alreadyDone) {
      toast({ title: 'Already completed', description: 'You have completed this lesson before. Re-reading is a great way to revise!', tone: 'info' })
      return
    }
    setCelebration({ xp: result.xpEarned, badges: result.newBadges })
    toast({
      title: `Lesson complete! +${result.xpEarned} XP`,
      description: result.newBadges.length > 0 ? 'You unlocked a new badge — check the celebration below.' : 'Your streak and progress have been updated.',
      tone: 'success',
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
      <div className="min-w-0">
        <PageHeader
          crumbs={[
            { label: 'Learning Hub', href: `/learning-hub?grade=${area.gradeId}` },
            { label: gradeName(area.gradeId), href: `/learning-hub?grade=${area.gradeId}` },
            { label: area.name, href: `/learning-hub?grade=${area.gradeId}&area=${area.id}` },
            { label: lesson.title },
          ]}
          eyebrow={`${area.name} • ${strand.title}`}
          title={lesson.title}
          description={lesson.objective}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={isBookmarked ? 'soft' : 'secondary'}
                size="sm"
                onClick={handleBookmark}
                leftIcon={isBookmarked ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
              >
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              {isDone ? (
                <Badge tone="success" className="!px-3 !py-1.5 !text-xs">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Completed
                </Badge>
              ) : null}
            </div>
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold', accent.soft, accent.border)}>
            <SubjectIcon name={area.icon} className="h-4 w-4" /> {area.name}
          </span>
          <Badge tone="neutral"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMin} min read</Badge>
          <Badge tone="neutral">{subStrand.title}</Badge>
          <Badge tone="outline">Demo lesson</Badge>
        </div>

        <Card className="p-5 sm:p-7">
          <section aria-labelledby="objective-heading">
            <h2 id="objective-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <Target className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Specific learning outcomes
            </h2>
            {lesson.specificLearningOutcomes && lesson.specificLearningOutcomes.length > 0 ? (
              <ul className="mt-2.5 space-y-2 rounded-2xl bg-forest-50/70 p-4 text-sm font-medium leading-relaxed text-forest-900 dark:bg-forest-900/35 dark:text-forest-50">
                {lesson.specificLearningOutcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 rounded-2xl bg-forest-50/70 px-4 py-3 text-sm font-medium leading-relaxed text-forest-900 dark:bg-forest-900/35 dark:text-forest-50">
                {lesson.objective}
              </p>
            )}
            {lesson.keyInquiryQuestion ? (
              <p className="mt-3 rounded-xl border border-golden-200 bg-golden-50/60 px-4 py-2.5 text-xs font-semibold text-fg dark:border-golden-700/40 dark:bg-golden-700/10">
                <span className="uppercase tracking-wider text-golden-700 dark:text-golden-300">Key inquiry question: </span>
                {lesson.keyInquiryQuestion}
              </p>
            ) : null}
          </section>

          <section aria-labelledby="summary-heading" className="mt-7">
            <h2 id="summary-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <BookOpen className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Let&apos;s understand
            </h2>
            <p className="mt-2.5 text-[15px] leading-7 text-fg/90">{lesson.summary}</p>
          </section>

          <section aria-labelledby="points-heading" className="mt-7">
            <h2 id="points-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <ListChecks className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Key points to remember
            </h2>
            <ul className="mt-3 space-y-2.5">
              {lesson.keyPoints.map((point, index) => (
                <li key={point} className="flex gap-3 rounded-2xl border border-line bg-surface-2/40 px-4 py-3 text-sm leading-relaxed text-fg/90">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-forest-600 text-[11px] font-bold text-white dark:bg-forest-400 dark:text-forest-950">
                    {index + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {lesson.example ? (
            <section aria-labelledby="example-heading" className="mt-7">
              <h2 id="example-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                <Lightbulb className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Worked example
              </h2>
              <div className="mt-3 rounded-2xl border border-golden-200 bg-golden-50/70 p-4 dark:border-golden-700/50 dark:bg-golden-700/10 sm:p-5">
                <p className="text-sm font-bold text-fg">{lesson.example.prompt}</p>
                <ol className="mt-3 space-y-2">
                  {lesson.example.steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg/90">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-golden-400 text-[11px] font-bold text-charcoal-900">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          ) : null}

          {lesson.tryIt ? (
            <section aria-labelledby="tryit-heading" className="mt-7">
              <h2 id="tryit-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Try it yourself
              </h2>
              <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-800 dark:bg-sky-900/25 sm:p-5">
                <p className="text-sm font-semibold leading-relaxed text-fg">{lesson.tryIt.question}</p>
                <div className="mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowTryIt((value) => !value)}
                    leftIcon={showTryIt ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  >
                    {showTryIt ? 'Hide answer' : 'Show answer'}
                  </Button>
                  {showTryIt ? (
                    <p className="animate-fade-up mt-3 rounded-xl bg-surface px-4 py-3 text-sm leading-relaxed text-fg">
                      <span className="font-bold text-forest-700 dark:text-forest-300">Answer: </span>
                      {lesson.tryIt.answer}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {lesson.learningExperiences && lesson.learningExperiences.length > 0 ? (
            <section aria-labelledby="experiences-heading" className="mt-7">
              <h2 id="experiences-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                <Activity className="h-5 w-5 text-teal-600 dark:text-teal-300" aria-hidden="true" /> Learning experiences &amp; activities
              </h2>
              <ul className="mt-3 space-y-2">
                {lesson.learningExperiences.map((exp) => (
                  <li key={exp} className="flex gap-3 rounded-2xl border border-line bg-surface-2/30 px-4 py-2.5 text-sm leading-relaxed text-fg/90">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {lesson.assessmentCriteria && lesson.assessmentCriteria.length > 0 ? (
            <section aria-labelledby="criteria-heading" className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="criteria-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                  <Award className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> Competency assessment criteria
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowRubric((v) => !v)}>
                  {showRubric ? 'Hide rubric' : 'View CBC rubric'}
                </Button>
              </div>
              {showRubric ? (
                <ul className="mt-3 space-y-2 rounded-2xl border border-line bg-surface-2/40 p-4 text-xs leading-relaxed text-fg/90">
                  {lesson.assessmentCriteria.map((criterion) => (
                    <li key={criterion}>{criterion}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {celebration ? (
            <div className="animate-pop mt-7 rounded-2xl border-2 border-golden-300 bg-golden-50 p-5 text-center dark:border-golden-700 dark:bg-golden-700/15">
              <p className="text-3xl" aria-hidden="true">🎉</p>
              <p className="mt-1 font-display text-xl font-bold text-fg">Hongera! Lesson complete</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-golden-700 dark:text-golden-200">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> +{celebration.xp} XP added to your profile
              </p>
              {celebration.badges.length > 0 ? (
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {celebration.badges.map((id) => (
                    <Badge key={id} tone="golden" className="!px-3 !py-1 !text-xs">
                      <span aria-hidden="true">{BADGE_MAP[id]?.emoji ?? '🏅'}</span> {BADGE_MAP[id]?.name ?? id}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
            <div className="flex flex-wrap gap-2">
              {quizList.length > 0 ? (
                <Link href={`/quizzes/${quizList[0]?.id}`} className={buttonClass('secondary', 'md')}>
                  Practise this learning area
                </Link>
              ) : (
                <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
                  Go to Revision Centre
                </Link>
              )}
            </div>
            {isDone ? (
              <span className="inline-flex items-center gap-2 text-sm font-bold text-forest-700 dark:text-forest-300">
                <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" /> You have completed this lesson
              </span>
            ) : (
              <Button size="lg" onClick={handleComplete} leftIcon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}>
                Mark lesson complete (+20 XP)
              </Button>
            )}
          </div>
        </Card>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {previous ? (
            <Link href={`/learning-hub/${previous.lesson.id}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-forest-300">
              <ArrowLeft className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">Previous lesson</span>
                <span className="mt-0.5 block truncate text-sm font-bold text-fg">{previous.lesson.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/learning-hub/${next.lesson.id}`} className="group flex items-center justify-end gap-3 rounded-2xl border border-line bg-surface p-4 text-right transition-colors hover:border-forest-300">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">Next lesson</span>
                <span className="mt-0.5 block truncate text-sm font-bold text-fg">{next.lesson.title}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ) : (
            <Link href={`/learning-hub?grade=${area.gradeId}&area=${area.id}`} className={buttonClass('secondary', 'md', 'justify-between')}>
              Back to {area.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-fg">In this learning area</h2>
          <p className="mt-1 text-xs text-muted">{strand.title}</p>
          <ol className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1">
            {areaLessons.map((entry, index) => {
              const active = entry.lesson.id === lesson.id
              const done = progress.completedLessons.includes(entry.lesson.id)
              return (
                <li key={entry.lesson.id}>
                  <Link
                    href={`/learning-hub/${entry.lesson.id}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors',
                      active ? 'bg-forest-700 text-white dark:bg-forest-500 dark:text-forest-950' : 'text-muted hover:bg-surface-2 hover:text-fg',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold',
                        active ? 'bg-white/20' : done ? 'bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-100' : 'bg-surface-2',
                      )}
                    >
                      {done && !active ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : index + 1}
                    </span>
                    <span className="truncate">{entry.lesson.title}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </Card>

        {quizList.length > 0 ? (
          <Card className="border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">Check your understanding</p>
            <p className="mt-1.5 text-sm font-bold text-fg">{quizList[0]?.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {quizList[0]?.questions.length} questions • {quizList[0]?.estimatedMin} min • instant feedback
            </p>
            <Link href={`/quizzes/${quizList[0]?.id}`} className={buttonClass('primary', 'sm', 'mt-3 w-full')}>
              Take the quiz <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Card>
        ) : null}

        {relatedMaterials.length > 0 ? (
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <Library className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Related resources
            </h2>
            <p className="mt-1 text-xs text-muted">Approved study guides, diagrams, videos and notes for {area.name}.</p>
            <ul className="mt-3 space-y-2">
              {relatedMaterials.map((res) => (
                <li key={res.id}>
                  <Link
                    href={`/library/${res.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs font-semibold text-fg transition-colors hover:border-forest-300"
                  >
                    <span className="truncate">{res.title}</span>
                    {res.deliveryMode === 'link_out' ? (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        <Alert tone="info" icon={<Sparkles className="h-4 w-4" aria-hidden="true" />} title="Need help understanding?">
          Ask the AI Study Buddy for a hint, or try the non-AI study tips on the same page.
        </Alert>
      </aside>
    </div>
  )
}
