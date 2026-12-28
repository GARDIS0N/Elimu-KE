/* Core curriculum types, helpers and builders (no content). */

import type { Accent, EducationLevel, Grade, LearningArea, Lesson, LevelId, Strand, SubStrand, Topic } from './types'

export const LEVELS: EducationLevel[] = [
  {
    id: 'pre-primary',
    name: 'Pre-Primary',
    shortName: 'Pre-Primary',
    grades: ['pp1', 'pp2'],
    ages: 'Ages 4–5',
    description: 'Play-based early learning that builds language, number sense, motor skills and social values.',
    accent: 'golden',
  },
  {
    id: 'primary',
    name: 'Primary School',
    shortName: 'Primary',
    grades: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'],
    ages: 'Ages 6–11',
    description: 'Foundational literacy, numeracy and life skills through integrated learning areas.',
    accent: 'forest',
  },
  {
    id: 'junior',
    name: 'Junior School',
    shortName: 'Junior',
    grades: ['g7', 'g8', 'g9'],
    ages: 'Ages 12–14',
    description: 'Broad-based learning with integrated science, pre-technical studies, social studies and creative arts.',
    accent: 'teal',
  },
  {
    id: 'senior',
    name: 'Senior School',
    shortName: 'Senior',
    grades: ['g10', 'g11', 'g12'],
    ages: 'Ages 15–17',
    description: 'Pathway-based learning: STEM, Social Sciences, Arts & Sports Science, and TVET.',
    accent: 'violet',
  },
]

const primaryGrades: Grade[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `g${n}`,
  name: `Grade ${n}`,
  longName: `Primary Grade ${n}`,
  levelId: 'primary' as const,
  ages: `${5 + n}–${6 + n} years`,
}))

const juniorGrades: Grade[] = [7, 8, 9].map((n) => ({
  id: `g${n}`,
  name: `Grade ${n}`,
  longName: `Junior Grade ${n}`,
  levelId: 'junior' as const,
  ages: `${n + 5}–${n + 6} years`,
}))

const seniorGrades: Grade[] = [10, 11, 12].map((n) => ({
  id: `g${n}`,
  name: `Grade ${n}`,
  longName: `Senior Grade ${n}`,
  levelId: 'senior' as const,
  ages: `${n + 5}–${n + 6} years`,
}))

export const GRADES: Grade[] = [
  { id: 'pp1', name: 'PP1', longName: 'Pre-Primary 1', levelId: 'pre-primary', ages: '4–5 years' },
  { id: 'pp2', name: 'PP2', longName: 'Pre-Primary 2', levelId: 'pre-primary', ages: '5–6 years' },
  ...primaryGrades,
  ...juniorGrades,
  ...seniorGrades,
]

export const GRADE_MAP: Record<string, Grade> = Object.fromEntries(GRADES.map((g) => [g.id, g]))
export const LEVEL_MAP: Record<LevelId, EducationLevel> = Object.fromEntries(LEVELS.map((l) => [l.id, l])) as Record<LevelId, EducationLevel>

export function getGrade(gradeId: string | undefined): Grade | undefined {
  return gradeId ? GRADE_MAP[gradeId] : undefined
}

export function gradeName(gradeId: string | undefined): string {
  return getGrade(gradeId)?.name ?? 'Unassigned grade'
}

export function levelOfGrade(gradeId: string): LevelId {
  return GRADE_MAP[gradeId]?.levelId ?? 'primary'
}

export function gradeNumber(gradeId: string | undefined): number {
  if (!gradeId) return 0
  if (gradeId === 'pp1') return -1
  if (gradeId === 'pp2') return 0
  const n = Number(gradeId.replace('g', ''))
  return Number.isFinite(n) ? n : 0
}

export function gradeBand(gradeId: string): 'pre-primary' | 'lower-primary' | 'upper-primary' | 'junior' | 'senior' {
  const n = gradeNumber(gradeId)
  if (n <= 0) return 'pre-primary'
  if (n <= 3) return 'lower-primary'
  if (n <= 6) return 'upper-primary'
  if (n <= 9) return 'junior'
  return 'senior'
}

/* ------------------------------ Builder specs ------------------------------ */

export interface LessonSpec {
  title: string
  objective: string
  summary: string
  keyPoints: string[]
  durationMin?: number
  specificLearningOutcomes?: string[]
  learningExperiences?: string[]
  assessmentCriteria?: string[]
  keyInquiryQuestion?: string
  kicdReference?: string
  example?: { prompt: string; steps: string[] }
  tryIt?: { question: string; answer: string }
}

export interface SubStrandSpec {
  title: string
  description?: string
  topics: LessonSpec[]
}

export interface StrandSpec {
  title: string
  description: string
  subStrands: SubStrandSpec[]
}

export interface SubjectSpec {
  key: string
  name: string
  description: string
  icon: string
  accent: Accent
  strands: StrandSpec[]
}

export function ls(
  title: string,
  objective: string,
  summary: string,
  keyPoints: string[],
  extra: Pick<
    LessonSpec,
    | 'durationMin'
    | 'example'
    | 'tryIt'
    | 'specificLearningOutcomes'
    | 'learningExperiences'
    | 'assessmentCriteria'
    | 'keyInquiryQuestion'
    | 'kicdReference'
  > = {},
): LessonSpec {
  return { title, objective, summary, keyPoints, ...extra }
}

export function ss(title: string, topics: LessonSpec[], description?: string): SubStrandSpec {
  return description ? { title, description, topics } : { title, topics }
}

export function st(title: string, description: string, subStrands: SubStrandSpec[]): StrandSpec {
  return { title, description, subStrands }
}

export function buildArea(gradeId: string, spec: SubjectSpec): LearningArea {
  const areaId = `${gradeId}-${spec.key}`
  const levelId = levelOfGrade(gradeId)
  const strands: Strand[] = spec.strands.map((strand, si) => {
    const strandId = `${areaId}-s${si}`
    const subStrands: SubStrand[] = strand.subStrands.map((sub, ssi) => {
      const subId = `${strandId}-ss${ssi}`
      const topics: Topic[] = sub.topics.map((tp, ti) => {
        const id = `${subId}-t${ti}`
        const lesson: Lesson = {
          id,
          title: tp.title,
          objective: tp.objective,
          summary: tp.summary,
          keyPoints: tp.keyPoints,
          durationMin: tp.durationMin ?? 15,
          specificLearningOutcomes:
            tp.specificLearningOutcomes && tp.specificLearningOutcomes.length > 0
              ? tp.specificLearningOutcomes
              : [
                  `By the end of the lesson, the learner should be able to ${tp.objective.charAt(0).toLowerCase()}${tp.objective.slice(1)}`,
                  ...tp.keyPoints.slice(0, 2).map((point) => `Demonstrate understanding of: ${point.charAt(0).toLowerCase()}${point.slice(1)}.`),
                ],
          learningExperiences:
            tp.learningExperiences && tp.learningExperiences.length > 0
              ? tp.learningExperiences
              : [
                  `Discuss everyday Kenyan examples related to "${tp.title}" in pairs or small groups.`,
                  ...(tp.example ? ['Walk through the worked example step by step and explain each step to a classmate.'] : []),
                  ...(tp.tryIt ? ['Attempt the "Try it yourself" task independently before checking the model answer.'] : []),
                  'Summarise the key points in an exercise book or share one takeaway aloud.',
                ],
          assessmentCriteria:
            tp.assessmentCriteria && tp.assessmentCriteria.length > 0
              ? tp.assessmentCriteria
              : [
                  'Exceeding expectations: Accurately explains and applies the concept to new real-life situations independently.',
                  'Meeting expectations: Correctly demonstrates the core learning outcome and key points with minimal guidance.',
                  'Approaching expectations: Identifies basic ideas with prompts and benefits from guided practice.',
                  'Below expectations: Needs step-by-step teacher or peer support to recall the foundational concept.',
                ],
          ...(tp.keyInquiryQuestion ? { keyInquiryQuestion: tp.keyInquiryQuestion } : {}),
          ...(tp.kicdReference ? { kicdReference: tp.kicdReference } : {}),
          ...(tp.example ? { example: tp.example } : {}),
          ...(tp.tryIt ? { tryIt: tp.tryIt } : {}),
        }
        return { id, title: tp.title, lessons: [lesson] }
      })
      return { id: subId, title: sub.title, description: sub.description, topics }
    })
    return { id: strandId, title: strand.title, description: strand.description, subStrands }
  })
  return {
    id: areaId,
    gradeId,
    levelId,
    name: spec.name,
    description: spec.description,
    icon: spec.icon,
    accent: spec.accent,
    strands,
  }
}

/* ------------------------------ Lookup helpers ------------------------------ */

export interface FlatLesson {
  lesson: Lesson
  area: LearningArea
  strand: Strand
  subStrand: SubStrand
  topic: Topic
}

export function flattenArea(area: LearningArea): FlatLesson[] {
  const out: FlatLesson[] = []
  for (const strand of area.strands) {
    for (const subStrand of strand.subStrands) {
      for (const topic of subStrand.topics) {
        for (const lesson of topic.lessons) {
          out.push({ lesson, area, strand, subStrand, topic })
        }
      }
    }
  }
  return out
}

export function getAllFlatLessons(areas: LearningArea[]): FlatLesson[] {
  return areas.flatMap(flattenArea)
}

export function findFlatLesson(areas: LearningArea[], lessonId: string): FlatLesson | undefined {
  for (const area of areas) {
    for (const flat of flattenArea(area)) {
      if (flat.lesson.id === lessonId) return flat
    }
  }
  return undefined
}

export function findArea(areas: LearningArea[], areaId: string): LearningArea | undefined {
  return areas.find((area) => area.id === areaId)
}

export function findStrand(areas: LearningArea[], strandId: string): { area: LearningArea; strand: Strand } | undefined {
  for (const area of areas) {
    const strand = area.strands.find((s) => s.id === strandId)
    if (strand) return { area, strand }
  }
  return undefined
}

export function countLessons(area: LearningArea): number {
  return flattenArea(area).length
}

/* Convenience re-export so pages can import level helpers alongside curriculum helpers. */
export { levelFromXp, LEVEL_XP } from './engine'
