'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Eye, EyeOff, Info, XCircle } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { RoleIcon } from '@/components/role-icon'
import { Alert, Button, Card, Field, Input, Select } from '@/components/ui'
import { ROLE_HOME, ROLE_LABELS } from '@/lib/badges'
import { GRADES, LEVELS } from '@/lib/curriculum'
import type { RegisterInput, Role } from '@/lib/types'

type RegisterRole = RegisterInput['role']

const ROLE_BLURB: Record<RegisterRole, string> = {
  student: 'Learn, practise and track your progress.',
  teacher: 'Manage classes, assignments and resources.',
  parent: 'Follow your child’s learning progress.',
}

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'At least one letter', test: (value: string) => /[A-Za-z]/.test(value) },
  { label: 'At least one number', test: (value: string) => /\d/.test(value) },
]

export default function RegisterPage() {
  const { user, ready, register } = useApp()
  const router = useRouter()
  const [role, setRole] = useState<RegisterRole>('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [gradeId, setGradeId] = useState('g7')
  const [school, setSchool] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (ready && user) router.replace(ROLE_HOME[user.role])
  }, [ready, user, router])

  function validate(): boolean {
    const next: Record<string, string> = {}
    if (name.trim().length < 2) next.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.'
    for (const rule of PASSWORD_RULES) {
      if (!rule.test(password)) {
        next.password = 'Password does not meet the requirements below.'
        break
      }
    }
    if (confirm !== password) next.confirm = 'Passwords do not match.'
    if (role === 'student' && !GRADES.some((grade) => grade.id === gradeId)) next.gradeId = 'Select a grade.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    if (!validate()) return
    setBusy(true)
    const input: RegisterInput = {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      ...(role === 'student' ? { gradeId } : {}),
      ...(school.trim() ? { school: school.trim() } : {}),
    }
    const result = await register(input)
    setBusy(false)
    if (!result.ok) {
      setFormError(result.error ?? 'Could not create your account.')
      return
    }
    router.replace(ROLE_HOME[role])
  }

  return (
    <div className="animate-fade-up">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">Join Elimu KE</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg">Create your free account</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">Choose how you will use the platform. You can complete your profile later in Settings.</p>

      <Card className="mt-6 p-5 sm:p-6">
        <div className="mb-5">
          <p className="mb-2 text-sm font-semibold text-fg" id="role-label">I am a…</p>
          <div role="radiogroup" aria-labelledby="role-label" className="grid grid-cols-3 gap-2">
            {(['student', 'teacher', 'parent'] as RegisterRole[]).map((item) => {
              const active = role === item
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setRole(item)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-2 py-3 text-center transition-all ${
                    active
                      ? 'border-forest-600 bg-forest-50 dark:border-forest-400 dark:bg-forest-900/50'
                      : 'border-line bg-surface hover:border-forest-300'
                  }`}
                >
                  <RoleIcon role={item as Role} className="h-9 w-9" />
                  <span className="text-xs font-bold text-fg">{ROLE_LABELS[item as Role]}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">{ROLE_BLURB[role]}</p>
        </div>

        <div className="mb-5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-relaxed text-sky-900 dark:border-sky-800 dark:bg-sky-900/40 dark:text-sky-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            This demo stores your new account in this browser only. Administrator accounts are created by the platform team, not by self-registration.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="reg-name" error={errors.name} required>
            <Input
              id="reg-name"
              autoComplete="name"
              placeholder="e.g. Amina Otieno"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
          </Field>

          <Field label="Email address" htmlFor="reg-email" error={errors.email} required>
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errors.email)}
            />
          </Field>

          {role === 'student' ? (
            <Field label="Grade" htmlFor="reg-grade" error={errors.gradeId} hint="You will see lessons, quizzes and a dashboard matched to this grade." required>
              <Select id="reg-grade" value={gradeId} onChange={(event) => setGradeId(event.target.value)}>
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
          ) : null}

          <Field label={role === 'student' ? 'School (optional)' : 'School or organisation (optional)'} htmlFor="reg-school">
            <Input
              id="reg-school"
              autoComplete="organization"
              placeholder="e.g. Uhuru Junior School"
              value={school}
              onChange={(event) => setSchool(event.target.value)}
            />
          </Field>

          <Field label="Password" htmlFor="reg-password" error={errors.password} required>
            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pr-11"
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password)
                return (
                  <li key={rule.label} className={`flex items-center gap-1 text-[11px] font-semibold ${passed ? 'text-forest-700 dark:text-forest-300' : 'text-muted'}`}>
                    {passed ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                    {rule.label}
                  </li>
                )
              })}
            </ul>
          </Field>

          <Field label="Confirm password" htmlFor="reg-confirm" error={errors.confirm} required>
            <Input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Type your password again"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              aria-invalid={Boolean(errors.confirm)}
            />
          </Field>

          {formError ? (
            <Alert tone="danger" title="Could not create account">
              <span role="alert">{formError}</span>
            </Alert>
          ) : null}

          <Button type="submit" size="lg" loading={busy} className="w-full">
            Create my account
          </Button>
          <p className="text-center text-xs leading-relaxed text-muted">
            By creating an account you agree to use Elimu KE respectfully and to keep your login details private.
          </p>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-forest-700 hover:underline dark:text-forest-300">
          Log in
        </Link>
      </p>
    </div>
  )
}
