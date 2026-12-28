'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  FileText,
  GraduationCap,
  Megaphone,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Avatar, Badge, Card, EmptyState, ProgressBar, StatCard, buttonClass } from '@/components/ui'
import { gradeName } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import { getQuizById } from '@/lib/quizzes'
import { greeting } from '@/lib/utils'

function TeacherDashboardInner() {
  const { user, myClasses, db, progressFor, getUser } = useApp()

  const myClassIds = useMemo(() => new Set(myClasses.map((item) => item.id)), [myClasses])
  const learnerIds = useMemo(() => {
    const ids = new Set<string>()
    for (const cls of myClasses) for (const id of cls.studentIds) ids.add(id)
    return Array.from(ids)
  }, [myClasses])

  const myAssignments = useMemo(
    () =>
      db.assignments
        .filter((assignment) => myClassIds.has(assignment.classId))
        .slice()
        .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1)),
    [db.assignments, myClassIds],
  )

  const myResources = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.submittedBy === user?.id)
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [db.resources, user?.id],
  )
  const pendingResources = myResources.filter((resource) => resource.status === 'pending')
  const rejectedResources = myResources.filter((resource) => resource.status === 'rejected')
  const publishedResources = myResources.filter((resource) => resource.status === 'published')

  const recentActivity = useMemo(() => {
    const rows = learnerIds.flatMap((learnerId) => {
      const learner = getUser(learnerId)
      if (!learner) return []
      return progressFor(learnerId)
        .attempts.slice()
        .sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1))
        .slice(0, 3)
        .map((attempt) => ({ learner, attempt }))
    })
    return rows.sort((a, b) => (a.attempt.completedAt < b.attempt.completedAt ? 1 : -1)).slice(0, 6)
  }, [getUser, learnerIds, progressFor])

  const averageScore = useMemo(() => {
    const scores: number[] = []
    for (const id of learnerIds) {
      for (const attempt of progressFor(id).attempts) scores.push(attempt.scorePct)
    }
    return scores.length === 0 ? null : Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
  }, [learnerIds, progressFor])

  const announcements = useMemo(
    () =>
      db.announcements
        .filter((item) => item.audience === 'all' || item.audience === 'teacher')
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 2),
    [db.announcements],
  )

  if (!user) return null

  return (
    <div>
      <PageHeader
        eyebrow="Teacher Dashboard"
        title={`${greeting()}, ${user.name.split(' ').slice(-1)[0] ?? 'Teacher'}`}
        description="Manage your classes and assignments, track learner progress at a glance, and share resources with the wider library."
        crumbs={[{ label: 'Teacher Dashboard' }]}
        actions={
          <>
            <Link href="/teacher/resources" className={buttonClass('secondary', 'md')}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Share a resource
            </Link>
            <Link href="/teacher/classes" className={buttonClass('primary', 'md')}>
              <Users className="h-4 w-4" aria-hidden="true" /> Manage classes
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My classes" value={myClasses.length} hint={`${learnerIds.length} learner${learnerIds.length === 1 ? '' : 's'} across your classes`} icon={<Users className="h-5 w-5" aria-hidden="true" />} accent="forest" />
        <StatCard label="Assignments" value={myAssignments.length} hint="Quizzes set for your classes" icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />} accent="sky" />
        <StatCard label="Class average" value={averageScore === null ? '—' : `${averageScore}%`} hint={averageScore === null ? 'No quiz attempts by your learners yet' : 'Across all learner quiz attempts'} icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />} accent="violet" />
        <StatCard label="My shared resources" value={myResources.length} hint={`${publishedResources.length} published • ${pendingResources.length} pending review`} icon={<FileText className="h-5 w-5" aria-hidden="true" />} accent="golden" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-5">
          {/* Classes */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                  <GraduationCap className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Your classes
                </h2>
                <p className="mt-0.5 text-xs text-muted">Open a class to add learners and set assignments.</p>
              </div>
              <Link href="/teacher/classes" className={buttonClass('secondary', 'sm')}>
                Manage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {myClasses.length === 0 ? (
              <EmptyState
                className="mt-4"
                icon={<Users className="h-6 w-6" />}
                title="You have no classes yet"
                description="Create a class for your grade, then add learners using the email they registered with."
                action={
                  <Link href="/teacher/classes" className={buttonClass('primary', 'md')}>
                    Create your first class
                  </Link>
                }
              />
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {myClasses.map((cls) => {
                  const classAssignments = myAssignments.filter((item) => item.classId === cls.id)
                  const classScores: number[] = []
                  for (const id of cls.studentIds) for (const attempt of progressFor(id).attempts) classScores.push(attempt.scorePct)
                  const avg = classScores.length === 0 ? null : Math.round(classScores.reduce((sum, value) => sum + value, 0) / classScores.length)
                  return (
                    <Link
                      key={cls.id}
                      href="/teacher/classes"
                      className="group rounded-2xl border border-line bg-surface-2/30 p-4 transition-all hover:border-forest-300 hover:bg-surface-2/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-fg">{cls.name}</p>
                          <p className="mt-0.5 text-xs text-muted">{gradeName(cls.gradeId)}</p>
                        </div>
                        {cls.isSample ? <Badge tone="neutral">Sample</Badge> : <Badge tone="success">Active</Badge>}
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-surface px-1.5 py-2">
                          <p className="font-display text-base font-bold leading-none text-fg">{cls.studentIds.length}</p>
                          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Learners</p>
                        </div>
                        <div className="rounded-lg bg-surface px-1.5 py-2">
                          <p className="font-display text-base font-bold leading-none text-fg">{classAssignments.length}</p>
                          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Tasks</p>
                        </div>
                        <div className="rounded-lg bg-surface px-1.5 py-2">
                          <p className="font-display text-base font-bold leading-none text-fg">{avg === null ? '—' : `${avg}%`}</p>
                          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">Avg score</p>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Assignments */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                  <CalendarDays className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Assignments across your classes
                </h2>
                <p className="mt-0.5 text-xs text-muted">Learners see these on their dashboard and receive a notification.</p>
              </div>
              <Link href="/teacher/classes" className={buttonClass('secondary', 'sm')}>
                Set assignment <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {myAssignments.length === 0 ? (
              <p className="mt-4 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">No assignments yet. Open a class to set your first quiz assignment.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {myAssignments.slice(0, 5).map((assignment) => {
                  const cls = myClasses.find((item) => item.id === assignment.classId)
                  const quiz = getQuizById(assignment.quizId)
                  const due = new Date(assignment.dueDate)
                  const overdue = due.getTime() < Date.now()
                  const completedCount = (cls?.studentIds ?? []).filter((id) =>
                    progressFor(id).attempts.some((attempt) => attempt.quizId === assignment.quizId && attempt.completedAt >= assignment.createdAt),
                  ).length
                  return (
                    <li key={assignment.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-2/30 p-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
                        <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-fg">{assignment.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {cls?.name ?? 'Class'} • {quiz?.title ?? 'Quiz'} •{' '}
                          <span className={overdue ? 'font-semibold text-rose-600 dark:text-rose-300' : ''}>
                            {overdue ? 'Due ' : 'Due '}
                            {due.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {completedCount} of {cls?.studentIds.length ?? 0} learners have attempted
                        </p>
                        <ProgressBar value={completedCount} max={Math.max(cls?.studentIds.length ?? 0, 1)} tone="sky" size="sm" className="mt-1.5" label="Learner completion" />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          {/* Pending resources */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <FileText className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Shared resources
              </h2>
              <Link href="/teacher/resources" className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                Open
              </Link>
            </div>
            {myResources.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">
                You have not shared a resource yet. Submit a study guide for administrator review.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {myResources.slice(0, 4).map((resource) => (
                  <li key={resource.id} className="flex items-start gap-2.5">
                    <span
                      className={
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ' +
                        (resource.status === 'published'
                          ? 'bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200'
                          : resource.status === 'pending'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-200'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200')
                      }
                    >
                      {resource.status === 'published' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : resource.status === 'pending' ? (
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-fg">{resource.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {resource.status === 'published' ? 'Published to the library' : resource.status === 'pending' ? 'Awaiting administrator review' : 'Changes requested'}
                        {' • '}
                        {relativeTime(resource.createdAt)}
                      </p>
                      {resource.status === 'rejected' && resource.reviewNote ? (
                        <p className="mt-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs leading-relaxed text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                          Reviewer: {resource.reviewNote}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {rejectedResources.length > 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {rejectedResources.length} submission{rejectedResources.length === 1 ? '' : 's'} need changes. Read the reviewer note, then submit an improved version.
              </p>
            ) : null}
          </Card>

          {/* Recent activity */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <BookOpenCheck className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Recent learner activity
              </h2>
            </div>
            {recentActivity.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">No quiz attempts from your learners yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {recentActivity.map(({ learner, attempt }) => {
                  const quiz = getQuizById(attempt.quizId)
                  return (
                    <li key={attempt.id} className="flex items-start gap-2.5">
                      <Avatar name={learner.name} className="h-8 w-8 text-[11px]" accent={attempt.scorePct >= 80 ? 'forest' : attempt.scorePct >= 60 ? 'golden' : 'rose'} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-snug text-fg">
                          <span className="font-bold">{learner.name}</span> scored <span className="font-bold">{attempt.scorePct}%</span> in {quiz?.title ?? 'a quiz'}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-muted">
                          {relativeTime(attempt.completedAt)}
                          {attempt.isRevision ? ' • revision practice' : ''}
                          {learner.isSample ? ' • sample learner' : ''}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          {/* Announcements */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
              <Megaphone className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> Staff announcements
            </h2>
            {announcements.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">No announcements for teachers right now.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {announcements.map((item) => (
                  <li key={item.id} className="rounded-xl border border-line bg-surface-2/40 p-3">
                    <p className="text-sm font-bold text-fg">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{item.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function TeacherDashboardPage() {
  return (
    <RoleGate allow={['teacher']}>
      <TeacherDashboardInner />
    </RoleGate>
  )
}
