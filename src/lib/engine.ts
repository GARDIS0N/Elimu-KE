/* Pure learning logic: scoring, streaks, XP, competency bands, weak-area analysis. */

import type {
  AnswerValue,
  Attempt,
  CompetencyBand,
  Question,
  Quiz,
  UserProgress,
} from './types'

export interface AreaStatLike {
  areaId: string
  correct: number
  total: number
  attempts: number
  accuracy: number
}

export const LEVEL_XP = 200

export function generateId(prefix = ''): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}${random}`
}

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysBetweenKeys(earlier: string, later: string): number {
  const [ey, em, ed] = earlier.split('-').map(Number)
  const [ly, lm, ld] = later.split('-').map(Number)
  if (!ey || !em || !ed || !ly || !lm || !ld) return Number.NaN
  const a = Date.UTC(ey, em - 1, ed)
  const b = Date.UTC(ly, lm - 1, ld)
  return Math.round((b - a) / 86_400_000)
}

/** Updates streak counters when a learner does a learning activity. */
export function touchStreak(progress: UserProgress, now: Date = new Date()): UserProgress {
  const today = toDateKey(now)
  if (progress.lastActiveDate === today) return progress
  let nextCount = 1
  if (progress.lastActiveDate) {
    const gap = daysBetweenKeys(progress.lastActiveDate, today)
    if (gap === 1) nextCount = progress.streakCount + 1
  }
  return {
    ...progress,
    lastActiveDate: today,
    streakCount: nextCount,
    bestStreak: Math.max(progress.bestStreak, nextCount),
  }
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function isAnswered(question: Question, answer: AnswerValue | undefined): boolean {
  if (!answer) return false
  switch (question.type) {
    case 'mcq':
    case 'true_false':
      return answer.kind === 'choice' && typeof answer.index === 'number'
    case 'fill_blank':
    case 'short_answer':
      return answer.kind === 'text' && normalizeText(answer.value).length > 0
    case 'matching':
      return (
        answer.kind === 'matching' &&
        question.pairs.every((_, i) => normalizeText(answer.map[String(i)] ?? '').length > 0)
      )
    case 'drag_drop':
      return answer.kind === 'drag' && question.items.every((item) => Boolean(answer.map[item.id]))
  }
}

/** Grade one question. Returns whether the response is fully correct. */
export function gradeQuestion(question: Question, answer: AnswerValue | undefined): boolean {
  if (!answer) return false

  switch (question.type) {
    case 'mcq': {
      if (answer.kind !== 'choice') return false
      return answer.index === question.correctIndex
    }
    case 'true_false': {
      if (answer.kind !== 'choice') return false
      const expected = question.answer ? 1 : 0
      return answer.index === expected
    }
    case 'fill_blank': {
      if (answer.kind !== 'text') return false
      const given = normalizeText(answer.value)
      return question.accepted.some((accepted) => normalizeText(accepted) === given)
    }
    case 'short_answer': {
      if (answer.kind !== 'text') return false
      const given = normalizeText(answer.value)
      if (given.length < 2) return false
      return question.keywords.every((keyword) => given.includes(normalizeText(keyword)))
    }
    case 'matching': {
      if (answer.kind !== 'matching') return false
      return question.pairs.every((pair, i) => answer.map[String(i)] === pair.right)
    }
    case 'drag_drop': {
      if (answer.kind !== 'drag') return false
      return question.items.every((item) => answer.map[item.id] === item.binId)
    }
  }
}

export interface ScoredQuiz {
  results: { questionId: string; type: Question['type']; correct: boolean }[]
  correct: number
  total: number
  scorePct: number
}

export function scoreQuiz(quiz: Quiz, answers: Record<string, AnswerValue | undefined>): ScoredQuiz {
  const results = quiz.questions.map((question) => ({
    questionId: question.id,
    type: question.type,
    correct: gradeQuestion(question, answers[question.id]),
  }))
  const total = quiz.questions.length
  const correct = results.filter((result) => result.correct).length
  const scorePct = total === 0 ? 0 : Math.round((correct / total) * 100)
  return { results, correct, total, scorePct }
}

export function xpForAttempt(correct: number, total: number): number {
  const base = correct * 10
  const bonus = total > 0 && correct / total >= 0.8 ? 20 : 0
  return base + bonus
}

export function competencyBand(scorePct: number): CompetencyBand {
  if (scorePct >= 80) return 'Exceeding expectations'
  if (scorePct >= 60) return 'Meeting expectations'
  if (scorePct >= 40) return 'Approaching expectations'
  return 'Below expectations'
}

export function bandTone(band: CompetencyBand): 'success' | 'info' | 'warning' | 'danger' {
  switch (band) {
    case 'Exceeding expectations':
      return 'success'
    case 'Meeting expectations':
      return 'info'
    case 'Approaching expectations':
      return 'warning'
    case 'Below expectations':
      return 'danger'
  }
}

export interface LevelInfo {
  level: number
  intoLevel: number
  span: number
  pct: number
  toNext: number
}

export function levelFromXp(xp: number): LevelInfo {
  const safeXp = Math.max(0, xp)
  const level = Math.floor(safeXp / LEVEL_XP) + 1
  const intoLevel = safeXp % LEVEL_XP
  return {
    level,
    intoLevel,
    span: LEVEL_XP,
    pct: Math.round((intoLevel / LEVEL_XP) * 100),
    toNext: LEVEL_XP - intoLevel,
  }
}

/** Groups attempts by learning area and computes accuracy. Weakest first. */
export function computeAreaStats(attempts: Attempt[]): AreaStatLike[] {
  const map = new Map<string, { correct: number; total: number; attempts: number }>()
  for (const attempt of attempts) {
    const entry = map.get(attempt.areaId) ?? { correct: 0, total: 0, attempts: 0 }
    entry.correct += attempt.correct
    entry.total += attempt.total
    entry.attempts += 1
    map.set(attempt.areaId, entry)
  }
  return Array.from(map.entries())
    .map(([areaId, value]) => ({
      areaId,
      correct: value.correct,
      total: value.total,
      attempts: value.attempts,
      accuracy: value.total === 0 ? 0 : value.correct / value.total,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

/** Areas where accuracy is below the threshold (0.7 by default). */
export function getWeakAreas(attempts: Attempt[], threshold = 0.7): AreaStatLike[] {
  return computeAreaStats(attempts).filter((stat) => stat.total > 0 && stat.accuracy < threshold)
}

export function bestAttemptForQuiz(attempts: Attempt[], quizId: string): Attempt | undefined {
  return attempts
    .filter((attempt) => attempt.quizId === quizId)
    .reduce<Attempt | undefined>((best, attempt) => (!best || attempt.scorePct > best.scorePct ? attempt : best), undefined)
}

export function bestScoreForArea(attempts: Attempt[], areaId: string): number | null {
  const relevant = attempts.filter((attempt) => attempt.areaId === areaId)
  if (relevant.length === 0) return null
  return Math.max(...relevant.map((attempt) => attempt.scorePct))
}

export interface BadgeCheckContext {
  kind: 'lesson' | 'quiz' | 'career'
  quizScorePct?: number
  newlyCompletedLessonArea?: string
}

/** Returns badge ids newly earned given updated progress. Order = definition order in caller. */
export function determineEarnedBadges(progress: UserProgress, context: BadgeCheckContext): string[] {
  const earned: string[] = []
  const add = (id: string) => {
    if (!progress.badges.includes(id) && !earned.includes(id)) earned.push(id)
  }

  if (progress.completedLessons.length >= 1) add('first-steps')
  if (progress.completedLessons.length >= 10) add('bookworm')
  if (progress.attempts.length >= 1) add('quiz-explorer')
  if (context.kind === 'quiz' && (context.quizScorePct ?? 0) >= 80) add('sharp-mind')
  if (context.kind === 'quiz' && context.quizScorePct === 100) add('perfect-score')
  if (progress.streakCount >= 3) add('on-a-roll')
  if (progress.streakCount >= 7) add('week-warrior')
  if (progress.careerExplored.length >= 3) add('path-finder')

  if (context.newlyCompletedLessonArea) {
    const area = context.newlyCompletedLessonArea
    if (progress.completedLessons.filter((id) => id.startsWith(`${area}-`)).length >= 5) add('subject-star')
  }
  return earned
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function formatDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return key
  return new Date(y, m - 1, d).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  const diff = Date.now() - then
  if (Number.isNaN(then)) return ''
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.round(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })
}
