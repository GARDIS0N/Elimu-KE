/* Global search across areas, lessons, quizzes, library resources and careers. */

import { isPubliclyVisible, resourceSearchText } from './content'
import { flattenArea } from './curriculum-kit'
import type { Career, LearningArea, LibraryResource, Quiz } from './types'

export type SearchKind = 'Learning area' | 'Lesson' | 'Quiz' | 'Library' | 'Career'

export interface SearchResult {
  id: string
  kind: SearchKind
  title: string
  snippet: string
  href: string
  meta: string
  accent: string
}

function matches(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle)
}

export function searchAll(
  query: string,
  areas: LearningArea[],
  quizzes: Quiz[],
  resources: LibraryResource[],
  careers: Career[],
): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const results: SearchResult[] = []

  for (const area of areas) {
    const areaHit =
      matches(area.name, q) || matches(area.description, q) || matches(`${area.gradeId} ${area.levelId}`, q)
    if (areaHit) {
      results.push({
        id: `area-${area.id}`,
        kind: 'Learning area',
        title: `${area.name} • ${area.gradeId.toUpperCase()}`,
        snippet: area.description,
        href: `/learning-hub?grade=${area.gradeId}&area=${area.id}`,
        meta: `${area.strands.length} strands`,
        accent: area.accent,
      })
    }
    for (const flat of flattenArea(area)) {
      const haystack = `${flat.lesson.title} ${flat.lesson.summary} ${flat.lesson.objective} ${flat.lesson.keyPoints.join(' ')} ${flat.strand.title} ${flat.subStrand.title}`
      if (matches(haystack, q)) {
        results.push({
          id: `lesson-${flat.lesson.id}`,
          kind: 'Lesson',
          title: flat.lesson.title,
          snippet: flat.lesson.summary,
          href: `/learning-hub/${flat.lesson.id}`,
          meta: `${flat.area.name} • ${flat.strand.title}`,
          accent: flat.area.accent,
        })
      }
    }
  }

  for (const quiz of quizzes) {
    const haystack = `${quiz.title} ${quiz.description} ${quiz.difficulty} ${quiz.questions.map((question) => question.prompt).join(' ')}`
    if (matches(haystack, q)) {
      results.push({
        id: `quiz-${quiz.id}`,
        kind: 'Quiz',
        title: quiz.title,
        snippet: quiz.description,
        href: `/quizzes/${quiz.id}`,
        meta: `${quiz.gradeId.toUpperCase()} • ${quiz.questions.length} questions`,
        accent: quiz.accent,
      })
    }
  }

  for (const resource of resources) {
    if (!isPubliclyVisible(resource)) continue
    if (matches(resourceSearchText(resource), q)) {
      results.push({
        id: `resource-${resource.id}`,
        kind: 'Library',
        title: resource.title,
        snippet: resource.description,
        href: `/library/${resource.id}`,
        meta: `${resource.type} • ${resource.readMin} min read`,
        accent: resource.accent,
      })
    }
  }

  for (const career of careers) {
    const haystack = `${career.title} ${career.summary} ${career.pathway} ${career.cluster} ${career.interests.join(' ')} ${career.skills.join(' ')} ${career.subjects.join(' ')}`
    if (matches(haystack, q)) {
      results.push({
        id: `career-${career.id}`,
        kind: 'Career',
        title: career.title,
        snippet: career.summary,
        href: `/career-explore?career=${career.id}`,
        meta: `${career.pathway} pathway`,
        accent: career.accent,
      })
    }
  }

  return results
}
