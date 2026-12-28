'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Card, EmptyState, ProgressBar, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { computeAreaStats, getWeakAreas, type AreaStatLike } from '@/lib/engine'
import { findArea, flattenArea, gradeName } from '@/lib/curriculum'
import { quizzesForArea } from '@/lib/quizzes'
import { cn } from '@/lib/utils'

const WEAK_THRESHOLD = 0.7

export default function RevisionCentrePage() {
  const { progress, areas, user } = useApp()
  const stats = useMemo(() => computeAreaStats(progress.attempts), [progress.attempts])
  const weak = useMemo(() => getWeakAreas(progress.attempts, WEAK_THRESHOLD), [progress.attempts])
  const strong = stats.filter((stat) => stat.accuracy >= WEAK_THRESHOLD)

  const plan = useMemo(
    () =>
      weak.flatMap((stat) =>
        quizzesForArea(stat.areaId).map((quiz) => ({
          quiz,
          accuracy: stat.accuracy,
          attempts: stat.attempts,
        })),
      ),
    [weak],
  )

  function areaLabel(areaId: string): string {
    const area = findArea(areas, areaId)
    if (!area) return areaId
    return `${area.name} • ${gradeName(area.gradeId)}`
  }

  function areaInfo(areaId: string) {
    return findArea(areas, areaId)
  }

  const revisionAttempts = progress.attempts.filter((attempt) => attempt.isRevision).length

  return (
    <div>
      <PageHeader
        eyebrow="Revision Centre"
        title="Revise my weak areas"
        description="We look at every quiz you have taken, calculate your accuracy for each learning area, and build a revision plan around the areas where you are below 70%."
        crumbs={[{ label: 'Revision Centre' }]}
        actions={
          plan.length > 0 ? (
            <Link href={`/quizzes/${plan[0]?.quiz.id}?revision=1`} className={buttonClass('primary', 'md')}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Start revision
            </Link>
          ) : (
            <Link href="/quizzes" className={buttonClass('primary', 'md')}>
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Take a quiz
            </Link>
          )
        }
      />

      {stats.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" />}
          title="Your revision plan starts after your first quiz"
          description="Once you complete a quiz, the Revision Centre will show your accuracy per learning area and highlight anything below 70% so you know exactly what to revisit."
          action={
            <Link href="/quizzes" className={buttonClass('primary', 'md')}>
              Browse quizzes <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card className="flex items-center gap-3.5 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none text-fg">{weak.length}</p>
                <p className="mt-1 text-xs text-muted">Areas below 70% accuracy</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3.5 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none text-fg">{strong.length}</p>
                <p className="mt-1 text-xs text-muted">Areas at or above 70%</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3.5 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none text-fg">{revisionAttempts}</p>
                <p className="mt-1 text-xs text-muted">Revision attempts completed</p>
              </div>
            </Card>
          </div>

          {weak.length === 0 ? (
            <Alert tone="success" title="No weak areas right now — great work!" icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} className="mb-6">
              Every learning area you have attempted is at or above 70% accuracy. Keep the momentum going: try a new quiz, explore another learning area, or revise anyway to aim for 80%+ (Exceeding expectations).
            </Alert>
          ) : (
            <>
              <Alert tone="warning" title="How your revision plan works" icon={<Sparkles className="h-5 w-5" aria-hidden="true" />} className="mb-6">
                <p>
                  Areas below 70% accuracy are your biggest opportunities to improve. For each weak area we suggest the lessons to re-read and the quiz to re-attempt as a revision session. Revision sessions still earn XP and update your accuracy.
                </p>
              </Alert>

              <section aria-labelledby="weak-heading" className="mb-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 id="weak-heading" className="font-display text-xl font-semibold tracking-tight text-fg">Areas to strengthen</h2>
                  <Badge tone="danger">{weak.length} to revise</Badge>
                </div>
                <div className="space-y-4">
                  {weak.map((stat, index) => (
                    <WeakAreaCard key={stat.areaId} stat={stat} order={index + 1} />
                  ))}
                </div>
              </section>

              <section aria-labelledby="plan-heading" className="mb-8">
                <h2 id="plan-heading" className="font-display text-xl font-semibold tracking-tight text-fg">Your step-by-step revision plan</h2>
                <p className="mt-1 text-sm text-muted">Work through these in order — weakest area first.</p>
                {plan.length === 0 ? (
                  <Card className="mt-4 p-6 text-center">
                    <p className="text-sm text-muted">
                      The weak areas above do not have a matching quiz in the demo bank yet. Re-read the suggested lessons and library guides instead.
                    </p>
                  </Card>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {plan.map((step, index) => {
                      const area = areaInfo(step.quiz.areaId)
                      const accent = ACCENTS[step.quiz.accent]
                      const best = progress.attempts
                        .filter((attempt) => attempt.quizId === step.quiz.id)
                        .reduce((max, attempt) => Math.max(max, attempt.scorePct), 0)
                      return (
                        <li key={step.quiz.id}>
                          <Card className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-forest-700 text-sm font-bold text-white dark:bg-forest-500 dark:text-forest-950">
                              {index + 1}
                            </span>
                            <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl', accent.soft)}>
                              <SubjectIcon name={step.quiz.icon} className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-fg">{step.quiz.title}</p>
                              <p className="mt-0.5 text-xs text-muted">
                                {area?.name ?? 'Learning area'} • {Math.round(step.accuracy * 100)}% accuracy in {step.attempts} attempt{step.attempts === 1 ? '' : 's'}
                                {best > 0 ? ` • best ${best}%` : ''}
                              </p>
                            </div>
                            <Link href={`/quizzes/${step.quiz.id}?revision=1`} className={buttonClass('primary', 'sm')}>
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Revise now
                            </Link>
                          </Card>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </section>
            </>
          )}

          {strong.length > 0 ? (
            <section aria-labelledby="strong-heading">
              <h2 id="strong-heading" className="font-display text-xl font-semibold tracking-tight text-fg">Your strengths</h2>
              <p className="mt-1 text-sm text-muted">Keep these sharp by revisiting them now and then.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {strong.map((stat) => (
                  <Card key={stat.areaId} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-fg">{areaLabel(stat.areaId)}</p>
                      <Badge tone={stat.accuracy >= 0.8 ? 'success' : 'info'}>{Math.round(stat.accuracy * 100)}%</Badge>
                    </div>
                    <ProgressBar value={stat.accuracy * 100} tone="forest" size="sm" className="mt-3" label={`${areaLabel(stat.areaId)} accuracy`} />
                    <p className="mt-2 text-xs text-muted">
                      {stat.correct} of {stat.total} questions correct across {stat.attempts} attempt{stat.attempts === 1 ? '' : 's'}
                    </p>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          {user?.gradeId ? (
            <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30">
              <div className="flex items-center gap-3">
                <Compass className="h-6 w-6 text-forest-700 dark:text-forest-300" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-fg">Want to revise a topic you have not been tested on yet?</p>
                  <p className="mt-0.5 text-xs text-muted">Re-read lessons in the Learning Hub before attempting the quiz.</p>
                </div>
              </div>
              <Link href={`/learning-hub?grade=${user.gradeId}`} className={buttonClass('secondary', 'sm')}>
                Open Learning Hub <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          ) : null}
        </>
      )}
    </div>
  )
}

function WeakAreaCard({ stat, order }: { stat: AreaStatLike; order: number }) {
  const { areas, progress } = useApp()
  const area = findArea(areas, stat.areaId)
  const quizzes = quizzesForArea(stat.areaId)
  const pct = Math.round(stat.accuracy * 100)
  const tone = stat.accuracy < 0.4 ? 'rose' : stat.accuracy < 0.6 ? 'amber' : 'golden'

  const recommendedLessons = area
    ? flattenArea(area)
        .filter((entry) => !progress.completedLessons.includes(entry.lesson.id))
        .slice(0, 3)
    : []

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-sm font-bold text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
            {order}
          </span>
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight text-fg">{area?.name ?? stat.areaId}</h3>
            <p className="mt-0.5 text-xs text-muted">
              {stat.correct} of {stat.total} questions correct • {stat.attempts} attempt{stat.attempts === 1 ? '' : 's'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-bold leading-none text-fg">{pct}%</p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">Below 70% target</p>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar value={pct} tone={tone} label={`${area?.name ?? stat.areaId} accuracy`} />
        <p className="mt-1.5 text-xs text-muted">
          Target: 70% (Meeting expectations). You need {Math.max(0, Math.ceil(stat.total * WEAK_THRESHOLD) - stat.correct)} more correct answer
          {Math.max(0, Math.ceil(stat.total * WEAK_THRESHOLD) - stat.correct) === 1 ? '' : 's'} across practice at this level to cross the target.
        </p>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface-2/40 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" /> Practice quizzes
          </p>
          {quizzes.length > 0 ? (
            <div className="mt-2.5 space-y-2">
              {quizzes.map((quiz) => (
                <Link
                  key={quiz.id}
                  href={`/quizzes/${quiz.id}?revision=1`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-fg transition-colors hover:border-forest-300"
                >
                  <span className="min-w-0 truncate">{quiz.title}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-forest-700 dark:text-forest-300">
                    Revise <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              No demo quiz covers this learning area yet. Use the lesson links to revise, and ask your teacher for a class quiz.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface-2/40 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Lessons to re-read
          </p>
          {area ? (
            recommendedLessons.length > 0 ? (
              <div className="mt-2.5 space-y-2">
                {recommendedLessons.map((entry) => (
                  <Link
                    key={entry.lesson.id}
                    href={`/learning-hub/${entry.lesson.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-fg transition-colors hover:border-forest-300"
                  >
                    <span className="min-w-0 truncate">{entry.lesson.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted">You have completed every lesson in this area. Re-read them in the Learning Hub or focus on quiz explanations.</p>
            )
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-muted">This learning area is not in the current curriculum map.</p>
          )}
        </div>
      </div>
    </Card>
  )
}
