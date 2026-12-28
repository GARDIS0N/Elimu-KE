'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react'
import { useApp } from './app-provider'
import { SubjectIcon } from './subject-icon'
import { Alert, Badge, Button, Card, ProgressBar, buttonClass } from './ui'
import { useToast } from './ui/toast'
import {
  bandTone,
  competencyBand,
  gradeQuestion,
  isAnswered,
  normalizeText,
  scoreQuiz,
} from '@/lib/engine'
import { questionTypeLabel } from '@/lib/quizzes'
import { BADGE_MAP } from '@/lib/badges'
import type { AnswerValue, Attempt, DragDropQuestion, MatchingQuestion, Question, Quiz } from '@/lib/types'
import { cn } from '@/lib/utils'

/* ------------------------------ helpers ------------------------------ */

function hashSeed(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const result = [...items]
  let state = hashSeed(seed) || 1
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1))
    const temp = result[i] as T
    result[i] = result[j] as T
    result[j] = temp
  }
  return result
}

function correctAnswerText(question: Question): string {
  switch (question.type) {
    case 'mcq':
      return question.options[question.correctIndex] ?? ''
    case 'true_false':
      return question.answer ? 'True' : 'False'
    case 'fill_blank':
      return question.accepted[0] ?? ''
    case 'short_answer':
      return question.modelAnswer
    case 'matching':
      return question.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('; ')
    case 'drag_drop':
      return question.items
        .map((item) => `${item.label} → ${question.bins.find((bin) => bin.id === item.binId)?.label ?? ''}`)
        .join('; ')
  }
}

function answerText(question: Question, answer: AnswerValue | undefined): string {
  if (!answer) return 'Not answered'
  switch (question.type) {
    case 'mcq':
      if (answer.kind !== 'choice') return 'Not answered'
      return question.options[answer.index] ?? 'Not answered'
    case 'true_false':
      if (answer.kind !== 'choice') return 'Not answered'
      return answer.index === 1 ? 'True' : 'False'
    case 'fill_blank':
    case 'short_answer':
      if (answer.kind !== 'text') return 'Not answered'
      return answer.value.trim() || 'Not answered'
    case 'matching':
      if (answer.kind !== 'matching') return 'Not answered'
      return question.pairs.map((pair, i) => `${pair.left} → ${answer.map[String(i)] ?? '—'}`).join('; ')
    case 'drag_drop':
      if (answer.kind !== 'drag') return 'Not answered'
      return question.items
        .map((item) => `${item.label} → ${question.bins.find((bin) => bin.id === answer.map[item.id])?.label ?? '—'}`)
        .join('; ')
  }
}

/* ------------------------------ question views ------------------------------ */

interface ViewProps {
  question: Question
  answer: AnswerValue | undefined
  locked: boolean
  onChange: (answer: AnswerValue) => void
}

function McqView({ question, answer, locked, onChange }: ViewProps & { question: Extract<Question, { type: 'mcq' }> }) {
  const selected = answer?.kind === 'choice' ? answer.index : -1
  return (
    <div>
      {question.imageUrl ? (
        <figure className="mb-5 overflow-hidden rounded-2xl border border-line bg-surface-2/50 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={question.imageUrl}
            alt={question.imageAlt ?? 'Illustration for the question'}
            className="mx-auto max-h-64 w-auto"
            loading="lazy"
          />
        </figure>
      ) : null}
      <div role="radiogroup" aria-label="Answer options" className="grid gap-2.5 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const isSelected = selected === index
          const isCorrect = question.correctIndex === index
          const showCorrect = locked && isCorrect
          const showWrong = locked && isSelected && !isCorrect
          return (
            <button
              key={`${option}-${index}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={locked}
              onClick={() => onChange({ kind: 'choice', index })}
              className={cn(
                'flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all disabled:cursor-default',
                showCorrect
                  ? 'border-forest-500 bg-forest-50 text-forest-900 dark:bg-forest-900/50 dark:text-forest-50'
                  : showWrong
                    ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-900/40 dark:text-rose-50'
                    : isSelected
                      ? 'border-forest-600 bg-forest-50 text-fg dark:border-forest-400 dark:bg-forest-900/50'
                      : 'border-line bg-surface text-fg hover:border-forest-300 hover:bg-surface-2/60',
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                  showCorrect
                    ? 'bg-forest-600 text-white'
                    : showWrong
                      ? 'bg-rose-500 text-white'
                      : isSelected
                        ? 'bg-forest-600 text-white'
                        : 'bg-surface-2 text-muted',
                )}
              >
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1">{option}</span>
              {showCorrect ? <Check className="h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" /> : null}
              {showWrong ? <X className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" /> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TrueFalseView({ question, answer, locked, onChange }: ViewProps & { question: Extract<Question, { type: 'true_false' }> }) {
  const selected = answer?.kind === 'choice' ? answer.index : -1
  const options = [
    { index: 1, label: 'True' },
    { index: 0, label: 'False' },
  ]
  const correctIndex = question.answer ? 1 : 0
  return (
    <div role="radiogroup" aria-label="True or false" className="grid grid-cols-2 gap-3">
      {options.map((option) => {
        const isSelected = selected === option.index
        const showCorrect = locked && option.index === correctIndex
        const showWrong = locked && isSelected && option.index !== correctIndex
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={locked}
            onClick={() => onChange({ kind: 'choice', index: option.index })}
            className={cn(
              'flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-4 py-5 text-base font-bold transition-all disabled:cursor-default',
              showCorrect
                ? 'border-forest-500 bg-forest-50 text-forest-900 dark:bg-forest-900/50 dark:text-forest-50'
                : showWrong
                  ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-900/40 dark:text-rose-50'
                  : isSelected
                    ? 'border-forest-600 bg-forest-50 text-fg dark:border-forest-400 dark:bg-forest-900/50'
                    : 'border-line bg-surface text-fg hover:border-forest-300',
            )}
          >
            {showCorrect ? (
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            ) : showWrong ? (
              <XCircle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <span className="h-5 w-5 rounded-full border-2 border-current opacity-40" aria-hidden="true" />
            )}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function TextAnswerView({
  question,
  answer,
  locked,
  onChange,
  multiline,
}: ViewProps & { multiline?: boolean }) {
  const value = answer?.kind === 'text' ? answer.value : ''
  const common = {
    value,
    disabled: locked,
    'aria-label': multiline ? 'Write your answer' : 'Fill in the blank',
    className: cn(
      'w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-sm text-fg placeholder:text-muted/70 transition-colors focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/25 disabled:opacity-80',
      multiline ? 'min-h-[120px] resize-y leading-relaxed' : 'h-12',
    ),
  }
  return (
    <div>
      {multiline ? (
        <textarea
          {...common}
          placeholder="Write your answer in full sentences…"
          onChange={(event) => onChange({ kind: 'text', value: event.target.value })}
          onKeyDown={(event) => event.stopPropagation()}
        />
      ) : (
        <input
          {...common}
          type="text"
          placeholder="Type your answer here…"
          autoComplete="off"
          onChange={(event) => onChange({ kind: 'text', value: event.target.value })}
        />
      )}
      <p className="mt-2 text-xs text-muted">
        {multiline
          ? 'Tip: include the key science or maths words your teacher would look for.'
          : 'Spelling and capital letters do not matter for this question.'}
      </p>
    </div>
  )
}

function MatchingView({ question, answer, locked, onChange }: ViewProps & { question: MatchingQuestion }) {
  const map = answer?.kind === 'matching' ? answer.map : {}
  const rights = useMemo(() => seededShuffle(question.pairs.map((pair) => pair.right), question.id), [question])
  return (
    <div className="space-y-2.5">
      <div className="hidden grid-cols-2 gap-3 px-1 text-[11px] font-bold uppercase tracking-wider text-muted sm:grid">
        <span>Item</span>
        <span>Match with</span>
      </div>
      {question.pairs.map((pair, index) => {
        const chosen = map[String(index)] ?? ''
        const isCorrect = locked && chosen === pair.right
        const isWrong = locked && chosen !== pair.right
        return (
          <div
            key={pair.left}
            className={cn(
              'grid items-center gap-2 rounded-2xl border-2 p-3 sm:grid-cols-2 sm:gap-3',
              isCorrect
                ? 'border-forest-400 bg-forest-50/70 dark:bg-forest-900/40'
                : isWrong
                  ? 'border-rose-300 bg-rose-50/70 dark:bg-rose-900/30'
                  : 'border-line bg-surface',
            )}
          >
            <div className="flex items-center gap-2 text-sm font-bold text-fg">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[11px] font-bold text-muted">{index + 1}</span>
              {pair.left}
            </div>
            <div>
              <select
                aria-label={`Match for ${pair.left}`}
                disabled={locked}
                value={chosen}
                onChange={(event) => onChange({ kind: 'matching', map: { ...map, [String(index)]: event.target.value } })}
                className={cn(
                  'h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/25 disabled:opacity-80',
                  locked && isCorrect ? 'border-forest-400 font-semibold' : '',
                )}
              >
                <option value="">Choose a match…</option>
                {rights.map((right) => (
                  <option key={right} value={right}>
                    {right}
                  </option>
                ))}
              </select>
              {isWrong && locked ? (
                <p className="mt-1.5 text-xs font-semibold text-forest-700 dark:text-forest-300">Correct match: {pair.right}</p>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DragDropView({ question, answer, locked, onChange }: ViewProps & { question: DragDropQuestion }) {
  const map = answer?.kind === 'drag' ? answer.map : {}
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [draggingItem, setDraggingItem] = useState<string | null>(null)
  const unplaced = question.items.filter((item) => !map[item.id])

  useEffect(() => {
    setSelectedItem(null)
    setDraggingItem(null)
  }, [question.id])

  function place(itemId: string, binId: string) {
    if (locked || !itemId) return
    onChange({ kind: 'drag', map: { ...map, [itemId]: binId } })
    setSelectedItem(null)
    setDraggingItem(null)
  }

  function remove(itemId: string) {
    if (locked) return
    const next = { ...map }
    delete next[itemId]
    onChange({ kind: 'drag', map: next })
  }

  return (
    <div>
      <div className="rounded-2xl border border-dashed border-line bg-surface-2/50 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Items to sort</p>
          <p className="text-[11px] text-muted">Drag an item, or tap it then tap a group.</p>
        </div>
        {unplaced.length === 0 ? (
          <p className="rounded-xl bg-surface px-3 py-2 text-xs font-semibold text-forest-700 dark:text-forest-300">All items placed. Check your answer below.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unplaced.map((item) => (
              <button
                key={item.id}
                type="button"
                data-item-id={item.id}
                draggable={!locked}
                disabled={locked}
                aria-pressed={selectedItem === item.id}
                onDragStart={(event) => {
                  setDraggingItem(item.id)
                  event.dataTransfer.setData('text/plain', item.id)
                  event.dataTransfer.effectAllowed = 'move'
                }}
                onDragEnd={() => setDraggingItem(null)}
                onClick={() => setSelectedItem((current) => (current === item.id ? null : item.id))}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-sm font-semibold transition-all',
                  selectedItem === item.id
                    ? 'border-forest-600 bg-forest-50 text-forest-900 shadow-sm dark:bg-forest-900/50 dark:text-forest-50'
                    : 'border-line bg-surface text-fg hover:border-forest-300',
                )}
              >
                <GripVertical className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={cn('mt-3 grid gap-3', question.bins.length > 2 ? 'md:grid-cols-3' : 'sm:grid-cols-2')}>
        {question.bins.map((bin) => {
          const items = question.items.filter((item) => map[item.id] === bin.id)
          const isDropTarget = Boolean(selectedItem)
          return (
            <div
              key={bin.id}
              data-bin-id={bin.id}
              onDragOver={(event) => {
                if (locked) return
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
              }}
              onDrop={(event) => {
                event.preventDefault()
                const itemId = event.dataTransfer.getData('text/plain') || draggingItem || selectedItem
                if (itemId) place(itemId, bin.id)
              }}
              className={cn(
                'flex min-h-[130px] flex-col rounded-2xl border-2 p-3 transition-colors',
                isDropTarget ? 'border-forest-400 bg-forest-50/50 dark:bg-forest-900/20' : 'border-line bg-surface',
              )}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-muted">{bin.label}</p>
              <div className="mt-2.5 flex flex-1 flex-wrap content-start gap-2">
                {items.length === 0 ? (
                  <span className="self-center text-xs text-muted/80">{isDropTarget ? 'Use the button below to place it' : 'Drop or place items here'}</span>
                ) : (
                  items.map((item) => {
                    const status = locked ? map[item.id] === item.binId : null
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          if (selectedItem) place(selectedItem, bin.id)
                          else remove(item.id)
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-default',
                          status === true
                            ? 'border-forest-400 bg-forest-50 text-forest-800 dark:bg-forest-900/60 dark:text-forest-100'
                            : status === false
                              ? 'border-rose-300 bg-rose-50 text-rose-800 dark:bg-rose-900/40 dark:text-rose-100'
                              : 'border-line bg-surface-2 text-fg hover:border-rose-300',
                        )}
                        title={locked ? undefined : selectedItem ? 'Place selected item here' : 'Tap to return to items'}
                      >
                        {status === true ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                        {status === false ? <X className="h-3 w-3" aria-hidden="true" /> : null}
                        {item.label}
                      </button>
                    )
                  })
                )}
              </div>
              {selectedItem && !locked ? (
                <button
                  type="button"
                  onClick={() => place(selectedItem, bin.id)}
                  className="mt-2.5 w-full rounded-xl border-2 border-dashed border-forest-400 bg-forest-50/80 px-2.5 py-2 text-xs font-bold text-forest-800 transition-colors hover:bg-forest-100 dark:bg-forest-900/40 dark:text-forest-100 dark:hover:bg-forest-900/60"
                >
                  Place “{question.items.find((item) => item.id === selectedItem)?.label}” here
                </button>
              ) : null}
            </div>
          )
        })}
      </div>
      {selectedItem ? (
        <p className="mt-2.5 text-xs font-semibold text-forest-700 dark:text-forest-300" aria-live="polite">
          Now choose the group where “{question.items.find((item) => item.id === selectedItem)?.label}” belongs.
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------ Runner ------------------------------ */

export function QuizRunner({
  quiz,
  isRevision = false,
  backHref = '/quizzes',
  backLabel = 'All quizzes',
}: {
  quiz: Quiz
  isRevision?: boolean
  backHref?: string
  backLabel?: string
}) {
  const { recordAttempt, progress } = useApp()
  const { toast } = useToast()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerValue | undefined>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [needsAnswer, setNeedsAnswer] = useState(false)
  const [finished, setFinished] = useState(false)
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [newBadges, setNewBadges] = useState<string[]>([])

  // Reset whenever a different quiz is opened.
  useEffect(() => {
    setIndex(0)
    setAnswers({})
    setRevealed({})
    setNeedsAnswer(false)
    setFinished(false)
    setAttempt(null)
    setNewBadges([])
  }, [quiz.id])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [index, finished])

  const question = quiz.questions[index]
  const total = quiz.questions.length
  const currentAnswer = question ? answers[question.id] : undefined
  const isRevealed = question ? Boolean(revealed[question.id]) : false
  const wasCorrect = question ? revealed[question.id] === true : false
  const lastQuestion = index === total - 1
  const previousBest = progress.attempts.filter((item) => item.quizId === quiz.id).reduce((best, item) => Math.max(best, item.scorePct), 0)

  const scored = useMemo(() => scoreQuiz(quiz, answers), [quiz, answers])

  function setAnswer(value: AnswerValue) {
    if (!question || isRevealed) return
    setAnswers((current) => ({ ...current, [question.id]: value }))
    setNeedsAnswer(false)
  }

  function checkAnswer() {
    if (!question) return
    if (!isAnswered(question, currentAnswer)) {
      setNeedsAnswer(true)
      return
    }
    const correct = gradeQuestion(question, currentAnswer)
    setRevealed((current) => ({ ...current, [question.id]: correct }))
    if (!correct) toast({ title: 'Not quite — read the explanation', description: 'Mistakes help your brain grow. You will get another chance in the Revision Centre.', tone: 'info' })
  }

  function nextQuestion() {
    if (lastQuestion) {
      finish()
    } else {
      setIndex((value) => value + 1)
      setNeedsAnswer(false)
    }
  }

  function finish() {
    const result = recordAttempt({ quizId: quiz.id, answers, isRevision })
    if (!result) {
      toast({ title: 'Could not save your attempt', description: 'Please make sure you are signed in and try again.', tone: 'danger' })
      return
    }
    setAttempt(result.attempt)
    setNewBadges(result.newBadges)
    setFinished(true)
    if (result.newBadges.length > 0) {
      toast({
        title: result.newBadges.length === 1 ? 'New badge unlocked!' : `${result.newBadges.length} new badges unlocked!`,
        description: result.newBadges.map((id) => (BADGE_MAP[id] ? `${BADGE_MAP[id].emoji} ${BADGE_MAP[id].name}` : id)).join(' · '),
        tone: 'success',
      })
    }
  }

  function retake() {
    setAnswers({})
    setRevealed({})
    setIndex(0)
    setNeedsAnswer(false)
    setFinished(false)
    setAttempt(null)
    setNewBadges([])
  }

  /* ---------- Results view ---------- */
  if (finished && attempt) {
    const band = competencyBand(attempt.scorePct)
    const xpEarned = Math.max(0, attempt.xpEarned)
    return (
      <div className="animate-fade-up space-y-5">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-forest-700 via-forest-600 to-forest-500 px-5 py-7 text-center text-white sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-golden-200">
              {isRevision ? 'Revision session complete' : 'Quiz complete'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">{quiz.title}</h2>
            <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
              <div
                className="flex h-32 w-32 flex-col items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#facc15 ${attempt.scorePct * 3.6}deg, rgba(255,255,255,0.18) 0deg)` }}
                role="img"
                aria-label={`Score ${attempt.scorePct} percent`}
              >
                <div className="flex h-[6.6rem] w-[6.6rem] flex-col items-center justify-center rounded-full bg-forest-700">
                  <span className="font-display text-4xl font-bold leading-none">{attempt.scorePct}%</span>
                  <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-forest-100">
                    {attempt.correct}/{attempt.total} correct
                  </span>
                </div>
              </div>
              <div className="text-center sm:text-left">
                <Badge tone={bandTone(band)} className="!border-white/25 !bg-white/15 !text-white">
                  {band}
                </Badge>
                <p className="mt-3 text-sm leading-relaxed text-forest-50/90">
                  {attempt.scorePct >= 80
                    ? 'Excellent work! You have mastered this topic. Try a harder quiz or help a classmate.'
                    : attempt.scorePct >= 60
                      ? 'Good job — you are meeting expectations. Review the explanations below to push even higher.'
                      : attempt.scorePct >= 40
                        ? 'You are getting there. Read the explanations and try the Revision Centre for extra practice.'
                        : 'Keep going — every attempt helps. Open the Revision Centre to revisit this learning area step by step.'}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                    <Sparkles className="h-3.5 w-3.5 text-golden-300" aria-hidden="true" /> +{xpEarned} XP earned
                  </span>
                  {previousBest > 0 ? (
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Previous best {previousBest}%</span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {newBadges.length > 0 ? (
            <div className="border-b border-line bg-golden-50 px-5 py-4 dark:bg-golden-700/15 sm:px-8">
              <p className="text-xs font-bold uppercase tracking-wider text-golden-700 dark:text-golden-200">New badges unlocked</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {newBadges.map((id) => {
                  const badge = BADGE_MAP[id]
                  return (
                    <span key={id} className="inline-flex items-center gap-2 rounded-full border border-golden-300 bg-surface px-3 py-1.5 text-xs font-bold text-fg">
                      <span aria-hidden="true">{badge?.emoji ?? '🏅'}</span>
                      {badge?.name ?? id}
                    </span>
                  )
                })}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={retake} leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}>
                Retake quiz
              </Button>
              <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
                Revision Centre
              </Link>
            </div>
            <Link href={backHref} className={buttonClass('ghost', 'md')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel}
            </Link>
          </div>
        </Card>

        <div>
          <h3 className="font-display text-lg font-semibold text-fg">Review every question</h3>
          <p className="mt-1 text-sm text-muted">Read the explanations carefully — they are where most learning happens.</p>
          <div className="mt-4 space-y-3">
            {quiz.questions.map((item, qIndex) => {
              const result = scored.results[qIndex]
              const correct = Boolean(result?.correct)
              return (
                <Card key={item.id} className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        correct ? 'bg-forest-100 text-forest-800 dark:bg-forest-900 dark:text-forest-100' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-100',
                      )}
                    >
                      {correct ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted">Question {qIndex + 1}</span>
                        <Badge tone={correct ? 'success' : 'danger'}>{correct ? 'Correct' : 'Needs practice'}</Badge>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-relaxed text-fg">{item.prompt}</p>
                      {!correct ? (
                        <div className="mt-3 grid gap-2 rounded-xl border border-line bg-surface-2/60 p-3 text-sm sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">Your answer</p>
                            <p className="mt-0.5 text-fg/85">{answerText(item, answers[item.id])}</p>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">Correct answer</p>
                            <p className="mt-0.5 text-fg/85">{correctAnswerText(item)}</p>
                          </div>
                        </div>
                      ) : null}
                      <div className="mt-3 rounded-xl bg-forest-50/70 px-3.5 py-3 text-sm leading-relaxed text-forest-900 dark:bg-forest-900/35 dark:text-forest-50">
                        <span className="font-bold">Why: </span>
                        {item.explanation}
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  /* ---------- Question view ---------- */
  if (!question) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-muted">This quiz has no questions yet.</p>
      </Card>
    )
  }

  const commonProps: ViewProps = { question, answer: currentAnswer, locked: isRevealed, onChange: setAnswer }

  return (
    <div className="space-y-4">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
              <SubjectIcon name={quiz.icon} className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-sm font-bold text-fg">{quiz.title}</p>
              <p className="text-xs text-muted">
                {questionTypeLabel(question)} • {isRevision ? 'Revision practice • ' : ''}Question {index + 1} of {total}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-bold text-muted">
            {total > 0 ? Math.round(((index + (isRevealed ? 1 : 0)) / total) * 100) : 0}% complete
          </span>
        </div>

        <ProgressBar value={index + (isRevealed ? 1 : 0)} max={total} tone={quiz.accent} className="mt-4" label="Quiz progress" />

        <div className="mt-6">
          <p className="font-display text-xl font-semibold leading-snug tracking-tight text-fg sm:text-2xl">{question.prompt}</p>
          <div className="mt-5">
            {question.type === 'mcq' ? <McqView {...commonProps} question={question} /> : null}
            {question.type === 'true_false' ? <TrueFalseView {...commonProps} question={question} /> : null}
            {question.type === 'fill_blank' ? <TextAnswerView {...commonProps} /> : null}
            {question.type === 'short_answer' ? <TextAnswerView {...commonProps} multiline /> : null}
            {question.type === 'matching' ? <MatchingView {...commonProps} question={question} /> : null}
            {question.type === 'drag_drop' ? <DragDropView {...commonProps} question={question} /> : null}
          </div>
        </div>

        {needsAnswer && !isRevealed ? (
          <p role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
            {question.type === 'matching'
              ? 'Choose a match for every item before checking your answer.'
              : question.type === 'drag_drop'
                ? 'Place every item into a group before checking your answer.'
                : 'Write or choose an answer before checking.'}
          </p>
        ) : null}

        {isRevealed ? (
          <div className="mt-5">
            <Alert
              tone={wasCorrect ? 'success' : 'warning'}
              title={wasCorrect ? 'Correct — well done!' : 'Not quite right'}
              icon={wasCorrect ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <XCircle className="h-5 w-5" aria-hidden="true" />}
            >
              <p>{question.explanation}</p>
              {!wasCorrect ? (
                <p className="mt-2 rounded-lg bg-surface/70 px-3 py-2 text-fg">
                  <span className="font-bold">Correct answer: </span>
                  {correctAnswerText(question)}
                </p>
              ) : null}
            </Alert>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <Link href={backHref} className={buttonClass('ghost', 'sm')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Leave quiz
          </Link>
          <div className="flex items-center gap-2">
            {!isRevealed ? (
              <Button
                size="lg"
                variant="primary"
                onClick={checkAnswer}
                disabled={question.type === 'short_answer' && (currentAnswer?.kind !== 'text' || normalizeText(currentAnswer.value).length === 0)}
              >
                Check answer
              </Button>
            ) : (
              <Button
                size="lg"
                variant={lastQuestion ? 'accent' : 'primary'}
                onClick={nextQuestion}
                rightIcon={lastQuestion ? <Trophy className="h-4 w-4" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {lastQuestion ? 'Finish and see results' : 'Next question'}
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Question status">
        {quiz.questions.map((item, qIndex) => {
          const status = revealed[item.id]
          const current = qIndex === index
          return (
            <span
              key={item.id}
              title={`Question ${qIndex + 1}${status === true ? ' — correct' : status === false ? ' — needs practice' : ''}`}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold',
                current ? 'ring-2 ring-forest-500 ring-offset-2 ring-offset-bg' : '',
                status === true
                  ? 'bg-forest-500 text-white'
                  : status === false
                    ? 'bg-rose-500 text-white'
                    : qIndex < index
                      ? 'bg-forest-200 text-forest-900 dark:bg-forest-800 dark:text-forest-100'
                      : 'bg-surface-2 text-muted',
              )}
            >
              {qIndex + 1}
            </span>
          )
        })}
      </div>
    </div>
  )
}
