'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { Award, BookOpenCheck, CheckCircle2, ClipboardCheck, Flame, Lock, Medal, Printer, Sparkles, Star, Target, Trophy } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { Leaderboard } from '@/components/leaderboard'
import { PageHeader } from '@/components/page-header'
import { Badge, Button, Card, ProgressBar, StatCard, buttonClass } from '@/components/ui'
import { BADGES } from '@/lib/badges'
import { gradeName, levelFromXp } from '@/lib/curriculum-kit'
import { formatDateKey, toDateKey } from '@/lib/engine'
import { cn } from '@/lib/utils'

export default function AchievementsPage() {
  const { user, progress } = useApp()
  const level = levelFromXp(progress.xp)
  const earned = useMemo(() => new Set(progress.badges), [progress.badges])
  const earnedBadges = BADGES.filter((badge) => earned.has(badge.id))
  const bestQuiz = progress.attempts.reduce((best, attempt) => Math.max(best, attempt.scorePct), 0)
  const canPrint = progress.completedLessons.length > 0 || progress.attempts.length > 0
  const today = formatDateKey(toDateKey())

  function badgeProgress(badgeId: string): string {
    switch (badgeId) {
      case 'first-steps':
        return `${Math.min(progress.completedLessons.length, 1)}/1 lesson`
      case 'bookworm':
        return `${Math.min(progress.completedLessons.length, 10)}/10 lessons`
      case 'quiz-explorer':
        return `${Math.min(progress.attempts.length, 1)}/1 quiz`
      case 'sharp-mind':
        return bestQuiz >= 80 ? 'Done' : `Best quiz ${bestQuiz}% (need 80%)`
      case 'perfect-score':
        return bestQuiz >= 100 ? 'Done' : 'Score 100% in any quiz'
      case 'on-a-roll':
        return `Best streak ${progress.bestStreak}/3 days`
      case 'week-warrior':
        return `Best streak ${progress.bestStreak}/7 days`
      case 'subject-star':
        return 'Complete 5 lessons in one learning area'
      case 'path-finder':
        return `${Math.min(progress.careerExplored.length, 3)}/3 careers explored`
      default:
        return ''
    }
  }

  return (
    <div>
      <div className="no-print">
        <PageHeader
          eyebrow="Achievements"
          title="Celebrate every step forward"
          description="Your XP level, daily streak, badges and a printable certificate all live here. Every lesson, quiz question and explored career moves you forward."
          crumbs={[{ label: 'Achievements' }]}
          actions={
            <>
              <Link href="/quizzes" className={buttonClass('secondary', 'md')}>
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Earn more XP
              </Link>
              {canPrint ? (
                <Button onClick={() => window.print()} leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}>
                  Print certificate
                </Button>
              ) : null}
            </>
          }
        />
      </div>

      <div className="no-print grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Level" value={level.level} hint={`${level.intoLevel}/${level.span} XP to next level`} icon={<Star className="h-5 w-5" aria-hidden="true" />} accent="golden" />
        <StatCard label="Total XP" value={progress.xp.toLocaleString()} hint={`${level.toNext} XP to level ${level.level + 1}`} icon={<Sparkles className="h-5 w-5" aria-hidden="true" />} accent="forest" />
        <StatCard label="Current streak" value={`${progress.streakCount} day${progress.streakCount === 1 ? '' : 's'}`} hint={`Best streak: ${progress.bestStreak} days`} icon={<Flame className="h-5 w-5" aria-hidden="true" />} accent="orange" />
        <StatCard label="Badges" value={`${earnedBadges.length}/${BADGES.length}`} hint={`Best quiz score: ${bestQuiz}%`} icon={<Trophy className="h-5 w-5" aria-hidden="true" />} accent="violet" />
      </div>

      <div className="no-print mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">Level {level.level} learner</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-fg">Your progress to level {level.level + 1}</h2>
            </div>
            <Badge tone="golden">{progress.xp} XP total</Badge>
          </div>
          <ProgressBar value={level.intoLevel} max={level.span} tone="golden" size="lg" className="mt-4" label="XP to next level" />
          <p className="mt-2 text-sm text-muted">
            {level.toNext} XP to go. A completed lesson is worth 20 XP; each correct quiz answer is worth 10 XP, with a 20 XP bonus for scoring 80% or more.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-surface-2/60 p-3.5">
              <BookOpenCheck className="h-4.5 w-4.5 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              <p className="mt-2 font-display text-xl font-bold text-fg">{progress.completedLessons.length}</p>
              <p className="text-xs text-muted">Lessons completed</p>
            </div>
            <div className="rounded-2xl bg-surface-2/60 p-3.5">
              <ClipboardCheck className="h-4.5 w-4.5 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              <p className="mt-2 font-display text-xl font-bold text-fg">{progress.attempts.length}</p>
              <p className="text-xs text-muted">Quiz attempts</p>
            </div>
            <div className="rounded-2xl bg-surface-2/60 p-3.5">
              <Target className="h-4.5 w-4.5 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              <p className="mt-2 font-display text-xl font-bold text-fg">{progress.careerExplored.length}</p>
              <p className="text-xs text-muted">Careers explored</p>
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-fg">Learning streak</h2>
          </div>
          <p className="mt-3 font-display text-4xl font-bold tracking-tight text-fg">
            {progress.streakCount} <span className="text-lg font-semibold text-muted">day{progress.streakCount === 1 ? '' : 's'}</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {progress.streakCount === 0
              ? 'Complete a lesson or quiz today to start your streak.'
              : progress.lastActiveDate === toDateKey()
                ? 'You have already learned today — your streak is safe. Come back tomorrow to keep it growing.'
                : 'Complete a lesson or quiz today to extend your streak.'}
          </p>
          <div className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Streak milestones">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className={cn(
                  'flex h-9 items-center justify-center rounded-lg text-[10px] font-bold',
                  index < Math.min(progress.streakCount, 7)
                    ? 'bg-orange-500 text-white'
                    : 'bg-surface-2 text-muted',
                )}
              >
                {index + 1}
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Reach 3 days for On a Roll and 7 days for Week Warrior.</p>
          <p className="mt-3 text-xs text-muted">Best streak: {progress.bestStreak} day{progress.bestStreak === 1 ? '' : 's'}</p>
        </Card>
      </div>

      <section className="no-print mt-8" aria-labelledby="badges-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="badges-heading" className="font-display text-xl font-semibold tracking-tight text-fg">Badge collection</h2>
            <p className="mt-1 text-sm text-muted">Earn badges by reaching milestones. Locked badges show exactly what you need to do next.</p>
          </div>
          <Badge tone={earnedBadges.length === BADGES.length ? 'golden' : 'neutral'}>
            {earnedBadges.length} of {BADGES.length} earned
          </Badge>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const isEarned = earned.has(badge.id)
            return (
              <Card
                key={badge.id}
                className={cn(
                  'relative p-5',
                  isEarned ? 'border-golden-300 bg-gradient-to-br from-golden-50/80 to-surface dark:border-golden-700/60 dark:from-golden-700/10' : 'bg-surface-2/30',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl',
                      isEarned ? 'bg-golden-100 dark:bg-golden-700/25' : 'bg-surface-2 grayscale',
                    )}
                    aria-hidden="true"
                  >
                    {badge.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={cn('font-display text-base font-semibold', isEarned ? 'text-fg' : 'text-muted')}>{badge.name}</h3>
                      {isEarned ? (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-forest-600 dark:text-forest-300" aria-label="Earned" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0 text-muted" aria-label="Locked" />
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{badge.description}</p>
                  </div>
                </div>
                <p className={cn('mt-3 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold', isEarned ? 'bg-forest-50 text-forest-800 dark:bg-forest-900/50 dark:text-forest-100' : 'bg-surface-2 text-muted')}>
                  {isEarned ? 'Earned — keep it glowing!' : badgeProgress(badge.id)}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      <div className="no-print mt-8 grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card className="flex flex-col justify-between gap-4 border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30 sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-forest-700 dark:text-forest-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-fg">Certificate of achievement</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {canPrint
                ? 'Your printable certificate is ready below. Print it on A4 paper or save it as a PDF to share with your family and teacher.'
                : 'Complete at least one lesson or quiz to unlock your printable certificate of achievement.'}
            </p>
          </div>
          {canPrint ? (
            <Button onClick={() => window.print()} leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />} className="w-fit">
              Print my certificate
            </Button>
          ) : (
            <Link href="/learning-hub" className={buttonClass('primary', 'md', 'w-fit')}>
              Start your first lesson
            </Link>
          )}
        </Card>
        <Leaderboard title="Grade leaderboard" />
      </div>

      {/* Printable certificate */}
      {canPrint ? (
        <section aria-label="Certificate of achievement" className="mt-8 overflow-hidden rounded-3xl border-4 border-double border-golden-500 bg-cream-50 p-6 text-center text-charcoal-900 shadow-sm sm:p-10 print:mt-0 print:rounded-none print:border-4 print:shadow-none">
          <div className="mx-auto flex max-w-2xl flex-col items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-700 text-golden-300">
              <Trophy className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.3em] text-forest-700">Elimu KE • Kenyan CBC Learning Platform</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Certificate of Achievement</h2>
            <p className="mt-4 text-sm text-charcoal-600">This certificate is proudly presented to</p>
            <p className="mt-2 border-b-2 border-golden-500 px-6 pb-2 font-display text-3xl font-bold text-forest-800">{user?.name ?? 'Learner'}</p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-charcoal-600">
              {user?.school ? `${user.school} • ` : ''}
              {user?.gradeId ? gradeName(user.gradeId) : 'Learner'} — for dedication, curiosity and consistent effort in learning.
            </p>
            <div className="mt-6 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'XP earned', value: progress.xp },
                { label: 'Lessons', value: progress.completedLessons.length },
                { label: 'Quiz attempts', value: progress.attempts.length },
                { label: 'Badges', value: earnedBadges.length },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-golden-300 bg-white/70 px-3 py-2.5">
                  <p className="font-display text-xl font-bold text-forest-800">{item.value}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500">{item.label}</p>
                </div>
              ))}
            </div>
            {earnedBadges.length > 0 ? (
              <p className="mt-5 text-sm text-charcoal-700">
                <span className="font-bold">Badges: </span>
                {earnedBadges.map((badge) => `${badge.emoji} ${badge.name}`).join(' • ')}
              </p>
            ) : null}
            <div className="mt-7 flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="text-left text-xs text-charcoal-600">
                <p className="font-display text-lg font-semibold italic text-forest-800">Elimu KE</p>
                <p>Date: {today}</p>
              </div>
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-golden-500 bg-golden-100 text-golden-700">
                <Medal className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="text-left text-xs text-charcoal-600 sm:text-right">
                <p className="font-semibold text-charcoal-800">Demo certificate</p>
                <p>Not an official KCSE or KICD award</p>
              </div>
            </div>
            <p className="mt-5 text-[10px] leading-relaxed text-charcoal-500">
              This certificate celebrates progress in the Elimu KE demonstration platform. It is not an official academic qualification.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  )
}
