import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  bestAttemptForQuiz,
  competencyBand,
  determineEarnedBadges,
  gradeQuestion,
  isAnswered,
  levelFromXp,
  normalizeText,
  scoreQuiz,
  toDateKey,
  touchStreak,
  xpForAttempt,
  getWeakAreas,
} from './engine'
import { BASE_AREAS, mergeAreas } from './curriculum'
import { GRADES, flattenArea, gradeBand } from './curriculum-kit'
import { QUIZZES, getQuizById } from './quizzes'
import type {
  AnswerValue,
  Attempt,
  DragDropQuestion,
  FillBlankQuestion,
  MatchingQuestion,
  McqQuestion,
  Question,
  Quiz,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  UserProgress,
} from './types'

function baseProgress(overrides: Partial<UserProgress> = {}): UserProgress {
  return {
    xp: 0,
    streakCount: 0,
    bestStreak: 0,
    lastActiveDate: null,
    completedLessons: [],
    bookmarkedLessons: [],
    recentLessons: [],
    attempts: [],
    badges: [],
    careerExplored: [],
    bookmarkedResources: [],
    resourceProgress: {},
    ...overrides,
  }
}

function attempt(partial: Partial<Attempt>): Attempt {
  return {
    id: 'attempt-1',
    quizId: 'quiz-1',
    areaId: 'g7-math',
    correct: 4,
    total: 5,
    scorePct: 80,
    xpEarned: 40,
    completedAt: '2026-01-01T10:00:00.000Z',
    ...partial,
  }
}

const mcq: McqQuestion = {
  id: 'q-mcq',
  type: 'mcq',
  prompt: 'How many apples?',
  imageUrl: '/images/questions/apples.svg',
  imageAlt: 'Three apples',
  options: ['2', '3', '4', '5'],
  correctIndex: 1,
  explanation: 'There are three apples.',
  areaId: 'g1-math',
}

const tf: TrueFalseQuestion = {
  id: 'q-tf',
  type: 'true_false',
  prompt: '8 is greater than 12.',
  answer: false,
  explanation: '8 is smaller than 12.',
  areaId: 'g1-math',
}

const fill: FillBlankQuestion = {
  id: 'q-fill',
  type: 'fill_blank',
  prompt: 'The capital city of Kenya is ____.',
  accepted: ['Nairobi'],
  explanation: 'Nairobi is the capital of Kenya.',
  areaId: 'g4-social',
}

const short: ShortAnswerQuestion = {
  id: 'q-short',
  type: 'short_answer',
  prompt: 'Why do plants need chlorophyll?',
  keywords: ['light', 'energy'],
  modelAnswer: 'Chlorophyll traps light energy for photosynthesis.',
  explanation: 'Chlorophyll traps light energy.',
  areaId: 'g7-intscience',
}

const matching: MatchingQuestion = {
  id: 'q-match',
  type: 'matching',
  prompt: 'Match the term to its meaning.',
  pairs: [
    { left: 'Cell wall', right: 'Gives the plant cell its shape' },
    { left: 'Nucleus', right: 'Controls cell activities' },
  ],
  explanation: 'Cell wall gives shape; nucleus controls activities.',
  areaId: 'g7-intscience',
}

const drag: DragDropQuestion = {
  id: 'q-drag',
  type: 'drag_drop',
  prompt: 'Sort the items into solids and liquids.',
  bins: [
    { id: 'solid', label: 'Solid' },
    { id: 'liquid', label: 'Liquid' },
  ],
  items: [
    { id: 'stone', label: 'Stone', binId: 'solid' },
    { id: 'milk', label: 'Milk', binId: 'liquid' },
    { id: 'ice', label: 'Ice', binId: 'solid' },
  ],
  explanation: 'Stone and ice are solids; milk is a liquid.',
  areaId: 'g4-science',
}

const allQuestions: Question[] = [mcq, tf, fill, short, matching, drag]

describe('gradeQuestion — every question type', () => {
  it('grades multiple choice including image questions', () => {
    expect(gradeQuestion(mcq, { kind: 'choice', index: 1 })).toBe(true)
    expect(gradeQuestion(mcq, { kind: 'choice', index: 0 })).toBe(false)
    expect(gradeQuestion(mcq, undefined)).toBe(false)
    expect(gradeQuestion(mcq, { kind: 'text', value: '3' })).toBe(false)
  })

  it('grades true/false', () => {
    expect(gradeQuestion(tf, { kind: 'choice', index: 0 })).toBe(true)
    expect(gradeQuestion(tf, { kind: 'choice', index: 1 })).toBe(false)
    expect(gradeQuestion({ ...tf, answer: true }, { kind: 'choice', index: 1 })).toBe(true)
  })

  it('grades fill-in-the-blank ignoring case, punctuation and spacing', () => {
    expect(gradeQuestion(fill, { kind: 'text', value: 'Nairobi' })).toBe(true)
    expect(gradeQuestion(fill, { kind: 'text', value: '  nairobi. ' })).toBe(true)
    expect(gradeQuestion(fill, { kind: 'text', value: 'Mombasa' })).toBe(false)
    expect(gradeQuestion(fill, { kind: 'text', value: '' })).toBe(false)
    expect(gradeQuestion(fill, { kind: 'choice', index: 0 })).toBe(false)
  })

  it('grades short answers by requiring all keywords', () => {
    expect(gradeQuestion(short, { kind: 'text', value: 'It traps light energy from the sun.' })).toBe(true)
    expect(gradeQuestion(short, { kind: 'text', value: 'It absorbs sunlight.' })).toBe(false)
    expect(gradeQuestion(short, { kind: 'text', value: 'light' })).toBe(false)
    // Very short answers (fewer than 2 meaningful characters) are never accepted.
    expect(gradeQuestion({ ...short, keywords: ['a'] }, { kind: 'text', value: 'a' })).toBe(false)
  })

  it('grades matching pairs exactly', () => {
    const right: AnswerValue = {
      kind: 'matching',
      map: { '0': 'Gives the plant cell its shape', '1': 'Controls cell activities' },
    }
    expect(gradeQuestion(matching, right)).toBe(true)
    expect(gradeQuestion(matching, { kind: 'matching', map: { '0': 'Controls cell activities', '1': 'Gives the plant cell its shape' } })).toBe(false)
    expect(gradeQuestion(matching, { kind: 'matching', map: { '0': 'Gives the plant cell its shape' } })).toBe(false)
  })

  it('grades drag-and-drop only when every item is in the right bin', () => {
    const right: AnswerValue = { kind: 'drag', map: { stone: 'solid', milk: 'liquid', ice: 'solid' } }
    expect(gradeQuestion(drag, right)).toBe(true)
    expect(gradeQuestion(drag, { kind: 'drag', map: { stone: 'solid', milk: 'liquid', ice: 'liquid' } })).toBe(false)
    expect(gradeQuestion(drag, { kind: 'drag', map: { stone: 'solid', milk: 'liquid' } })).toBe(false)
  })
})

describe('isAnswered', () => {
  it('requires complete answers', () => {
    expect(isAnswered(mcq, { kind: 'choice', index: 0 })).toBe(true)
    expect(isAnswered(mcq, undefined)).toBe(false)
    expect(isAnswered(fill, { kind: 'text', value: '   ' })).toBe(false)
    expect(isAnswered(fill, { kind: 'text', value: 'Nairobi' })).toBe(true)
    expect(isAnswered(matching, { kind: 'matching', map: { '0': 'a', '1': '' } })).toBe(false)
    expect(isAnswered(matching, { kind: 'matching', map: { '0': 'a', '1': 'b' } })).toBe(true)
    expect(isAnswered(drag, { kind: 'drag', map: { stone: 'solid', milk: 'liquid' } })).toBe(false)
    expect(isAnswered(drag, { kind: 'drag', map: { stone: 'solid', milk: 'liquid', ice: 'solid' } })).toBe(true)
  })
})

describe('normalizeText', () => {
  it('lowercases, trims and strips punctuation', () => {
    expect(normalizeText("  Hello,   WORLD! ")).toBe('hello world')
    expect(normalizeText('Kenya’s')).toBe("kenya's")
  })
})

function correctAnswer(question: Question): AnswerValue {
  switch (question.type) {
    case 'mcq':
      return { kind: 'choice', index: question.correctIndex }
    case 'true_false':
      return { kind: 'choice', index: question.answer ? 1 : 0 }
    case 'fill_blank':
      return { kind: 'text', value: question.accepted[0] }
    case 'short_answer':
      return { kind: 'text', value: question.modelAnswer }
    case 'matching':
      return { kind: 'matching', map: Object.fromEntries(question.pairs.map((pair, i) => [String(i), pair.right])) }
    case 'drag_drop':
      return { kind: 'drag', map: Object.fromEntries(question.items.map((item) => [item.id, item.binId])) }
  }
}

function wrongAnswer(question: Question): AnswerValue {
  switch (question.type) {
    case 'mcq':
      return { kind: 'choice', index: (question.correctIndex + 1) % question.options.length }
    case 'true_false':
      return { kind: 'choice', index: question.answer ? 0 : 1 }
    case 'fill_blank':
      return { kind: 'text', value: 'definitely wrong' }
    case 'short_answer':
      return { kind: 'text', value: 'definitely wrong' }
    case 'matching':
      return { kind: 'matching', map: Object.fromEntries(question.pairs.map((pair, i) => [String(i), pair.right + ' (wrong)'])) }
    case 'drag_drop':
      return {
        kind: 'drag',
        map: Object.fromEntries(
          question.items.map((item) => [item.id, question.bins.find((bin) => bin.id !== item.binId)?.id ?? item.binId]),
        ),
      }
  }
}

describe('scoreQuiz', () => {
  const quiz: Quiz = {
    id: 'unit-quiz',
    title: 'Unit quiz',
    description: 'All question types',
    areaId: 'g7-intscience',
    gradeId: 'g7',
    levelId: 'junior',
    accent: 'forest',
    icon: 'flask',
    difficulty: 'Starter',
    estimatedMin: 5,
    questions: allQuestions,
  }

  it('gives 100% when all answers are correct', () => {
    const answers = Object.fromEntries(allQuestions.map((question) => [question.id, correctAnswer(question)]))
    const scored = scoreQuiz(quiz, answers)
    expect(scored.total).toBe(6)
    expect(scored.correct).toBe(6)
    expect(scored.scorePct).toBe(100)
    expect(scored.results.every((result) => result.correct)).toBe(true)
  })

  it('gives 0% when all answers are wrong or missing', () => {
    const wrong = Object.fromEntries(allQuestions.map((question) => [question.id, wrongAnswer(question)]))
    expect(scoreQuiz(quiz, wrong).scorePct).toBe(0)
    expect(scoreQuiz(quiz, {}).scorePct).toBe(0)
  })

  it('rounds partial scores', () => {
    const answers: Record<string, AnswerValue | undefined> = {
      [mcq.id]: correctAnswer(mcq),
      [tf.id]: correctAnswer(tf),
      [fill.id]: correctAnswer(fill),
      [short.id]: wrongAnswer(short),
      [matching.id]: correctAnswer(matching),
      [drag.id]: wrongAnswer(drag),
    }
    const scored = scoreQuiz(quiz, answers)
    expect(scored.correct).toBe(4)
    expect(scored.scorePct).toBe(67)
  })

  it('returns 0% for a quiz with no questions', () => {
    expect(scoreQuiz({ ...quiz, questions: [] }, {}).scorePct).toBe(0)
  })
})

describe('seeded quiz integrity', () => {
  it('every quiz is solvable to 100% and has questions of valid types', () => {
    const validTypes = new Set(['mcq', 'true_false', 'fill_blank', 'short_answer', 'matching', 'drag_drop'])
    for (const quiz of QUIZZES) {
      expect(quiz.questions.length).toBeGreaterThan(0)
      for (const question of quiz.questions) {
        expect(validTypes.has(question.type)).toBe(true)
        expect(gradeQuestion(question, correctAnswer(question))).toBe(true)
        expect(gradeQuestion(question, wrongAnswer(question))).toBe(false)
        expect(getQuizById(quiz.id)?.id).toBe(quiz.id)
      }
      const answers = Object.fromEntries(quiz.questions.map((question) => [question.id, correctAnswer(question)]))
      expect(scoreQuiz(quiz, answers).scorePct).toBe(100)
    }
  })

  it('the bank covers all six question formats', () => {
    const types = new Set(QUIZZES.flatMap((quiz) => quiz.questions.map((question) => question.type)))
    expect([...types].sort()).toEqual(['drag_drop', 'fill_blank', 'matching', 'mcq', 'short_answer', 'true_false'])
  })

  it('question image assets referenced by quizzes exist in public/', () => {
    const urls = QUIZZES.flatMap((quiz) => quiz.questions)
      .filter((question): question is McqQuestion => question.type === 'mcq' && Boolean(question.imageUrl))
      .map((question) => question.imageUrl as string)
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(existsSync(resolve(process.cwd(), 'public', url.replace(/^\//, ''))), `${url} should exist`).toBe(true)
    }
  })

  it('every quiz area exists in the curriculum (including custom merges)', () => {
    const areas = mergeAreas([], [])
    for (const quiz of QUIZZES) {
      expect(areas.some((area) => area.id === quiz.areaId), `${quiz.id} -> ${quiz.areaId}`).toBe(true)
    }
  })
})

describe('xpForAttempt', () => {
  it('awards 10 XP per correct answer plus an 80%+ bonus', () => {
    expect(xpForAttempt(5, 5)).toBe(70)
    expect(xpForAttempt(4, 5)).toBe(60)
    expect(xpForAttempt(3, 5)).toBe(30)
    expect(xpForAttempt(0, 5)).toBe(0)
    expect(xpForAttempt(0, 0)).toBe(0)
  })
})

describe('levelFromXp', () => {
  it('computes level, progress and remaining XP', () => {
    expect(levelFromXp(0)).toMatchObject({ level: 1, intoLevel: 0, toNext: 200, pct: 0 })
    expect(levelFromXp(199)).toMatchObject({ level: 1, intoLevel: 199, toNext: 1, pct: 100 })
    expect(levelFromXp(200)).toMatchObject({ level: 2, intoLevel: 0, toNext: 200, pct: 0 })
    expect(levelFromXp(450)).toMatchObject({ level: 3, intoLevel: 50, toNext: 150, pct: 25 })
    expect(levelFromXp(-50)).toMatchObject({ level: 1, intoLevel: 0 })
  })
})

describe('competencyBand', () => {
  it('maps scores to CBC-style expectation bands', () => {
    expect(competencyBand(100)).toBe('Exceeding expectations')
    expect(competencyBand(80)).toBe('Exceeding expectations')
    expect(competencyBand(79)).toBe('Meeting expectations')
    expect(competencyBand(60)).toBe('Meeting expectations')
    expect(competencyBand(59)).toBe('Approaching expectations')
    expect(competencyBand(40)).toBe('Approaching expectations')
    expect(competencyBand(39)).toBe('Below expectations')
    expect(competencyBand(0)).toBe('Below expectations')
  })
})

describe('touchStreak', () => {
  it('starts at 1 on the first activity and is idempotent within a day', () => {
    const day1 = new Date(2026, 2, 10, 9, 0)
    const first = touchStreak(baseProgress(), day1)
    expect(first.streakCount).toBe(1)
    expect(first.bestStreak).toBe(1)
    expect(first.lastActiveDate).toBe(toDateKey(day1))
    expect(touchStreak(first, new Date(2026, 2, 10, 20, 0))).toBe(first)
  })

  it('increments on consecutive days and tracks best streak', () => {
    let progress = baseProgress({ streakCount: 2, bestStreak: 4, lastActiveDate: '2026-03-09' })
    progress = touchStreak(progress, new Date(2026, 2, 10))
    expect(progress.streakCount).toBe(3)
    expect(progress.bestStreak).toBe(4)
    progress = touchStreak(progress, new Date(2026, 2, 11))
    expect(progress.streakCount).toBe(4)
    expect(progress.bestStreak).toBe(4)
    progress = touchStreak(progress, new Date(2026, 2, 12))
    expect(progress.streakCount).toBe(5)
    expect(progress.bestStreak).toBe(5)
  })

  it('resets to 1 after a missed day', () => {
    const progress = baseProgress({ streakCount: 6, bestStreak: 6, lastActiveDate: '2026-03-09' })
    const result = touchStreak(progress, new Date(2026, 2, 11))
    expect(result.streakCount).toBe(1)
    expect(result.bestStreak).toBe(6)
  })
})

describe('getWeakAreas and bestAttemptForQuiz', () => {
  const attempts: Attempt[] = [
    attempt({ id: 'a1', areaId: 'g7-math', correct: 2, total: 5 }), // 40%
    attempt({ id: 'a2', areaId: 'g7-math', correct: 3, total: 5 }), // cumulative 50%
    attempt({ id: 'a3', areaId: 'g7-english', correct: 9, total: 10 }), // 90%
    attempt({ id: 'a4', areaId: 'g7-intscience', correct: 6, total: 10 }), // 60%
  ]

  it('groups by area and lists weakest first', () => {
    const weak = getWeakAreas(attempts)
    expect(weak.map((stat) => stat.areaId)).toEqual(['g7-math', 'g7-intscience'])
    expect(weak[0]).toMatchObject({ correct: 5, total: 10, attempts: 2, accuracy: 0.5 })
  })

  it('respects a custom threshold', () => {
    expect(getWeakAreas(attempts, 0.95).map((stat) => stat.areaId)).toEqual(['g7-math', 'g7-intscience', 'g7-english'])
    expect(getWeakAreas([], 0.7)).toEqual([])
  })

  it('finds the best attempt for a quiz', () => {
    const list = [
      attempt({ id: 'x', quizId: 'q1', scorePct: 40 }),
      attempt({ id: 'y', quizId: 'q1', scorePct: 80 }),
      attempt({ id: 'z', quizId: 'q2', scorePct: 100 }),
    ]
    expect(bestAttemptForQuiz(list, 'q1')?.id).toBe('y')
    expect(bestAttemptForQuiz(list, 'missing')).toBeUndefined()
  })
})

describe('determineEarnedBadges', () => {
  it('awards first steps and quiz explorer', () => {
    const progress = baseProgress({ completedLessons: ['g7-math-s1-ss0-t0'], attempts: [attempt({})] })
    expect(determineEarnedBadges(progress, { kind: 'lesson' })).toEqual(['first-steps', 'quiz-explorer'])
  })

  it('does not repeat badges the learner already has', () => {
    const progress = baseProgress({
      completedLessons: ['g7-math-s1-ss0-t0'],
      attempts: [attempt({})],
      badges: ['first-steps'],
    })
    expect(determineEarnedBadges(progress, { kind: 'lesson' })).toEqual(['quiz-explorer'])
  })

  it('awards score badges only on quiz completion', () => {
    const progress = baseProgress({ attempts: [attempt({ scorePct: 100 })], badges: ['quiz-explorer'] })
    expect(determineEarnedBadges(progress, { kind: 'lesson' })).toEqual([])
    expect(determineEarnedBadges(progress, { kind: 'quiz', quizScorePct: 100 })).toEqual(['sharp-mind', 'perfect-score'])
    expect(determineEarnedBadges(progress, { kind: 'quiz', quizScorePct: 80 })).toEqual(['sharp-mind'])
    expect(determineEarnedBadges(progress, { kind: 'quiz', quizScorePct: 79 })).toEqual([])
  })

  it('awards streak, career and subject badges at their thresholds', () => {
    const progress = baseProgress({
      streakCount: 7,
      careerExplored: ['a', 'b', 'c'],
      completedLessons: ['g7-math-s1-ss0-t0', 'g7-math-s1-ss0-t1', 'g7-math-s1-ss0-t2', 'g7-math-s1-ss0-t3', 'g7-math-s1-ss0-t4'],
    })
    const earned = determineEarnedBadges(progress, { kind: 'lesson', newlyCompletedLessonArea: 'g7-math' })
    expect(earned).toEqual(expect.arrayContaining(['first-steps', 'on-a-roll', 'week-warrior', 'path-finder', 'subject-star']))
    // Lessons in another area do not count towards this area's subject badge.
    const other = determineEarnedBadges(baseProgress({ completedLessons: progress.completedLessons }), {
      kind: 'lesson',
      newlyCompletedLessonArea: 'g7-english',
    })
    expect(other).not.toContain('subject-star')
  })
})

describe('curriculum integrity', () => {
  it('covers every grade from PP1 to Grade 12 and all lesson ids are unique', () => {
    expect(GRADES.map((grade) => grade.id)).toEqual([
      'pp1', 'pp2',
      'g1', 'g2', 'g3', 'g4', 'g5', 'g6',
      'g7', 'g8', 'g9',
      'g10', 'g11', 'g12',
    ])
    const areas = mergeAreas([], [])
    expect(areas.length).toBeGreaterThanOrEqual(GRADES.length)
    const ids = areas.flatMap((area) => flattenArea(area).map((entry) => entry.lesson.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const grade of GRADES) {
      const gradeAreas = areas.filter((area) => area.gradeId === grade.id)
      expect(gradeAreas.length, `${grade.name} should have at least one learning area`).toBeGreaterThan(0)
      for (const area of gradeAreas) {
        expect(flattenArea(area).length, `${area.id} should contain lessons`).toBeGreaterThan(0)
      }
    }
    expect(BASE_AREAS.length).toBeGreaterThan(0)
  })

  it('merges custom areas and strands without mutating the defaults', () => {
    const custom = mergeAreas(
      [
        {
          id: 'g7-custom-clubs',
          gradeId: 'g7',
          levelId: 'junior',
          name: 'Environmental Clubs',
          description: 'Custom area',
          icon: 'leaf',
          accent: 'forest',
          isCustom: true,
          strands: [],
        },
      ],
      [
        {
          id: 'g7-english-custom-s9',
          areaId: 'g7-english',
          title: 'Custom strand',
          isCustom: true,
          subStrands: [],
        },
      ],
    )
    expect(custom.some((area) => area.id === 'g7-custom-clubs')).toBe(true)
    const english = custom.find((area) => area.id === 'g7-english')
    expect(english?.strands.some((strand) => strand.id === 'g7-english-custom-s9')).toBe(true)
    expect(mergeAreas([], [])).toEqual(BASE_AREAS)
  })

  it('classifies all 14 grades into the right CBC grade band including PP2', () => {
    expect(gradeBand('pp1')).toBe('pre-primary')
    expect(gradeBand('pp2')).toBe('pre-primary')
    expect(gradeBand('g1')).toBe('lower-primary')
    expect(gradeBand('g3')).toBe('lower-primary')
    expect(gradeBand('g4')).toBe('upper-primary')
    expect(gradeBand('g6')).toBe('upper-primary')
    expect(gradeBand('g7')).toBe('junior')
    expect(gradeBand('g9')).toBe('junior')
    expect(gradeBand('g10')).toBe('senior')
    expect(gradeBand('g12')).toBe('senior')
  })

  it('provides seeded quizzes covering every grade from PP1 to Grade 12', () => {
    for (const grade of GRADES) {
      const gradeQuizzes = QUIZZES.filter((quiz) => quiz.gradeId === grade.id)
      expect(gradeQuizzes.length, `${grade.name} should have at least one quiz`).toBeGreaterThan(0)
    }
  })

  it('populates CBC specific learning outcomes, experiences and assessment criteria on lessons', () => {
    const sampleLessons = BASE_AREAS.slice(0, 10).flatMap((area) => flattenArea(area))
    expect(sampleLessons.length).toBeGreaterThan(0)
    for (const { lesson } of sampleLessons) {
      expect(lesson.specificLearningOutcomes?.length ?? 0).toBeGreaterThan(0)
      expect(lesson.learningExperiences?.length ?? 0).toBeGreaterThan(0)
      expect(lesson.assessmentCriteria?.length ?? 0).toBeGreaterThan(0)
    }
  })
})
