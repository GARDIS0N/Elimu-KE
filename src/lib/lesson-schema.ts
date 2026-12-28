/*
 * Schema for AI-generated lesson drafts. Shared by the server route (input and
 * model output validation) and the client generator (turning a validated draft
 * into LessonContent). The schema is deliberately strict: malformed model output
 * is rejected instead of being shown to learners.
 */

import { z } from 'zod'
import { generateId } from './engine'
import type { LessonContent } from './types'

const shortText = (min: number, max: number) => z.string().trim().min(min).max(max)

export const generatedLessonSchema = z.object({
  title: shortText(5, 140),
  description: shortText(10, 500),
  introduction: shortText(15, 2000),
  objectives: z.array(shortText(5, 400)).min(1).max(8),
  explanations: z
    .array(
      z.object({
        heading: shortText(2, 140),
        paragraphs: z.array(shortText(1, 2500)).min(1).max(8),
        bullets: z.array(shortText(1, 400)).max(12).optional(),
      }),
    )
    .min(1)
    .max(10),
  examples: z
    .array(
      z.object({
        prompt: shortText(5, 800),
        steps: z.array(shortText(1, 500)).min(1).max(10),
        answer: z.string().trim().max(400).optional(),
      }),
    )
    .max(8),
  realLifeApplications: z.array(shortText(5, 500)).min(1).max(8),
  activities: z.array(shortText(5, 500)).min(1).max(8),
  practiceQuestions: z
    .array(
      z.object({
        prompt: shortText(5, 600),
        answer: shortText(1, 800),
        explanation: z.string().trim().max(800).optional(),
      }),
    )
    .min(1)
    .max(10),
  quizQuestions: z
    .array(
      z.object({
        prompt: shortText(5, 500),
        options: z.array(shortText(1, 240)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: shortText(3, 600),
      }),
    )
    .min(2)
    .max(10),
  summary: shortText(15, 1500),
  keyPoints: z.array(shortText(3, 300)).min(2).max(10),
  tags: z.array(shortText(1, 40)).max(10).optional(),
})

export type GeneratedLesson = z.infer<typeof generatedLessonSchema>

/** Converts a validated AI draft into the structured LessonContent stored on resources. */
export function lessonContentFromGenerated(generated: GeneratedLesson): LessonContent {
  return {
    introduction: generated.introduction,
    objectives: generated.objectives,
    sections: generated.explanations.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs,
      ...(section.bullets && section.bullets.length > 0 ? { bullets: section.bullets } : {}),
    })),
    examples: generated.examples.map((example) => ({
      id: generateId('ex-'),
      prompt: example.prompt,
      steps: example.steps,
      ...(example.answer ? { answer: example.answer } : {}),
    })),
    realLifeApplications: generated.realLifeApplications,
    activities: generated.activities,
    practiceQuestions: generated.practiceQuestions.map((question) => ({
      id: generateId('pq-'),
      prompt: question.prompt,
      answer: question.answer,
      ...(question.explanation ? { explanation: question.explanation } : {}),
    })),
    quizQuestions: generated.quizQuestions.map((question) => ({
      id: generateId('qz-'),
      prompt: question.prompt,
      options: question.options,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
    })),
    summary: generated.summary,
    keyPoints: generated.keyPoints,
  }
}

export const generateLessonRequestSchema = z.object({
  gradeId: shortText(2, 10),
  areaId: shortText(1, 80).optional(),
  areaName: shortText(2, 100),
  strandTitle: shortText(2, 140).optional(),
  subStrandTitle: shortText(2, 140).optional(),
  topic: shortText(3, 180),
  objectivesHint: z.string().trim().max(600).optional(),
  curriculumNote: z.string().trim().max(600).optional(),
  durationMin: z.number().int().min(5).max(120).optional(),
  lessonType: z.enum(['Lesson', 'Revision notes', 'Study guide']).optional(),
  includeQuiz: z.boolean().optional(),
})

export type GenerateLessonRequest = z.infer<typeof generateLessonRequestSchema>
