'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import {
  ArrowRight,
  Award,
  Bell,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Flame,
  History,
  Megaphone,
  Play,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { Leaderboard } from '@/components/leaderboard'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Badge, Card, EmptyState, ProgressBar, StatCard, buttonClass } from '@/components/ui'
import { ACCENTS } from '@/lib/accents'
import { BADGE_MAP } from '@/lib/badges'
import { findFlatLesson, flattenArea, gradeName, levelFromXp } from '@/lib/curriculum'
import { bestAttemptForQuiz, getWeakAreas, relativeTime, toDateKey } from '@/lib/engine'
import { quizzesForArea } from '@/lib/quizzes'
import { greeting } from '@/lib/utils'

function dueLabel(iso: string): { text: string; urgent: boolean; overdue: boolean } {
  const due = new Date(iso)
  const now = new Date()
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / 86_400_000)
  if (Number.isNaN(due.getTime())) return { text: 'No due date', urgent: false, overdue: false }
  if (diffDays < 0) return { text: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? '' : 's'}`, urgent: false, overdue: true }
  if (diffDays === 0) return { text: 'Due today', urgent: true, overdue: false }
  if (diffDays === 1) return { text: 'Due tomorrow', urgent: true, overdue: false }
  return { text: `Due ${due.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}`, urgent: diffDays <= 3, overdue: false }
}

function DashboardInner() {
  const { user, areas, progress, db, unreadCount, getUser } = useApp()
  const gradeId = user?.gradeId ?? 'g7'

  const gradeAreas = useMemo(() => areas.filter((area) => area.gradeId === gradeId), [areas, gradeId])
  const gradeLessons = useMemo(() => gradeAreas.flatMap((area) => flattenArea(area)), [gradeAreas])
  const completedSet = useMemo(() => new Set(progress.completedLessons), [progress.completedLessons])
  const doneCount = gradeLessons.filter((entry) => completedSet.has(entry.lesson.id)).length
  const nextLesson = gradeLessons.find((entry) => !completedSet.has(entry.lesson.id)) ?? gradeLessons[0]

  const level = levelFromXp(progress.xp)
  const weak = useMemo(() => getWeakAreas(progress.attempts), [progress.attempts])
  const weakTop = weak[0]
  const weakArea = weakTop ? areas.find((area) => area.id === weakTop.areaId) : undefined
  const weakQuiz = weakTop ? quizzesForArea(weakTop.areaId)[0] : undefined
  const bestQuiz = progress.attempts.reduce((best, attempt) => Math.max(best, attempt.scorePct), 0)

  const userId = user?.id ?? ''
  const myAssignments = useMemo(() => {
    const myClassIds = new Set(db.classes.filter((item) => item.studentIds.includes(userId)).map((item) => item.id))
    return db.assignments
      .filter((assignment) => myClassIds.has(assignment.classId))
      .slice()
      .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1))
      .map((assignment) => {
        const best = bestAttemptForQuiz(progress.attempts, assignment.quizId)
        const done = Boolean(best && best.completedAt >= assignment.createdAt)
        return {
          assignment,
          className: db.classes.find((item) => item.id === assignment.classId)?.name ?? 'Class',
          best,
          done,
        }
      })
  }, [db.assignments, db.classes, progress.attempts, userId])

  const pendingAssignments = myAssignments.filter((item) => !item.done)
  const announcements = useMemo(
    () =>
      db.announcements
        .filter((item) => item.audience === 'all' || item.audience === 'student')
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 2),
    [db.announcements],
  )
  const recentBadges = useMemo(
    () => progress.badges.slice(-4).reverse().map((id) => BADGE_MAP[id]).filter(Boolean),
    [progress.badges],
  )
  const recentLessons = useMemo(
    () =>
      (progress.recentLessons ?? [])
        .slice(0, 4)
        .map((entry) => ({ entry, found: findFlatLesson(areas, entry.lessonId) }))
        .filter((item): item is { entry: NonNullable<typeof item.entry>; found: NonNullable<typeof item.found> } => Boolean(item.found)),
    [areas, progress.recentLessons],
  )
  const bookmarkedLessons = useMemo(
    () =>
      (progress.bookmarkedLessons ?? [])
        .slice(0, 4)
        .map((id) => findFlatLesson(areas, id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [areas, progress.bookmarkedLessons],
  )
  const activeDays = progress.lastActiveDate === toDateKey()

  if (!user) return null

  return (
    <div>
      <PageHeader
        eyebrow={`${gradeName(gradeId)} • ${user.school ?? 'Elimu KE learner'}`}
        title={`${greeting()}, ${user.name.split(' ')[0]}!`}
        description={
          pendingAssignments.length > 0
            ? `You have ${pendingAssignments.length} assignment${pendingAssignments.length === 1 ? '' : 's'} to complete. Keep your streak alive — small steps every day add up.`
            : 'Pick up where you left off, practise a quiz, or explore a career that interests you.'
        }
        crumbs={[{ label: 'Dashboard' }]}
        actions={
          <>
            <Link href="/notifications" className={buttonClass('secondary', 'md')}>
              <Bell className="h-4 w-4" aria-hidden="true" /> Notifications
              {unreadCount > 0 ? (
                <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              ) : null}
            </Link>
            <Link href="/ai-assistant" className={buttonClass('primary', 'md')}>
              <Sparkles className="h-4 w-4" aria-hidden="true" /> AI Study Buddy
            </Link>
          </>
        }
      />

      {/* Hero row */}
      <div className="mb-5 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="relative overflow-hidden p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-golden-200/40 blur-2xl dark:bg-golden-700/20" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(#f59e0b ${level.pct * 3.6}deg, rgba(0,0,0,0.08) 0deg)` }}
              role="img"
              aria-label={`Level ${level.level}, ${level.pct} percent of the way to level ${level.level + 1}`}
            >
              <div className="flex h-[6.25rem] w-[6.25rem] flex-col items-center justify-center rounded-full bg-surface">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Level</span>
                <span className="font-display text-3xl font-bold leading-none text-fg">{level.level}</span>
                <span className="mt-0.5 text-[10px] font-semibold text-golden-700 dark:text-golden-300">{level.intoLevel}/{level.span} XP</span>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="golden"><Star className="h-3 w-3" aria-hidden="true" /> Level {level.level} learner</Badge>
                <Badge tone={activeDays ? 'success' : 'neutral'}>
                  <Flame className="h-3 w-3" aria-hidden="true" /> {activeDays ? 'Learned today' : 'Not yet active today'}
                </Badge>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-fg">
                {nextLesson ? (doneCount > 0 ? 'Continue your learning journey' : 'Start your first lesson') : 'All caught up!'}
              </h2>
              {nextLesson ? (
                <>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                    <span className={ACCENTS[nextLesson.area.accent].text + ' inline-flex items-center gap-1.5 font-bold'}>
                      <SubjectIcon name={nextLesson.area.icon} className="h-4 w-4" /> {nextLesson.area.name}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span>{nextLesson.strand.title}</span>
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-fg">{nextLesson.lesson.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-muted">{nextLesson.lesson.objective}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/learning-hub/${nextLesson.lesson.id}`} className={buttonClass('primary', 'md')}>
                      <Play className="h-4 w-4" aria-hidden="true" /> {doneCount > 0 ? 'Continue lesson' : 'Start lesson'}
                    </Link>
                    <Link href="/learning-hub" className={buttonClass('secondary', 'md')}>
                      <BookOpen className="h-4 w-4" aria-hidden="true" /> Learning Hub
                    </Link>
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm text-muted">Browse the Learning Hub to explore more lessons.</p>
              )}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between gap-4 border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30 sm:p-6">
          {weakTop && weakQuiz ? (
            <>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">
                  <Target className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" /> Revise my weak areas
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">{weakArea?.name ?? weakTop.areaId}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  You are at <strong className="text-fg">{Math.round(weakTop.accuracy * 100)}%</strong> accuracy here ({weakTop.correct} of {weakTop.total} correct).
                  A short revision session will help you cross the 70% target.
                </p>
                <ProgressBar value={weakTop.accuracy * 100} tone="rose" size="sm" className="mt-3" label="Weak area accuracy" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/quizzes/${weakQuiz.id}?revision=1`} className={buttonClass('primary', 'md')}>
                  Revise now <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
                  Full plan
                </Link>
              </div>
            </>
          ) : progress.attempts.length === 0 ? (
            <>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">
                  <Target className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" /> Your revision plan
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">Take a quiz to unlock your personal revision plan</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  After your first quiz we calculate your accuracy per learning area and show you exactly what to revisit.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/quizzes" className={buttonClass('primary', 'md')}>
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Take a quiz
                </Link>
                <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
                  Revision Centre
                </Link>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">
                  <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" /> All strengths right now
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">No weak areas — every area is at or above 70%</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Excellent consistency. Keep challenging yourself with harder quizzes, or explore a career pathway.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/quizzes" className={buttonClass('primary', 'md')}>
                  Try another quiz <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/revision-centre" className={buttonClass('secondary', 'md')}>
                  Revision Centre
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Lessons completed" value={`${doneCount}/${gradeLessons.length}`} hint={`${gradeName(gradeId)} learning areas`} icon={<BookOpen className="h-5 w-5" aria-hidden="true" />} accent="forest" />
        <StatCard label="Current streak" value={`${progress.streakCount} day${progress.streakCount === 1 ? '' : 's'}`} hint={`Best streak: ${progress.bestStreak} days`} icon={<Flame className="h-5 w-5" aria-hidden="true" />} accent="orange" />
        <StatCard label="Quizzes attempted" value={progress.attempts.length} hint={bestQuiz > 0 ? `Best score: ${bestQuiz}%` : 'No attempts yet'} icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />} accent="sky" />
        <StatCard label="Badges earned" value={`${progress.badges.length} of ${Object.keys(BADGE_MAP).length}`} hint="Keep learning to unlock more" icon={<Trophy className="h-5 w-5" aria-hidden="true" />} accent="golden" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-5">
          {/* Recently accessed & Bookmarked lessons */}
          {(recentLessons.length > 0 || bookmarkedLessons.length > 0) ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-fg">
                  <History className="h-4.5 w-4.5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Recently opened lessons
                </h2>
                {recentLessons.length === 0 ? (
                  <p className="mt-3 text-xs text-muted">Lessons you open in the Learning Hub will appear here for quick resuming.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {recentLessons.map(({ entry, found }) => (
                      <li key={entry.lessonId}>
                        <Link
                          href={`/learning-hub/${found.lesson.id}`}
                          className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs transition-colors hover:border-forest-300"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-fg">{found.lesson.title}</span>
                            <span className="block truncate text-[11px] text-muted">
                              {found.area.name} • {relativeTime(entry.visitedAt)}
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card className="p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-fg">
                  <Bookmark className="h-4.5 w-4.5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Bookmarked lessons
                </h2>
                {bookmarkedLessons.length === 0 ? (
                  <p className="mt-3 text-xs text-muted">Tap “Bookmark” on any lesson to save it here for revision.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {bookmarkedLessons.map((found) => (
                      <li key={found.lesson.id}>
                        <Link
                          href={`/learning-hub/${found.lesson.id}`}
                          className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs transition-colors hover:border-forest-300"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-fg">{found.lesson.title}</span>
                            <span className="block truncate text-[11px] text-muted">
                              {found.area.name} • {found.strand.title}
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          ) : null}

          {/* Assignments */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                  <CalendarDays className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> My assignments
                </h2>
                <p className="mt-0.5 text-xs text-muted">Set by your teacher for your class.</p>
              </div>
              <Badge tone={pendingAssignments.length > 0 ? 'warning' : 'success'}>
                {pendingAssignments.length > 0 ? `${pendingAssignments.length} to do` : 'All done'}
              </Badge>
            </div>

            {myAssignments.length === 0 ? (
              <p className="mt-4 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">
                No assignments yet. When your teacher sets one for your class it will appear here. Ask your teacher to add you to a class using your account email.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {myAssignments.map(({ assignment, className, done, best }) => {
                  const due = dueLabel(assignment.dueDate)
                  return (
                    <li
                      key={assignment.id}
                      className={
                        'flex flex-wrap items-center gap-3 rounded-2xl border p-3.5 ' +
                        (done ? 'border-line bg-surface-2/30' : due.overdue ? 'border-rose-200 bg-rose-50/50 dark:border-rose-900 dark:bg-rose-950/20' : 'border-line bg-surface')
                      }
                    >
                      <span
                        className={
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ' +
                          (done ? 'bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200' : 'bg-golden-100 text-golden-700 dark:bg-golden-700/25 dark:text-golden-200')
                        }
                      >
                        {done ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-fg">{assignment.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {className} •{' '}
                          {done ? (
                            <span className="font-semibold text-forest-700 dark:text-forest-300">Completed — best {best?.scorePct}%</span>
                          ) : (
                            <span className={due.overdue ? 'font-semibold text-rose-600 dark:text-rose-300' : due.urgent ? 'font-semibold text-amber-700 dark:text-amber-300' : ''}>{due.text}</span>
                          )}
                        </p>
                        {assignment.instructions ? <p className="mt-1 text-xs leading-relaxed text-muted">{assignment.instructions}</p> : null}
                      </div>
                      <Link
                        href={`/quizzes/${assignment.quizId}`}
                        className={buttonClass(done ? 'secondary' : 'primary', 'sm')}
                      >
                        {done ? 'Retake' : 'Open quiz'} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          {/* Quick links */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Link href="/quizzes" className="group rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold text-fg">Practice quizzes</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">Instant feedback and explanations for every question.</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 dark:text-forest-300">
                Browse <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
            <Link href="/library" className="group rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold text-fg">Digital library</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">Study guides and revision notes you can bookmark.</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 dark:text-forest-300">
                Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
            <Link href="/career-explore" className="group rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-golden-100 text-golden-700 dark:bg-golden-700/25 dark:text-golden-200">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold text-fg">Explore careers</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">Discover pathways, courses and TVET routes that fit you.</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 dark:text-forest-300">
                Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>

        <div className="space-y-5">
          <Leaderboard title="Class leaderboard" />

          {/* Recent badges */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <Award className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Recent badges
              </h2>
              <Link href="/achievements" className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                View all
              </Link>
            </div>
            {recentBadges.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">
                No badges yet. Complete a lesson to earn your first badge — First Steps.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {recentBadges.map((badge) => (
                  <span key={badge.id} className="inline-flex items-center gap-2 rounded-full border border-golden-300 bg-golden-50 px-3 py-1.5 text-xs font-bold text-fg dark:border-golden-700/60 dark:bg-golden-700/15">
                    <span aria-hidden="true">{badge.emoji}</span> {badge.name}
                  </span>
                ))}
              </div>
            )}
          </Card>

          {/* Announcements */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <Megaphone className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> School announcements
              </h2>
              <Link href="/notifications" className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                All
              </Link>
            </div>
            {announcements.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">No announcements right now.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {announcements.map((item) => (
                  <li key={item.id} className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                    <p className="text-sm font-bold text-fg">{item.title}</p>
                    <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted">{item.body}</p>
                    <p className="mt-1.5 text-[11px] font-semibold text-muted/80">
                      {getUser(item.createdBy)?.name ?? 'Administrator'} • {relativeTime(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Alert tone="info" title="Your data stays on this device" icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}>
            In this demo your progress, XP and badges are stored in this browser only. Sign in with the same browser to keep your progress.
          </Alert>
        </div>
      </div>
    </div>
  )
}

export default function StudentDashboardPage() {
  return (
    <RoleGate allow={['student']}>
      <DashboardInner />
    </RoleGate>
  )
}
