/*
 * Curriculum assembly.
 *
 * Hierarchy: Education Level → Grade → Learning Area → Strand → Sub-strand → Topic → Lesson.
 * IMPORTANT: The learning content in blueprints/ is original demonstration content
 * written for this platform. It is NOT official KICD curriculum design content.
 * Administrators can extend the curriculum and should import verified KICD designs.
 */

export * from './curriculum-kit'

import { buildArea, GRADES, gradeNumber, type SubjectSpec, type FlatLesson } from './curriculum-kit'
import { prePrimaryBlueprints, lowerPrimaryBlueprints } from './blueprints/early'
import { upperPrimaryBlueprints } from './blueprints/upper-primary'
import { juniorBlueprints } from './blueprints/junior'
import { seniorStemBlueprints } from './blueprints/senior-stem'
import { seniorPathwayBlueprints } from './blueprints/senior-pathways'
import type { Accent, LearningArea, LevelId, Strand } from './types'

export function blueprintsForGrade(gradeId: string): SubjectSpec[] {
  if (gradeId === 'pp1') return prePrimaryBlueprints(1)
  if (gradeId === 'pp2') return prePrimaryBlueprints(2)
  const n = gradeNumber(gradeId)
  if (n >= 1 && n <= 3) return lowerPrimaryBlueprints(n as 1 | 2 | 3)
  if (n >= 4 && n <= 6) return upperPrimaryBlueprints(n as 4 | 5 | 6)
  if (n >= 7 && n <= 9) return juniorBlueprints(n as 7 | 8 | 9)
  if (n >= 10 && n <= 12) {
    return [...seniorStemBlueprints(n as 10 | 11 | 12), ...seniorPathwayBlueprints(n as 10 | 11 | 12)]
  }
  return []
}

export const BASE_AREAS: LearningArea[] = GRADES.flatMap((grade) =>
  blueprintsForGrade(grade.id).map((blueprint) => buildArea(grade.id, blueprint)),
)

export type PathwayId = 'STEM' | 'Social Sciences' | 'Arts & Sports Science' | 'TVET'

export interface PathwayMeta {
  id: PathwayId
  name: string
  tagline: string
  description: string
  accent: Accent
  icon: string
  subjectKeys: string[]
}

export const SENIOR_PATHWAYS: PathwayMeta[] = [
  {
    id: 'STEM',
    name: 'STEM',
    tagline: 'Science, Technology, Engineering and Mathematics',
    description: 'For learners who enjoy investigating how things work, solving problems with numbers and building with technology.',
    accent: 'sky',
    icon: 'Atom',
    subjectKeys: ['math', 'physics', 'chemistry', 'biology', 'compsci', 'tech'],
  },
  {
    id: 'Social Sciences',
    name: 'Social Sciences',
    tagline: 'Understanding people, societies and economies',
    description: 'For learners who are curious about people, places, business, history and how societies are governed.',
    accent: 'forest',
    icon: 'Globe2',
    subjectKeys: ['history', 'geography', 'business', 'economics'],
  },
  {
    id: 'Arts & Sports Science',
    name: 'Arts & Sports Science',
    tagline: 'Creativity, performance and sport',
    description: 'For learners who express themselves through art, music, film, literature and physical activity.',
    accent: 'rose',
    icon: 'Palette',
    subjectKeys: ['literature', 'music', 'fineart', 'theatre', 'sports'],
  },
  {
    id: 'TVET',
    name: 'TVET',
    tagline: 'Technical and Vocational Education and Training',
    description: 'Hands-on, career-focused learning for trades and technical careers. TVET programmes are offered in TVET institutions as well as senior school pathway subjects.',
    accent: 'amber',
    icon: 'Wrench',
    subjectKeys: ['automotive', 'construction', 'electrical', 'hospitality'],
  },
]

const CORE_KEYS = new Set(['english', 'kiswahili'])

export function areaKey(area: LearningArea): string {
  return area.id.split('-').slice(1).join('-')
}

export function isSeniorCoreArea(area: LearningArea): boolean {
  return area.levelId === 'senior' && CORE_KEYS.has(areaKey(area))
}

export function pathwayForArea(area: LearningArea): PathwayId | null {
  if (area.levelId !== 'senior') return null
  const key = areaKey(area)
  const match = SENIOR_PATHWAYS.find((p) => p.subjectKeys.includes(key))
  return match ? match.id : null
}

export function areasForGrade(areas: LearningArea[], gradeId: string): LearningArea[] {
  return areas.filter((area) => area.gradeId === gradeId)
}

/** Adds administrator-created areas and strands on top of the base curriculum. */
export function mergeAreas(
  customAreas: LearningArea[] = [],
  customStrands: (Strand & { areaId: string })[] = [],
): LearningArea[] {
  const extraByArea = new Map<string, Strand[]>()
  for (const entry of customStrands) {
    const { areaId, ...strand } = entry
    const list = extraByArea.get(areaId) ?? []
    list.push({ ...strand, isCustom: true })
    extraByArea.set(areaId, list)
  }
  const base = BASE_AREAS.map((area) => {
    const extra = extraByArea.get(area.id)
    return extra ? { ...area, strands: [...area.strands, ...extra] } : area
  })
  const custom = customAreas.map((area) => {
    const extra = extraByArea.get(area.id)
    return extra ? { ...area, strands: [...area.strands, ...extra] } : area
  })
  return [...base, ...custom]
}

export function lessonsInGrade(areas: LearningArea[], gradeId: string): FlatLesson[] {
  return areasForGrade(areas, gradeId).flatMap((area) =>
    area.strands.flatMap((strand) =>
      strand.subStrands.flatMap((subStrand) =>
        subStrand.topics.flatMap((topic) =>
          topic.lessons.map((lesson) => ({ lesson, area, strand, subStrand, topic })),
        ),
      ),
    ),
  )
}

/** Find a grade that offers an area key, e.g. for previewing another level. */
export function levelsForAreas(): { levelId: LevelId; accent: Accent }[] {
  return [
    { levelId: 'pre-primary', accent: 'golden' },
    { levelId: 'primary', accent: 'forest' },
    { levelId: 'junior', accent: 'teal' },
    { levelId: 'senior', accent: 'violet' },
  ]
}
