import type { BadgeDef, Role } from './types'

export const BADGES: BadgeDef[] = [
  { id: 'first-steps', name: 'First Steps', description: 'Complete your first lesson.', emoji: '🌱' },
  { id: 'quiz-explorer', name: 'Quiz Explorer', description: 'Complete your first quiz.', emoji: '🧭' },
  { id: 'sharp-mind', name: 'Sharp Mind', description: 'Score 80% or more in a quiz.', emoji: '🎯' },
  { id: 'perfect-score', name: 'Perfect Score', description: 'Get every question correct in a quiz.', emoji: '💯' },
  { id: 'on-a-roll', name: 'On a Roll', description: 'Learn for 3 days in a row.', emoji: '🔥' },
  { id: 'week-warrior', name: 'Week Warrior', description: 'Learn for 7 days in a row.', emoji: '⚡' },
  { id: 'bookworm', name: 'Bookworm', description: 'Complete 10 lessons.', emoji: '📚' },
  { id: 'subject-star', name: 'Subject Star', description: 'Complete 5 lessons in one learning area.', emoji: '🌟' },
  { id: 'path-finder', name: 'Path Finder', description: 'Explore 3 different careers.', emoji: '🧭' },
]

export const BADGE_MAP: Record<string, BadgeDef> = Object.fromEntries(BADGES.map((badge) => [badge.id, badge]))

export const ROLE_LABELS: Record<Role, string> = {
  student: 'Learner',
  teacher: 'Teacher',
  parent: 'Parent / Guardian',
  admin: 'Administrator',
}

export const ROLE_HOME: Record<Role, string> = {
  student: '/student/dashboard',
  teacher: '/teacher',
  parent: '/parent',
  admin: '/admin',
}
