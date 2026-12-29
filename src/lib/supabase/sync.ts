'use client'

/*
 * Cloud persistence helpers for Supabase Auth + PostgreSQL (with RLS).
 *
 * Local demo accounts (@demo.elimu.ke, @sample.elimu.ke) stay local-only so
 * one-click demos work offline without touching cloud auth. Real registered
 * accounts authenticate against Supabase Auth and sync profiles, learner
 * progress, and quiz attempts to Postgres.
 */

import type { Attempt, RegisterInput, Role, UserProfile, UserProgress } from '@/lib/types'
import { getSupabaseBrowserClient } from './client'

export function isLocalDemoEmail(email: string): boolean {
  const lower = email.trim().toLowerCase()
  return lower.endsWith('@demo.elimu.ke') || lower.endsWith('@sample.elimu.ke')
}

export interface SupabaseAuthSyncResult {
  ok: boolean
  user?: UserProfile
  progress?: Partial<UserProgress>
  needsEmailVerification?: boolean
  error?: string
}

export async function signUpWithSupabase(input: RegisterInput): Promise<SupabaseAuthSyncResult> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' }

  const email = input.email.trim().toLowerCase()
  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: {
        full_name: input.name.trim(),
        role: input.role,
        grade_id: input.gradeId ?? null,
        school_name: input.school?.trim() ?? null,
      },
    },
  })

  if (error) return { ok: false, error: error.message }
  const authUser = data.user
  if (!authUser) return { ok: false, error: 'Could not create Supabase user.' }

  const profile: UserProfile = {
    id: authUser.id,
    name: input.name.trim(),
    email,
    role: input.role,
    ...(input.role === 'student' ? { gradeId: input.gradeId || 'g7' } : {}),
    ...(input.school?.trim() ? { school: input.school.trim() } : {}),
    createdAt: authUser.created_at ?? new Date().toISOString(),
    active: true,
  }

  // If a session is immediately active (email confirmation disabled), create profile & progress rows.
  if (data.session) {
    await supabase.from('profiles').upsert({
      id: authUser.id,
      email: profile.email,
      full_name: profile.name,
      role: profile.role,
      grade_id: profile.gradeId ?? null,
      school_name: profile.school ?? null,
      active: true,
    })
    await supabase.from('user_progress').upsert({ user_id: authUser.id })
    return { ok: true, user: profile }
  }

  return { ok: true, user: profile, needsEmailVerification: true }
}

export async function signInWithSupabase(email: string, password: string): Promise<SupabaseAuthSyncResult> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' }

  const normalized = email.trim().toLowerCase()
  const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password })
  if (error || !data.user) {
    return { ok: false, error: error?.message ?? 'Invalid email or password.' }
  }

  const authUser = data.user
  const [{ data: profileRow }, { data: progressRow }, { data: attemptRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
    supabase.from('user_progress').select('*').eq('user_id', authUser.id).maybeSingle(),
    supabase.from('quiz_attempts').select('*').eq('user_id', authUser.id).order('completed_at', { ascending: false }).limit(100),
  ])

  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>
  const role: Role =
    profileRow?.role === 'teacher' || profileRow?.role === 'parent' || profileRow?.role === 'admin'
      ? profileRow.role
      : meta.role === 'teacher' || meta.role === 'parent'
        ? meta.role
        : 'student'

  const profile: UserProfile = {
    id: authUser.id,
    name: String(profileRow?.full_name ?? meta.full_name ?? normalized.split('@')[0] ?? 'Learner'),
    email: normalized,
    role,
    ...(profileRow?.grade_id ? { gradeId: String(profileRow.grade_id) } : role === 'student' ? { gradeId: String(meta.grade_id ?? 'g7') } : {}),
    ...(profileRow?.school_name ? { school: String(profileRow.school_name) } : {}),
    createdAt: String(profileRow?.created_at ?? authUser.created_at ?? new Date().toISOString()),
    active: profileRow?.active ?? true,
  }

  if (!profileRow) {
    await supabase.from('profiles').upsert({
      id: authUser.id,
      email: profile.email,
      full_name: profile.name,
      role: profile.role === 'admin' ? 'student' : profile.role,
      grade_id: profile.gradeId ?? null,
      school_name: profile.school ?? null,
      active: true,
    })
  }

  const attempts: Attempt[] = (attemptRows ?? []).map((row) => ({
    id: String(row.id),
    quizId: String(row.quiz_id),
    areaId: String(row.area_id),
    correct: Number(row.correct_count),
    total: Number(row.total_count),
    scorePct: Number(row.score_pct),
    xpEarned: Number(row.xp_earned),
    completedAt: String(row.completed_at),
    isRevision: Boolean(row.is_revision),
  }))

  const progress: Partial<UserProgress> = {
    xp: Number(progressRow?.xp ?? 0),
    streakCount: Number(progressRow?.streak_count ?? 0),
    bestStreak: Number(progressRow?.best_streak ?? 0),
    lastActiveDate: (progressRow?.last_active_date as string | null) ?? null,
    completedLessons: Array.isArray(progressRow?.completed_lessons) ? (progressRow.completed_lessons as string[]) : [],
    bookmarkedLessons: Array.isArray(progressRow?.bookmarked_lessons) ? (progressRow.bookmarked_lessons as string[]) : [],
    recentLessons: Array.isArray(progressRow?.recent_lessons) ? (progressRow.recent_lessons as UserProgress['recentLessons']) : [],
    badges: Array.isArray(progressRow?.badges) ? (progressRow.badges as string[]) : [],
    careerExplored: Array.isArray(progressRow?.career_explored) ? (progressRow.career_explored as string[]) : [],
    bookmarkedResources: Array.isArray(progressRow?.bookmarked_resources) ? (progressRow.bookmarked_resources as string[]) : [],
    resourceProgress:
      progressRow?.resource_progress && typeof progressRow.resource_progress === 'object'
        ? (progressRow.resource_progress as UserProgress['resourceProgress'])
        : {},
    attempts,
  }

  return { ok: true, user: profile, progress }
}

export async function syncProgressToSupabase(userId: string, progress: UserProgress): Promise<void> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return
  const { data } = await supabase.auth.getUser()
  if (!data.user || data.user.id !== userId) return

  await supabase.from('user_progress').upsert({
    user_id: userId,
    xp: progress.xp,
    streak_count: progress.streakCount,
    best_streak: progress.bestStreak,
    last_active_date: progress.lastActiveDate,
    completed_lessons: progress.completedLessons,
    bookmarked_lessons: progress.bookmarkedLessons,
    recent_lessons: progress.recentLessons,
    badges: progress.badges,
    career_explored: progress.careerExplored,
    bookmarked_resources: progress.bookmarkedResources,
    resource_progress: progress.resourceProgress,
    updated_at: new Date().toISOString(),
  })
}

export async function syncAttemptToSupabase(userId: string, attempt: Attempt): Promise<void> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return
  const { data } = await supabase.auth.getUser()
  if (!data.user || data.user.id !== userId) return

  await supabase.from('quiz_attempts').upsert({
    id: attempt.id,
    user_id: userId,
    quiz_id: attempt.quizId,
    area_id: attempt.areaId,
    correct_count: attempt.correct,
    total_count: attempt.total,
    score_pct: attempt.scorePct,
    xp_earned: attempt.xpEarned,
    is_revision: Boolean(attempt.isRevision),
    completed_at: attempt.completedAt,
  })
}

export async function syncProfileToSupabase(
  userId: string,
  patch: { name?: string; school?: string; gradeId?: string },
): Promise<void> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return
  const { data } = await supabase.auth.getUser()
  if (!data.user || data.user.id !== userId) return

  await supabase
    .from('profiles')
    .update({
      ...(patch.name !== undefined ? { full_name: patch.name } : {}),
      ...(patch.school !== undefined ? { school_name: patch.school || null } : {}),
      ...(patch.gradeId !== undefined ? { grade_id: patch.gradeId } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
}

export async function signOutFromSupabase(): Promise<void> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return
  await supabase.auth.signOut().catch(() => {})
}
