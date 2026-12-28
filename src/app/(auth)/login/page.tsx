'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { Eye, EyeOff, Info, RotateCcw, ShieldCheck } from 'lucide-react'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, useApp } from '@/components/app-provider'
import { RoleIcon } from '@/components/role-icon'
import { Alert, Button, Card, Field, Input } from '@/components/ui'
import { ROLE_HOME, ROLE_LABELS } from '@/lib/badges'
import type { Role } from '@/lib/types'

function LoginForm() {
  const { user, ready, login, demoLogin, resetDemoData } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextParam = searchParams.get('next')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [resetting, setResetting] = useState(false)

  const safeNext = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : null

  useEffect(() => {
    if (ready && user) router.replace(safeNext ?? ROLE_HOME[user.role])
  }, [ready, user, router, safeNext])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy('form')
    const result = await login(email, password)
    setBusy(null)
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.')
      return
    }
    router.replace(safeNext ?? ROLE_HOME[result.user?.role ?? 'student'])
  }

  async function handleDemo(role: Role) {
    setError('')
    setBusy(role)
    const result = await demoLogin(role)
    setBusy(null)
    if (!result.ok) {
      setError(result.error ?? 'Demo account unavailable.')
      return
    }
    router.replace(ROLE_HOME[role])
  }

  async function handleReset() {
    setResetting(true)
    setError('')
    await resetDemoData()
    setResetting(false)
    setPassword('')
    setEmail('')
  }

  return (
    <div className="animate-fade-up">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">Welcome back</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg">Log in to Elimu KE</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Use your account, or pick a demo role below to explore the platform instantly.
      </p>

      <Card className="mt-6 p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Demo mode: accounts are saved only in this browser. All demo accounts use the password <strong>{DEMO_PASSWORD}</strong>.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Email address" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>
          <Field label="Password" htmlFor="login-password">
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pr-11"
                required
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
          </Field>
          {error ? (
            <Alert tone="danger" title="Could not sign in">
              <span role="alert">{error}</span>
            </Alert>
          ) : null}
          <Button type="submit" size="lg" loading={busy === 'form'} className="w-full">
            Log in
          </Button>
        </form>
      </Card>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-fg">One-click demo accounts</h2>
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-forest-700 disabled:opacity-50 dark:hover:text-forest-300"
            title="Restore the demo data if you changed or forgot the demo passwords"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} aria-hidden="true" />
            {resetting ? 'Resetting…' : 'Reset demo data'}
          </button>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.role}
              type="button"
              disabled={busy !== null}
              onClick={() => handleDemo(account.role)}
              className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-all hover:border-forest-400 hover:shadow-md disabled:opacity-60"
            >
              <RoleIcon role={account.role} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-fg">{ROLE_LABELS[account.role]}</span>
                <span className="block truncate text-xs text-muted">{account.name} • {account.blurb}</span>
              </span>
              <span className="text-xs font-bold text-forest-700 opacity-0 transition-opacity group-hover:opacity-100 dark:text-forest-300">
                {busy === account.role ? '…' : 'Open →'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New to Elimu KE?{' '}
        <Link href="/register" className="font-bold text-forest-700 hover:underline dark:text-forest-300">
          Create a free account
        </Link>
      </p>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Passwords are hashed before being stored on this device.
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-8 w-40" />}>
      <LoginForm />
    </Suspense>
  )
}
