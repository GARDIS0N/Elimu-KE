import {
  Bell,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  Database,
  FilePlus2,
  FolderCog,
  GraduationCap,
  LayoutDashboard,
  Library,
  ListChecks,
  Megaphone,
  Settings,
  Sparkles,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from './types'

export interface NavItem {
  href: string
  label: string
  shortLabel?: string
  icon: LucideIcon
  exact?: boolean
}

const SHARED_STUDENT: NavItem[] = [
  { href: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
  { href: '/quizzes', label: 'Quizzes', shortLabel: 'Quizzes', icon: ClipboardCheck },
  { href: '/revision-centre', label: 'Revision Centre', icon: Target },
  { href: '/library', label: 'Digital Library', shortLabel: 'Library', icon: Library },
  { href: '/career-explore', label: 'Career Explore', icon: Compass },
  { href: '/achievements', label: 'Achievements', icon: Trophy },
  { href: '/ai-assistant', label: 'AI Study Buddy', icon: Sparkles },
]

const ACCOUNT: NavItem[] = [
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  student: [
    { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    ...SHARED_STUDENT,
    ...ACCOUNT,
  ],
  teacher: [
    { href: '/teacher', label: 'Teacher Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/teacher/classes', label: 'Classes & Assignments', shortLabel: 'Classes', icon: Users },
    { href: '/teacher/resources', label: 'Share a Resource', shortLabel: 'Share', icon: FilePlus2 },
    { href: '/teacher/generate', label: 'AI Lesson Generator', shortLabel: 'AI Lessons', icon: Bot },
    { href: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
    { href: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    { href: '/library', label: 'Digital Library', shortLabel: 'Library', icon: Library },
    { href: '/career-explore', label: 'Career Explore', icon: Compass },
    ...ACCOUNT,
  ],
  parent: [
    { href: '/parent', label: 'Parent Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
    { href: '/library', label: 'Digital Library', shortLabel: 'Library', icon: Library },
    { href: '/career-explore', label: 'Career Explore', icon: Compass },
    { href: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    ...ACCOUNT,
  ],
  admin: [
    { href: '/admin', label: 'Admin Overview', shortLabel: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/admin/users', label: 'Users & Roles', shortLabel: 'Users', icon: Users },
    { href: '/admin/curriculum', label: 'Curriculum', icon: GraduationCap },
    { href: '/admin/content', label: 'Content Studio', shortLabel: 'Studio', icon: FolderCog },
    { href: '/admin/content/review', label: 'Review Queue', shortLabel: 'Review', icon: ListChecks },
    { href: '/admin/content/generate', label: 'AI Lesson Generator', shortLabel: 'AI Lessons', icon: Bot },
    { href: '/admin/content/sources', label: 'Content Sources', shortLabel: 'Sources', icon: Database },
    { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { href: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
    { href: '/library', label: 'Digital Library', shortLabel: 'Library', icon: Library },
    { href: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    ...ACCOUNT,
  ],
}

/** Four primary destinations shown in the mobile bottom bar (plus "More"). */
export const BOTTOM_NAV_BY_ROLE: Record<Role, NavItem[]> = {
  student: [
    { href: '/student/dashboard', label: 'Home', icon: LayoutDashboard, exact: true },
    { href: '/learning-hub', label: 'Learn', icon: BookOpen },
    { href: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    { href: '/revision-centre', label: 'Revise', icon: Target },
  ],
  teacher: [
    { href: '/teacher', label: 'Home', icon: LayoutDashboard, exact: true },
    { href: '/teacher/classes', label: 'Classes', icon: Users },
    { href: '/teacher/resources', label: 'Share', icon: FilePlus2 },
    { href: '/library', label: 'Library', icon: Library },
  ],
  parent: [
    { href: '/parent', label: 'Home', icon: LayoutDashboard, exact: true },
    { href: '/learning-hub', label: 'Learn', icon: BookOpen },
    { href: '/library', label: 'Library', icon: Library },
    { href: '/notifications', label: 'Alerts', icon: Bell },
  ],
  admin: [
    { href: '/admin', label: 'Home', icon: LayoutDashboard, exact: true },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/curriculum', label: 'Curriculum', icon: GraduationCap },
    { href: '/admin/announcements', label: 'News', icon: Megaphone },
  ],
}

export function isNavActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function pageTitleFor(pathname: string): string {
  const all = Object.values(NAV_BY_ROLE).flat()
  const match = all
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]
  if (pathname.startsWith('/learning-hub/')) return 'Lesson'
  if (pathname.startsWith('/quizzes/')) return 'Quiz'
  if (pathname.startsWith('/library/')) return 'Library resource'
  if (pathname.startsWith('/search')) return 'Search'
  if (pathname === '/admin/content/new') return 'Add learning material'
  if (pathname.startsWith('/admin/content/')) return 'Content Studio'
  if (pathname === '/teacher/generate') return 'AI Lesson Generator'
  return match?.label ?? 'Elimu KE'
}
