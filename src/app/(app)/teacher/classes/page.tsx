'use client'

import Link from 'next/link'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Plus,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Avatar, Badge, Button, Card, EmptyState, Field, Input, Modal, ProgressBar, Select, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { GRADES, LEVELS, gradeName, levelFromXp } from '@/lib/curriculum'
import { QUIZZES } from '@/lib/quizzes'
import type { SchoolClass } from '@/lib/types'
import { cn } from '@/lib/utils'

function defaultDueDate(): string {
  const date = new Date(Date.now() + 7 * 86_400_000)
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

function TeacherClassesInner() {
  const {
    user,
    myClasses,
    db,
    progressFor,
    getUser,
    createClass,
    removeClass,
    addStudentToClass,
    removeStudentFromClass,
    createAssignment,
    deleteAssignment,
  } = useApp()
  const { toast } = useToast()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const activeClass: SchoolClass | undefined = myClasses.find((item) => item.id === selectedId) ?? myClasses[0]

  /* create class */
  const [className, setClassName] = useState('')
  const [classGrade, setClassGrade] = useState('g7')
  const [classError, setClassError] = useState('')

  /* add learner */
  const [learnerEmail, setLearnerEmail] = useState('')
  const [learnerError, setLearnerError] = useState('')

  /* assignment */
  const [assignTitle, setAssignTitle] = useState('')
  const [assignQuiz, setAssignQuiz] = useState(QUIZZES[0]?.id ?? '')
  const [assignDue, setAssignDue] = useState(defaultDueDate())
  const [assignInstructions, setAssignInstructions] = useState('')
  const [assignError, setAssignError] = useState('')

  /* remove class confirm */
  const [removeTarget, setRemoveTarget] = useState<SchoolClass | null>(null)

  const classAssignments = useMemo(
    () =>
      activeClass
        ? db.assignments
            .filter((item) => item.classId === activeClass.id)
            .slice()
            .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1))
        : [],
    [activeClass, db.assignments],
  )

  const learners = useMemo(() => {
    if (!activeClass) return []
    return activeClass.studentIds
      .map((id) => getUser(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((profile) => ({ profile, progress: progressFor(profile.id) }))
  }, [activeClass, getUser, progressFor])

  const quizOptions = useMemo(() => {
    if (!activeClass) return QUIZZES
    const sameGrade = QUIZZES.filter((quiz) => quiz.gradeId === activeClass.gradeId)
    const rest = QUIZZES.filter((quiz) => quiz.gradeId !== activeClass.gradeId)
    return [...sameGrade, ...rest]
  }, [activeClass])

  if (!user) return null

  function handleCreateClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setClassError('')
    const result = createClass(className, classGrade)
    if (!result.ok) {
      setClassError(result.error ?? 'Could not create the class.')
      return
    }
    setClassName('')
    if (result.id) setSelectedId(result.id)
    toast({ title: 'Class created', description: 'Now add learners using the email they registered with.', tone: 'success' })
  }

  function handleAddLearner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeClass) return
    setLearnerError('')
    const result = addStudentToClass(activeClass.id, learnerEmail)
    if (!result.ok) {
      setLearnerError(result.error ?? 'Could not add the learner.')
      return
    }
    setLearnerEmail('')
    toast({ title: 'Learner added to class', description: 'They have been notified and will see class assignments on their dashboard.', tone: 'success' })
  }

  function handleCreateAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeClass) return
    setAssignError('')
    if (!assignDue) {
      setAssignError('Choose a due date.')
      return
    }
    const due = new Date(`${assignDue}T23:59:00`)
    if (Number.isNaN(due.getTime())) {
      setAssignError('Enter a valid due date.')
      return
    }
    const result = createAssignment({
      classId: activeClass.id,
      quizId: assignQuiz,
      title: assignTitle,
      instructions: assignInstructions,
      dueDate: due.toISOString(),
    })
    if (!result.ok) {
      setAssignError(result.error ?? 'Could not create the assignment.')
      return
    }
    setAssignTitle('')
    setAssignInstructions('')
    toast({
      title: 'Assignment created',
      description:
        activeClass.studentIds.length > 0
          ? `${activeClass.studentIds.length} learner${activeClass.studentIds.length === 1 ? '' : 's'} notified.`
          : 'Add learners to the class so they can receive it.',
      tone: 'success',
    })
  }

  function confirmRemoveClass() {
    if (!removeTarget) return
    removeClass(removeTarget.id)
    if (selectedId === removeTarget.id) setSelectedId(null)
    setRemoveTarget(null)
    toast({ title: 'Class removed', description: 'Its assignments were removed too.', tone: 'info' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Teacher • Classes & Assignments"
        title="Your classes, learners and assignments"
        description="Create a class, add learners with their account email, and set quiz assignments with due dates. Learners receive a notification and see assignments on their dashboard."
        crumbs={[{ label: 'Teacher Dashboard', href: '/teacher' }, { label: 'Classes & Assignments' }]}
      />

      <div className="grid gap-5 lg:grid-cols-[300px_1fr] lg:items-start">
        {/* Left: class list + create */}
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <GraduationCap className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> My classes
            </h2>
            {myClasses.length === 0 ? (
              <p className="mt-3 text-sm text-muted">You have no classes yet. Create one below.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {myClasses.map((cls) => {
                  const active = activeClass?.id === cls.id
                  return (
                    <li key={cls.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(cls.id)
                          setLearnerError('')
                          setAssignError('')
                        }}
                        aria-pressed={active}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors',
                          active
                            ? 'border-forest-600 bg-forest-50 dark:border-forest-400 dark:bg-forest-900/40'
                            : 'border-line bg-surface hover:border-forest-300',
                        )}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-xs font-bold text-white dark:bg-forest-500 dark:text-forest-950">
                          {cls.studentIds.length}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-fg">{cls.name}</span>
                          <span className="block text-xs text-muted">
                            {gradeName(cls.gradeId)} • {cls.studentIds.length} learner{cls.studentIds.length === 1 ? '' : 's'}
                          </span>
                        </span>
                        {cls.isSample ? <Badge tone="neutral">Sample</Badge> : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <Plus className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Create a class
            </h2>
            <form onSubmit={handleCreateClass} className="mt-3 space-y-3">
              <Field label="Class name" htmlFor="class-name" required>
                <Input
                  id="class-name"
                  value={className}
                  onChange={(event) => setClassName(event.target.value)}
                  placeholder="e.g. Grade 8 North"
                  maxLength={60}
                />
              </Field>
              <Field label="Grade" htmlFor="class-grade" required>
                <Select id="class-grade" value={classGrade} onChange={(event) => setClassGrade(event.target.value)}>
                  {LEVELS.map((level) => (
                    <optgroup key={level.id} label={level.name}>
                      {GRADES.filter((grade) => grade.levelId === level.id).map((grade) => (
                        <option key={grade.id} value={grade.id}>
                          {grade.name} — {grade.longName}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </Field>
              {classError ? (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">
                  {classError}
                </p>
              ) : null}
              <Button type="submit" className="w-full" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
                Create class
              </Button>
            </form>
          </Card>
        </div>

        {/* Right: active class detail */}
        <div className="min-w-0 space-y-5">
          {!activeClass ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="Create a class to get started"
              description="Use the form on the left to create your first class. A sample Grade 7 class is normally pre-loaded for the demo teacher account."
            />
          ) : (
            <>
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold tracking-tight text-fg">{activeClass.name}</h2>
                      {activeClass.isSample ? <Badge tone="neutral">Sample class</Badge> : <Badge tone="success">Your class</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {gradeName(activeClass.gradeId)} • {learners.length} learner{learners.length === 1 ? '' : 's'} • {classAssignments.length} assignment{classAssignments.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                    onClick={() => setRemoveTarget(activeClass)}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    Remove class
                  </Button>
                </div>
                {activeClass.isSample ? (
                  <p className="mt-3 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs leading-relaxed text-sky-900 dark:bg-sky-900/40 dark:text-sky-100">
                    This sample class contains demo learners so you can explore the teacher tools immediately. Sample learners can be removed from the class like any other learner, but their demo accounts cannot be edited in User Management.
                  </p>
                ) : null}
              </Card>

              {/* Learners */}
              <Card className="p-5 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                  <Users className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Learners in this class
                </h3>
                <form onSubmit={handleAddLearner} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <div className="flex-1">
                    <label htmlFor="learner-email" className="sr-only">
                      Learner email
                    </label>
                    <Input
                      id="learner-email"
                      type="email"
                      value={learnerEmail}
                      onChange={(event) => setLearnerEmail(event.target.value)}
                      placeholder="Learner's registered email, e.g. student@demo.elimu.ke"
                      autoComplete="off"
                    />
                  </div>
                  <Button type="submit" leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}>
                    Add learner
                  </Button>
                </form>
                {learnerError ? (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {learnerError}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-muted">
                    Learners must register first. Try the demo learner <strong className="text-fg">student@demo.elimu.ke</strong>, or add a new learner you registered on this device.
                  </p>
                )}

                {learners.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">
                    No learners in this class yet. Add a learner by email above.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {learners.map(({ profile, progress }) => {
                      const level = levelFromXp(progress.xp)
                      const best = progress.attempts.reduce((max, attempt) => Math.max(max, attempt.scorePct), 0)
                      return (
                        <li key={profile.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface-2/30 p-3.5">
                          <Avatar name={profile.name} className="h-10 w-10" accent={progress.xp > 0 ? 'forest' : 'teal'} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-fg">{profile.name}</p>
                              {profile.isSample ? <Badge tone="neutral">Sample</Badge> : <Badge tone="success">Registered</Badge>}
                              {!profile.active ? <Badge tone="danger">Inactive</Badge> : null}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted">{profile.email}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                              <span className="font-semibold text-fg">Level {level.level}</span>
                              <span>{progress.xp} XP</span>
                              <span>{progress.completedLessons.length} lesson{progress.completedLessons.length === 1 ? '' : 's'}</span>
                              <span>{progress.attempts.length} quiz attempt{progress.attempts.length === 1 ? '' : 's'}</span>
                              <span>{best > 0 ? `Best ${best}%` : 'No quiz yet'}</span>
                            </div>
                            <ProgressBar value={level.intoLevel} max={level.span} tone="forest" size="sm" className="mt-2 max-w-xs" label={`${profile.name} level progress`} />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              removeStudentFromClass(activeClass.id, profile.id)
                              toast({ title: 'Learner removed from class', description: `${profile.name} can no longer see assignments for ${activeClass.name}.`, tone: 'info' })
                            }}
                            className={buttonClass('ghost', 'sm', '!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30')}
                            aria-label={`Remove ${profile.name} from ${activeClass.name}`}
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>

              {/* Assignments */}
              <Card className="p-5 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
                  <CalendarDays className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" /> Assignments
                </h3>
                <p className="mt-1 text-sm text-muted">Pick a quiz, give the assignment a title and a due date. Every learner in the class gets a notification.</p>

                <form onSubmit={handleCreateAssignment} className="mt-4 space-y-4 rounded-2xl border border-line bg-surface-2/30 p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Assignment title" htmlFor="assign-title" required>
                      <Input
                        id="assign-title"
                        value={assignTitle}
                        onChange={(event) => setAssignTitle(event.target.value)}
                        placeholder="e.g. Fractions revision quiz"
                        maxLength={80}
                      />
                    </Field>
                    <Field label="Due date" htmlFor="assign-due" required>
                      <Input id="assign-due" type="date" value={assignDue} onChange={(event) => setAssignDue(event.target.value)} />
                    </Field>
                  </div>
                  <Field label="Quiz" htmlFor="assign-quiz" required hint="Quizzes for this class's grade are listed first.">
                    <Select id="assign-quiz" value={assignQuiz} onChange={(event) => setAssignQuiz(event.target.value)}>
                      {quizOptions.map((quiz) => (
                        <option key={quiz.id} value={quiz.id}>
                          {quiz.title} — {gradeName(quiz.gradeId)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Instructions for learners" htmlFor="assign-instructions">
                    <Textarea
                      id="assign-instructions"
                      value={assignInstructions}
                      onChange={(event) => setAssignInstructions(event.target.value)}
                      placeholder="e.g. Re-read the fractions lesson, then complete the quiz before Friday."
                      className="min-h-[80px]"
                    />
                  </Field>
                  {assignError ? (
                    <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">
                      {assignError}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
                      Set assignment
                    </Button>
                    <span className="text-xs text-muted">
                      {activeClass.studentIds.length === 0
                        ? 'No learners in the class yet — the assignment will be saved and visible once you add learners.'
                        : `${activeClass.studentIds.length} learner${activeClass.studentIds.length === 1 ? '' : 's'} will be notified.`}
                    </span>
                  </div>
                </form>

                {classAssignments.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-surface-2/60 px-3.5 py-4 text-sm text-muted">No assignments for this class yet.</p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {classAssignments.map((assignment) => {
                      const quiz = QUIZZES.find((item) => item.id === assignment.quizId)
                      const due = new Date(assignment.dueDate)
                      const overdue = due.getTime() < Date.now()
                      const doneCount = activeClass.studentIds.filter((id) =>
                        progressFor(id).attempts.some((attempt) => attempt.quizId === assignment.quizId && attempt.completedAt >= assignment.createdAt),
                      ).length
                      return (
                        <li key={assignment.id} className="rounded-2xl border border-line bg-surface p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-fg">{assignment.title}</p>
                              <p className="mt-0.5 text-xs text-muted">
                                {quiz?.title ?? 'Quiz'} •{' '}
                                <span className={overdue ? 'font-semibold text-rose-600 dark:text-rose-300' : 'font-semibold text-fg'}>
                                  {overdue ? 'Was due ' : 'Due '}
                                  {due.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                              </p>
                              {assignment.instructions ? <p className="mt-1.5 text-xs leading-relaxed text-muted">{assignment.instructions}</p> : null}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="!text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                              onClick={() => {
                                deleteAssignment(assignment.id)
                                toast({ title: 'Assignment deleted', tone: 'info' })
                              }}
                              leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            >
                              Delete
                            </Button>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                            <span className="text-xs font-semibold text-muted">
                              {doneCount}/{activeClass.studentIds.length} learners attempted
                            </span>
                            <ProgressBar value={doneCount} max={Math.max(activeClass.studentIds.length, 1)} tone="forest" size="sm" className="flex-1" label="Completion" />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>

              <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
                <p className="text-sm text-muted">
                  Want to give your class extra notes? Share a study guide with the Digital Library.
                </p>
                <Link href="/teacher/resources" className={buttonClass('secondary', 'sm')}>
                  Share a resource <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Card>
            </>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={removeTarget ? `Remove “${removeTarget.name}”?` : 'Remove class'}
        description="The class and all its assignments will be deleted. Learners keep their own accounts and progress, and you can add them to another class later."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>
              Keep class
            </Button>
            <Button variant="danger" onClick={confirmRemoveClass} leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
              Remove class
            </Button>
          </>
        }
      >
        {removeTarget?.isSample ? (
          <p className="rounded-xl bg-amber-50 px-3.5 py-3 text-sm leading-relaxed text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
            This is the built-in sample class. If you remove it, reset demo data from Settings to bring it back.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            {removeTarget?.studentIds.length ?? 0} learner{(removeTarget?.studentIds.length ?? 0) === 1 ? '' : 's'} will be removed from this class.
          </p>
        )}
      </Modal>
    </div>
  )
}

export default function TeacherClassesPage() {
  return (
    <RoleGate allow={['teacher']}>
      <TeacherClassesInner />
    </RoleGate>
  )
}
