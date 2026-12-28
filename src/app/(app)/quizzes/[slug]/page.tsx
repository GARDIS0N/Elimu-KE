'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { Suspense, useMemo } from 'react'
import { ClipboardCheck, Clock, RefreshCw } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { QuizRunner } from '@/components/quiz-runner'
import { Alert, Badge, EmptyState, buttonClass } from '@/components/ui'
import { gradeName } from '@/lib/curriculum'
import { bestAttemptForQuiz } from '@/lib/engine'
import { getQuizById } from '@/lib/quizzes'

function QuizPageInner() {
  const params = useParams<{ slug: string }>()
  const searchParams = useSearchParams()
  const { progress } = useApp()
  const quizId = decodeURIComponent(params.slug ?? '')
  const isRevision = searchParams.get('revision') === '1'
  const quiz = useMemo(() => getQuizById(quizId), [quizId])

  if (!quiz) {
    return (
      <EmptyState
        icon={<ClipboardCheck className="h-6 w-6" />}
        title="Quiz not found"
        description="This quiz may have been removed. Browse the full quiz bank to find another one."
        action={
          <Link href="/quizzes" className={buttonClass('primary', 'md')}>
            Back to quizzes
          </Link>
        }
      />
    )
  }

  const best = bestAttemptForQuiz(progress.attempts, quiz.id)
  const typeCount = new Set(quiz.questions.map((question) => question.type)).size

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        crumbs={[{ label: 'Quizzes', href: '/quizzes' }, { label: quiz.title }]}
        eyebrow={`${gradeName(quiz.gradeId)} • ${quiz.difficulty}`}
        title={quiz.title}
        description={quiz.description}
        actions={
          isRevision ? (
            <Badge tone="violet" className="!px-3 !py-1.5 !text-xs">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Revision practice
            </Badge>
          ) : null
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{quiz.questions.length} questions</Badge>
        <Badge tone="neutral">{typeCount} question types</Badge>
        <Badge tone="neutral"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> about {quiz.estimatedMin} min</Badge>
        {best ? <Badge tone="success">Best score {best.scorePct}%</Badge> : null}
      </div>

      {isRevision ? (
        <Alert tone="info" title="Targeted revision session" className="mb-5">
          You are re-attempting this quiz from the Revision Centre. Take your time, read every explanation, and remember this attempt is marked as revision practice.
        </Alert>
      ) : null}

      <QuizRunner
        key={`${quiz.id}-${isRevision ? 'revision' : 'normal'}`}
        quiz={quiz}
        isRevision={isRevision}
      />
    </div>
  )
}

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="h-24" />}>
      <QuizPageInner />
    </Suspense>
  )
}
