'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, RefreshCw, Search, Sparkles, Target } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { SubjectIcon } from '@/components/subject-icon'
import { Badge, Card, EmptyState, Input, ProgressBar, Select, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { GRADES, gradeName } from '@/lib/curriculum'
import { bestAttemptForQuiz } from '@/lib/engine'
import { QUIZZES } from '@/lib/quizzes'
import { cn } from '@/lib/utils'

export default function QuizzesPage() {
  const { user, progress } = useApp()
  const [gradeFilter, setGradeFilter] = useState<string>(user?.gradeId ?? 'all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return QUIZZES.filter((quiz) => {
      if (gradeFilter !== 'all' && quiz.gradeId !== gradeFilter) return false
      if (q.length === 0) return true
      return (
        quiz.title.toLowerCase().includes(q) ||
        quiz.description.toLowerCase().includes(q) ||
        quiz.difficulty.toLowerCase().includes(q)
      )
    })
  }, [gradeFilter, query])

  const attemptedCount = QUIZZES.filter((quiz) => bestAttemptForQuiz(progress.attempts, quiz.id)).length
  const myGradeQuizzes = QUIZZES.filter((quiz) => quiz.gradeId === user?.gradeId)

  return (
    <div>
      <PageHeader
        eyebrow="Assessment"
        title="Quizzes that teach while they test"
        description="Every question gives instant feedback and a clear explanation. Track your best score, see your competency band and earn XP for every correct answer."
        crumbs={[{ label: 'Quizzes' }]}
        actions={
          <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
            <Target className="h-4 w-4" aria-hidden="true" /> Revision Centre
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{QUIZZES.length}</p>
            <p className="mt-1 text-xs text-muted">Quizzes in the demo bank</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{attemptedCount}</p>
            <p className="mt-1 text-xs text-muted">Quizzes you have attempted</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{myGradeQuizzes.length}</p>
            <p className="mt-1 text-xs text-muted">For your grade{user?.gradeId ? ` (${gradeName(user.gradeId)})` : ''}</p>
          </div>
        </Card>
      </div>

      <Card className="mb-6 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
          <div>
            <label htmlFor="quiz-grade" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Show quizzes for
            </label>
            <Select id="quiz-grade" value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}>
              <option value="all">All grades</option>
              {GRADES.filter((grade) => QUIZZES.some((quiz) => quiz.gradeId === grade.id)).map((grade) => (
                <option key={grade.id} value={grade.id}>
                  {grade.name} — {grade.longName}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="quiz-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Search quizzes
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                id="quiz-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. fractions, algebra, cells, photosynthesis…"
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No quizzes found"
          description={
            gradeFilter === user?.gradeId
              ? 'There are no demo quizzes for your grade yet. Switch to “All grades” to browse quizzes from other grades, or try the Revision Centre.'
              : 'Try a different grade or search word.'
          }
          action={
            <button
              type="button"
              onClick={() => {
                setGradeFilter('all')
                setQuery('')
              }}
              className={buttonClass('secondary', 'md')}
            >
              Show all quizzes
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((quiz) => {
            const best = bestAttemptForQuiz(progress.attempts, quiz.id)
            const accent = ACCENTS[quiz.accent]
            const typeCount = new Set(quiz.questions.map((question) => question.type)).size
            return (
              <Card key={quiz.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl', accent.soft)}>
                    <SubjectIcon name={quiz.icon} className="h-6 w-6" />
                  </span>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Badge tone={quiz.difficulty === 'Starter' ? 'success' : quiz.difficulty === 'Growing' ? 'info' : 'violet'}>{quiz.difficulty}</Badge>
                    {best ? <Badge tone="success">Best {best.scorePct}%</Badge> : null}
                  </div>
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold leading-snug tracking-tight text-fg">{quiz.title}</h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{quiz.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{gradeName(quiz.gradeId)}</Badge>
                  <Badge tone="neutral">{quiz.questions.length} questions</Badge>
                  <Badge tone="neutral">{typeCount} question types</Badge>
                  <Badge tone="neutral"><Clock className="h-3 w-3" aria-hidden="true" /> {quiz.estimatedMin} min</Badge>
                </div>
                {best ? (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted">
                      <span>Your best score</span>
                      <span>{best.correct}/{best.total} correct</span>
                    </div>
                    <ProgressBar value={best.scorePct} tone={quiz.accent} size="sm" className="mt-1.5" label="Best score" />
                  </div>
                ) : null}
                <div className="mt-5 flex gap-2">
                  <Link href={`/quizzes/${quiz.id}`} className={buttonClass(best ? 'secondary' : 'primary', 'md', 'flex-1')}>
                    {best ? 'Try again' : 'Start quiz'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {best && best.scorePct < 70 ? (
                    <Link
                      href={`/quizzes/${quiz.id}?revision=1`}
                      className={buttonClass('outline', 'md')}
                      aria-label={`Revise ${quiz.title}`}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" /> Revise
                    </Link>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
