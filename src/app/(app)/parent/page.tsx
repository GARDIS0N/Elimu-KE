'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Flame,
  Info,
  Link2,
  Megaphone,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Unlink,
  Users,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { SubjectIcon } from '@/components/subject-icon'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Input, ProgressBar, StatCard, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { BADGE_MAP } from '@/lib/badges'
import { findArea, flattenArea, gradeName, levelFromXp } from '@/lib/curriculum'
import { computeAreaStats, getWeakAreas, relativeTime } from '@/lib/engine'
import { getQuizById, quizzesForArea } from '@/lib/quizzes'
import { cn, greeting } from '@/lib/utils'

function ParentDashboardInner() {
  const { user, linkedChildren, linkChild, unlinkChild, progressFor, areas, db, getUser } = useApp()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (linkedChildren.length > 0 && !linkedChildren.some((child) => child.id === selectedId)) {
      setSelectedId(linkedChildren[0]?.id ?? null)
    }
  }, [linkedChildren, selectedId])

  const child = linkedChildren.find((item) => item.id === selectedId) ?? linkedChildren[0]

  const childData = useMemo(() => {
    if (!child) return null
    const progress = progressFor(child.id)
    const gradeId = child.gradeId ?? 'g7'
    const gradeAreas = areas.filter((area) => area.gradeId === gradeId)
    const gradeLessons = gradeAreas.flatMap((area) => flattenArea(area))
    const done = gradeLessons.filter((entry) => progress.completedLessons.includes(entry.lesson.id))
    const stats = computeAreaStats(progress.attempts)
    const weak = getWeakAreas(progress.attempts)
    const recentAttempts = progress.attempts.slice().sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1)).slice(0, 5)
    const latestLesson = done[done.length - 1]
    return { progress, gradeAreas, gradeLessons, done, stats, weak, recentAttempts, latestLesson, level: levelFromXp(progress.xp) }
  }, [areas, child, progressFor])

  const announcements = useMemo(
    () =>
      db.announcements
        .filter((item) => item.audience === 'all' || item.audience === 'parent')
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 3),
    [db.announcements],
  )

  if (!user) return null

  function handleLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const result = linkChild(email)
    if (!result.ok) {
      setError(result.error ?? 'Could not link that learner.')
      return
    }
    setEmail('')
    toast({ title: 'Learner linked', description: 'You can now follow their progress here. They have been notified.', tone: 'success' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Parent / Guardian Dashboard"
        title={`${greeting()}, ${user.name.split(' ').slice(-1)[0] ?? 'Parent'}`}
        description="Follow your child's learning progress, celebrate their effort and see where they could use support at home. You can link more than one learner on this device."
        crumbs={[{ label: 'Parent Dashboard' }]}
        actions={
          <Link href="/library" className={buttonClass('secondary', 'md')}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Family study guides
          </Link>
        }
      />

      {/* Link form */}
      <Card className="mb-5 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <Link2 className="h-4.5 w-4.5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Link a learner
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Enter the email address your child used to register as a learner. For the demo, try <strong className="text-fg">student@demo.elimu.ke</strong>.
            </p>
            <form onSubmit={handleLink} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="link-email" className="sr-only">
                Learner email
              </label>
              <Input
                id="link-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="learner@example.com"
                className="flex-1"
              />
              <Button type="submit" leftIcon={<Link2 className="h-4 w-4" aria-hidden="true" />}>
                Link learner
              </Button>
            </form>
            {error ? (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                {error}
              </p>
            ) : null}
          </div>
        </div>
      </Card>

      {linkedChildren.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No learners linked yet"
          description="Link your child's learner account with the form above. Once linked, you will see their lessons, quiz results and areas that need practice. You can unlink at any time."
        />
      ) : (
        <>
          {linkedChildren.length > 1 ? (
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a learner">
              {linkedChildren.map((item) => {
                const active = item.id === child?.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                      active
                        ? 'border-forest-700 bg-forest-700 text-white dark:border-forest-400 dark:bg-forest-400 dark:text-forest-950'
                        : 'border-line bg-surface text-muted hover:text-fg',
                    )}
                  >
                    {item.name}
                  </button>
                )
              })}
            </div>
          ) : null}

          {child && childData ? (
            <>
              {/* Child header */}
              <Card className="mb-5 flex flex-wrap items-center gap-4 p-5">
                <Avatar name={child.name} className="h-14 w-14 text-lg" accent="forest" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold tracking-tight text-fg">{child.name}</h2>
                    <Badge tone="success">{gradeName(child.gradeId)}</Badge>
                    {child.isSample ? <Badge tone="neutral">Demo learner</Badge> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {child.email}
                    {child.school ? ` • ${child.school}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.print()}
                    leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
                  >
                    Print progress report
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                    onClick={() => {
                      unlinkChild(child.id)
                      toast({ title: 'Learner unlinked', description: `${child.name}'s progress will no longer be shown here. You can link again at any time.`, tone: 'info' })
                    }}
                    leftIcon={<Unlink className="h-4 w-4" aria-hidden="true" />}
                  >
                    Unlink
                  </Button>
                </div>
              </Card>

              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="XP level" value={`Level ${childData.level.level}`} hint={`${childData.progress.xp.toLocaleString()} XP total • ${childData.level.toNext} XP to next level`} icon={<Star className="h-5 w-5" aria-hidden="true" />} accent="golden" />
                <StatCard label="Lessons completed" value={`${childData.done.length}/${childData.gradeLessons.length}`} hint={`${gradeName(child.gradeId)} learning areas`} icon={<BookOpen className="h-5 w-5" aria-hidden="true" />} accent="forest" />
                <StatCard label="Daily streak" value={`${childData.progress.streakCount} day${childData.progress.streakCount === 1 ? '' : 's'}`} hint={`Best streak: ${childData.progress.bestStreak} days`} icon={<Flame className="h-5 w-5" aria-hidden="true" />} accent="orange" />
                <StatCard label="Quiz attempts" value={childData.progress.attempts.length} hint={childData.progress.attempts.length > 0 ? `Best score: ${Math.max(...childData.progress.attempts.map((attempt) => attempt.scorePct))}%` : 'No quiz attempts yet'} icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />} accent="sky" />
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
                <div className="space-y-5">
                  {/* Areas needing support */}
                  <Card className="p-5">
                    <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                      <Target className="h-5 w-5 text-rose-600 dark:text-rose-300" aria-hidden="true" /> Where {child.name.split(' ')[0]} needs support
                    </h2>
                    {childData.stats.length === 0 ? (
                      <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm leading-relaxed text-muted">
                        No quiz attempts yet, so there is not enough information to show strengths or weak areas. Encourage your child to try a short quiz in the Quizzes section.
                      </p>
                    ) : childData.weak.length === 0 ? (
                      <Alert tone="success" title="Every attempted learning area is at or above 70%" className="mt-3">
                        {child.name.split(' ')[0]} is meeting or exceeding expectations in every area attempted so far. Celebrate the effort — consistency matters more than perfection.
                      </Alert>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {childData.weak.slice(0, 4).map((stat) => {
                          const area = findArea(areas, stat.areaId)
                          const quiz = quizzesForArea(stat.areaId)[0]
                          return (
                            <li key={stat.areaId} className="rounded-2xl border border-line bg-surface-2/30 p-4">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  {area ? (
                                    <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', ACCENTS[area.accent].soft)}>
                                      <SubjectIcon name={area.icon} className="h-4.5 w-4.5" />
                                    </span>
                                  ) : null}
                                  <div>
                                    <p className="text-sm font-bold text-fg">{area?.name ?? stat.areaId}</p>
                                    <p className="text-xs text-muted">
                                      {stat.correct} of {stat.total} correct across {stat.attempts} attempt{stat.attempts === 1 ? '' : 's'}
                                    </p>
                                  </div>
                                </div>
                                <Badge tone={stat.accuracy < 0.4 ? 'danger' : stat.accuracy < 0.6 ? 'warning' : 'golden'}>
                                  {Math.round(stat.accuracy * 100)}% accuracy
                                </Badge>
                              </div>
                              <ProgressBar value={stat.accuracy * 100} tone={stat.accuracy < 0.4 ? 'rose' : stat.accuracy < 0.6 ? 'amber' : 'golden'} size="sm" className="mt-3" label={`${area?.name ?? stat.areaId} accuracy`} />
                              <p className="mt-2 text-xs leading-relaxed text-muted">
                                <strong className="text-fg">How to help at home: </strong>
                                {area
                                  ? `Read the ${area.name} lessons together in the Learning Hub, or try the matching study guide in the library. `
                                  : 'Revisit the related lessons in the Learning Hub. '}
                                {quiz
                                  ? `Then encourage a revision attempt of the ${quiz.title} quiz.`
                                  : 'Ask your child to show you one thing they learned today.'}
                              </p>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </Card>

                  {/* All areas */}
                  {childData.stats.length > 0 ? (
                    <Card className="p-5">
                      <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                        <Sparkles className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Accuracy in every attempted area
                      </h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {childData.stats.map((stat) => {
                          const area = findArea(areas, stat.areaId)
                          const pct = Math.round(stat.accuracy * 100)
                          return (
                            <div key={stat.areaId} className="rounded-2xl border border-line bg-surface-2/30 p-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-sm font-bold text-fg">{area?.name ?? stat.areaId}</p>
                                <Badge tone={pct >= 80 ? 'success' : pct >= 70 ? 'info' : pct >= 40 ? 'warning' : 'danger'}>{pct}%</Badge>
                              </div>
                              <p className="mt-0.5 text-xs text-muted">
                                {stat.attempts} attempt{stat.attempts === 1 ? '' : 's'} • {stat.total} questions
                              </p>
                              <ProgressBar value={pct} tone={pct >= 80 ? 'forest' : pct >= 70 ? 'sky' : pct >= 40 ? 'amber' : 'rose'} size="sm" className="mt-2" label={`${area?.name ?? stat.areaId} accuracy`} />
                            </div>
                          )
                        })}
                      </div>
                    </Card>
                  ) : null}

                  {/* Recent attempts */}
                  <Card className="p-5">
                    <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                      <CalendarDays className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Recent quiz attempts
                    </h2>
                    {childData.recentAttempts.length === 0 ? (
                      <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">No quiz attempts yet.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-line">
                        {childData.recentAttempts.map((attempt) => {
                          const quiz = getQuizById(attempt.quizId)
                          return (
                            <li key={attempt.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-1 last:pb-1">
                              <span
                                className={cn(
                                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold',
                                  attempt.scorePct >= 80
                                    ? 'bg-forest-100 text-forest-800 dark:bg-forest-900/60 dark:text-forest-100'
                                    : attempt.scorePct >= 60
                                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-100'
                                      : attempt.scorePct >= 40
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-100'
                                        : 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-100',
                                )}
                              >
                                {attempt.scorePct}%
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-fg">{quiz?.title ?? 'Quiz'}</p>
                                <p className="text-xs text-muted">
                                  {attempt.correct}/{attempt.total} correct • {relativeTime(attempt.completedAt)}
                                  {attempt.isRevision ? ' • revision practice' : ''}
                                </p>
                              </div>
                              {attempt.isRevision ? <Badge tone="violet">Revision</Badge> : null}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </Card>
                </div>

                <div className="space-y-5">
                  {/* Latest activity / celebration */}
                  <Card className="border-golden-200 bg-golden-50/50 p-5 dark:border-golden-700/50 dark:bg-golden-700/10">
                    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
                      <Star className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Celebrate the effort
                    </h2>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-fg/85">
                      <li className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-golden-500" aria-hidden="true" />
                        <span>
                          {childData.progress.streakCount >= 2
                            ? `${child.name.split(' ')[0]} has learned for ${childData.progress.streakCount} days in a row — a great habit!`
                            : childData.progress.streakCount === 1
                              ? `${child.name.split(' ')[0]} has started a learning streak. Praise the effort, not just the score.`
                              : `A short 10-minute lesson today would start a new learning streak for ${child.name.split(' ')[0]}.`}
                        </span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-golden-500" aria-hidden="true" />
                        <span>
                          {childData.done.length > 0
                            ? `${childData.done.length} lesson${childData.done.length === 1 ? '' : 's'} completed in ${gradeName(child.gradeId)}${childData.latestLesson ? `, most recently “${childData.latestLesson.lesson.title}”` : ''}.`
                            : 'No lessons completed yet. Open the Learning Hub together and try the first lesson.'}
                        </span>
                      </li>
                      <li className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-golden-500" aria-hidden="true" />
                        <span>
                          {childData.progress.badges.length > 0
                            ? `Badges earned (${childData.progress.badges.length}): ${childData.progress.badges.map((id) => `${BADGE_MAP[id]?.emoji ?? '🏅'} ${BADGE_MAP[id]?.name ?? id}`).join(', ')}.`
                            : 'No badges yet — the first lesson unlocks “First Steps”.'}
                        </span>
                      </li>
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href="/learning-hub" className={buttonClass('primary', 'sm')}>
                        <BookOpen className="h-4 w-4" aria-hidden="true" /> Learning Hub
                      </Link>
                      <Link href="/quizzes" className={buttonClass('secondary', 'sm')}>
                        Quizzes
                      </Link>
                    </div>
                  </Card>

                  {/* Announcements */}
                  <Card className="p-5">
                    <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
                      <Megaphone className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> Announcements
                    </h2>
                    {announcements.length === 0 ? (
                      <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">No announcements right now.</p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {announcements.map((item) => (
                          <li key={item.id} className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                            <p className="text-sm font-bold text-fg">{item.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p>
                            <p className="mt-1.5 text-[11px] font-semibold text-muted/80">
                              {getUser(item.createdBy)?.name ?? 'Administrator'} • {relativeTime(item.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>

                  <Alert tone="info" title="Talking about results" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
                    Quiz scores are practice, not official assessments. Ask what your child found tricky and what helped — the explanations in each quiz are a good place to start.
                  </Alert>

                  <Alert tone="warning" title="Privacy reminder" icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}>
                    Only link learners you are the parent or guardian of. In this demo, links are stored in this browser. Your child is notified when you link to their account and can tell their teacher if a link is unexpected.
                  </Alert>
                </div>
              </div>
            </>
          ) : null}
        </>
      )}

      <div className="mt-8 rounded-2xl border border-line bg-surface-2/40 p-4 text-xs leading-relaxed text-muted">
        <span className="inline-flex items-center gap-1.5 font-bold text-fg">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" aria-hidden="true" /> Demo notice:
        </span>{' '}
        Progress shown here is stored in this browser&apos;s local storage and includes seeded demo activity for the demo learner and sample classmates. Unlinking does not delete your child&apos;s account or progress.
      </div>
    </div>
  )
}

export default function ParentDashboardPage() {
  return (
    <RoleGate allow={['parent']}>
      <ParentDashboardInner />
    </RoleGate>
  )
}
