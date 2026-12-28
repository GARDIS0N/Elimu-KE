/*
 * Form-friendly representation of a structured lesson. Textareas edit
 * multi-line lists; these pure helpers convert to/from the stored LessonContent.
 */

import { generateId } from '@/lib/engine'
import { parseLines, parseSectionText, sectionToEditorText } from '@/lib/content'
import type { LessonContent, LessonQuizQuestion } from '@/lib/types'

export interface LessonSectionDraft {
  key: string
  heading: string
  text: string
}

export interface LessonExampleDraft {
  key: string
  prompt: string
  steps: string
  answer: string
}

export interface LessonPracticeDraft {
  key: string
  prompt: string
  answer: string
  explanation: string
}

export interface LessonQuizDraft {
  key: string
  prompt: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

export interface LessonDraft {
  introduction: string
  objectives: string
  sections: LessonSectionDraft[]
  examples: LessonExampleDraft[]
  realLifeApplications: string
  activities: string
  practiceQuestions: LessonPracticeDraft[]
  quizQuestions: LessonQuizDraft[]
  summary: string
  keyPoints: string
}

function draftKey(prefix: string): string {
  return generateId(`${prefix}-`)
}

export function emptyLessonDraft(): LessonDraft {
  return {
    introduction: '',
    objectives: '',
    sections: [{ key: draftKey('sec'), heading: 'Explanation', text: '' }],
    examples: [],
    realLifeApplications: '',
    activities: '',
    practiceQuestions: [],
    quizQuestions: [],
    summary: '',
    keyPoints: '',
  }
}

export function lessonDraftFromContent(lesson: LessonContent): LessonDraft {
  return {
    introduction: lesson.introduction,
    objectives: lesson.objectives.join('\n'),
    sections:
      lesson.sections.length > 0
        ? lesson.sections.map((section) => ({ key: draftKey('sec'), heading: section.heading, text: sectionToEditorText(section) }))
        : [{ key: draftKey('sec'), heading: 'Explanation', text: '' }],
    examples: lesson.examples.map((example) => ({
      key: draftKey('ex'),
      prompt: example.prompt,
      steps: example.steps.join('\n'),
      answer: example.answer ?? '',
    })),
    realLifeApplications: lesson.realLifeApplications.join('\n'),
    activities: lesson.activities.join('\n'),
    practiceQuestions: lesson.practiceQuestions.map((question) => ({
      key: draftKey('pq'),
      prompt: question.prompt,
      answer: question.answer,
      explanation: question.explanation ?? '',
    })),
    quizQuestions: lesson.quizQuestions.map((question) => ({
      key: draftKey('qz'),
      prompt: question.prompt,
      options: [question.options[0] ?? '', question.options[1] ?? '', question.options[2] ?? '', question.options[3] ?? ''],
      correctIndex: Math.max(0, Math.min(3, question.correctIndex)),
      explanation: question.explanation,
    })),
    summary: lesson.summary,
    keyPoints: lesson.keyPoints.join('\n'),
  }
}

export function lessonContentFromDraft(draft: LessonDraft): LessonContent {
  const sections = draft.sections
    .map((section) => ({ heading: section.heading.trim(), ...parseSectionText(section.text) }))
    .filter((section) => section.heading.length > 0 || section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0)
    .map((section) => ({
      heading: section.heading || 'Explanation',
      paragraphs: section.paragraphs,
      ...(section.bullets && section.bullets.length > 0 ? { bullets: section.bullets } : {}),
    }))

  const examples = draft.examples
    .map((example) => ({
      id: generateId('ex-'),
      prompt: example.prompt.trim(),
      steps: parseLines(example.steps),
      ...(example.answer.trim() ? { answer: example.answer.trim() } : {}),
    }))
    .filter((example) => example.prompt.length > 0 && example.steps.length > 0)

  const practiceQuestions = draft.practiceQuestions
    .map((question) => ({
      id: generateId('pq-'),
      prompt: question.prompt.trim(),
      answer: question.answer.trim(),
      ...(question.explanation.trim() ? { explanation: question.explanation.trim() } : {}),
    }))
    .filter((question) => question.prompt.length > 0 && question.answer.length > 0)

  const quizQuestions: LessonQuizQuestion[] = draft.quizQuestions
    .map((question) => {
      const options = question.options.map((option) => option.trim()).filter(Boolean)
      return {
        id: generateId('qz-'),
        prompt: question.prompt.trim(),
        options,
        correctIndex: Math.max(0, Math.min(Math.max(0, options.length - 1), question.correctIndex)),
        explanation: question.explanation.trim(),
      }
    })
    .filter((question) => question.prompt.length > 0 && question.options.length >= 2)

  return {
    introduction: draft.introduction.trim(),
    objectives: parseLines(draft.objectives),
    sections,
    examples,
    realLifeApplications: parseLines(draft.realLifeApplications),
    activities: parseLines(draft.activities),
    practiceQuestions,
    quizQuestions,
    summary: draft.summary.trim(),
    keyPoints: parseLines(draft.keyPoints),
  }
}

export function newQuizQuestionDraft(): LessonQuizDraft {
  return { key: draftKey('qz'), prompt: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' }
}

export function newPracticeDraft(): LessonPracticeDraft {
  return { key: draftKey('pq'), prompt: '', answer: '', explanation: '' }
}

export function newExampleDraft(): LessonExampleDraft {
  return { key: draftKey('ex'), prompt: '', steps: '', answer: '' }
}

export function newSectionDraft(): LessonSectionDraft {
  return { key: draftKey('sec'), heading: '', text: '' }
}

/** Characters A–D for quiz options. */
export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const
