'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Database, Download, Globe, Info, LogOut, Moon, Palette, RotateCcw, Save, ShieldCheck, Sun, UserRound } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleIcon } from '@/components/role-icon'
import { Alert, Badge, Button, Card, Field, Input, Modal, Select, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ROLE_HOME, ROLE_LABELS } from '@/lib/badges'
import { GRADES, LEVELS, gradeName } from '@/lib/curriculum'
import type { ThemeMode } from '@/components/app-provider'
import { cn } from '@/lib/utils'

const THEME_OPTIONS: { id: ThemeMode; label: string; description: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', description: 'Bright cream background, ideal in sunny classrooms.', icon: Sun },
  { id: 'dark', label: 'Dark', description: 'Low-glare dark background for evening study.', icon: Moon },
  { id: 'system', label: 'Match device', description: 'Follows your phone or computer setting automatically.', icon: Palette },
]

export default function SettingsPage() {
  const { user, updateProfile, theme, setTheme, resolvedTheme, toggleTheme, resetDemoData, logout, progress } = useApp()
  const { toast } = useToast()
  const router = useRouter()
  const [name, setName] = useState(user?.name ?? '')
  const [school, setSchool] = useState(user?.school ?? '')
  const [gradeId, setGradeId] = useState(user?.gradeId ?? 'g7')
  const [error, setError] = useState('')
  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)

  if (!user) return null

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }
    const result = updateProfile({
      name,
      school,
      ...(user?.role === 'student' ? { gradeId } : {}),
    })
    if (!result.ok) {
      setError(result.error ?? 'Could not save your profile.')
      return
    }
    toast({ title: 'Profile updated', description: 'Your changes have been saved on this device.', tone: 'success' })
  }

  function handleExport() {
    if (!user) return
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Elimu KE local progress export. Does not include passwords or other users\' data.',
      profile: user,
      progress,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `elimu-ke-progress-${user.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast({ title: 'Progress exported', description: 'Check your downloads folder for the JSON file.', tone: 'success' })
  }

  async function handleReset() {
    setResetting(true)
    await resetDemoData()
    setResetting(false)
    setResetOpen(false)
    router.push('/login')
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Settings"
        title="Your account and preferences"
        description="Update your profile, choose how Elimu KE looks, and manage the data stored on this device."
        crumbs={[{ label: 'Settings' }]}
      />

      <div className="space-y-5">
        {/* Profile */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <RoleIcon role={user.role} className="h-11 w-11" />
              <div>
                <h2 className="font-display text-lg font-semibold text-fg">Profile</h2>
                <p className="text-xs text-muted">{ROLE_LABELS[user.role]} account</p>
              </div>
            </div>
            <Badge tone="neutral">{user.email}</Badge>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <Field label="Full name" htmlFor="settings-name" required>
              <Input id="settings-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
            </Field>
            <Field label="Email address" htmlFor="settings-email" hint="Email addresses cannot be changed in demo mode.">
              <Input id="settings-email" value={user.email} disabled readOnly />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="School or organisation" htmlFor="settings-school">
                <Input id="settings-school" value={school} onChange={(event) => setSchool(event.target.value)} placeholder="e.g. Uhuru Junior School" />
              </Field>
              {user.role === 'student' ? (
                <Field label="Grade" htmlFor="settings-grade" hint="Changes which lessons and quizzes are highlighted for you.">
                  <Select id="settings-grade" value={gradeId} onChange={(event) => setGradeId(event.target.value)}>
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
            </div>
            {error ? (
              <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-300">{error}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}>
                Save changes
              </Button>
              <span className="text-xs text-muted">
                {user.role === 'student' ? `Current grade: ${gradeName(user.gradeId)}` : 'Your role is managed by an administrator.'}
              </span>
            </div>
          </form>
        </Card>

        {/* Appearance */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-fg">Appearance</h2>
          </div>
          <p className="mt-1 text-sm text-muted">Choose a theme. Your preference is saved on this device and applied instantly.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme">
            {THEME_OPTIONS.map((option) => {
              const active = theme === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTheme(option.id)}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-all',
                    active ? 'border-forest-600 bg-forest-50 dark:border-forest-400 dark:bg-forest-900/50' : 'border-line bg-surface hover:border-forest-300',
                  )}
                >
                  <option.icon className="h-5 w-5 text-forest-700 dark:text-forest-300" aria-hidden="true" />
                  <span className="text-sm font-bold text-fg">{option.label}</span>
                  <span className="text-xs leading-relaxed text-muted">{option.description}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <Info className="h-3.5 w-3.5" aria-hidden="true" /> Currently showing the <strong className="text-fg">{resolvedTheme}</strong> theme.{' '}
            <button type="button" onClick={toggleTheme} className="font-bold text-forest-700 underline dark:text-forest-300">Quick toggle</button>
          </p>
        </Card>

        {/* Data & privacy */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-fg">Data &amp; privacy</h2>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            <div className="flex gap-3 rounded-2xl bg-surface-2/60 p-4">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              <div>
                <p className="font-bold text-fg">Demo mode stores data in this browser only</p>
                <p className="mt-1">
                  Your account, progress and any classes you create are saved in this browser&apos;s local storage. They are not uploaded to a server and are not visible on other devices. Clearing browser data will erase them. In a production deployment this layer is replaced with secure server-side accounts and role-based access control.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl bg-surface-2/60 p-4">
              <Globe className="mt-0.5 h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              <div>
                <p className="font-bold text-fg">Privacy principles</p>
                <p className="mt-1">
                  We collect only what a learning platform needs, do not use advertising trackers, and design for children&apos;s safety in line with the spirit of Kenya&apos;s Data Protection Act (2019). Passwords are hashed with PBKDF2-SHA256 before storage.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleExport} leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}>
              Export my progress (JSON)
            </Button>
            <Link href={ROLE_HOME[user.role]} className={buttonClass('ghost', 'md')}>
              Back to dashboard
            </Link>
          </div>
        </Card>

        {/* Account actions */}
        <Card className="border-rose-200 p-5 dark:border-rose-900/60 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-fg">Account actions</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-fg">
                <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">Sign out on this device. Your saved progress stays in this browser.</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  logout()
                  router.push('/')
                }}
              >
                Sign out
              </Button>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/60 dark:bg-rose-950/20">
              <p className="flex items-center gap-2 text-sm font-bold text-fg">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset demo data
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Restores the original demo accounts, sample classmates, library and curriculum. All accounts you created and all progress on this device will be erased.
              </p>
              <Button variant="danger" size="sm" className="mt-3" onClick={() => setResetOpen(true)}>
                Reset everything…
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all demo data?"
        description="This cannot be undone. Every account, class, assignment, resource and progress record stored on this device will be replaced with the original demo data, and you will be signed out."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)} disabled={resetting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset} loading={resetting}>
              Yes, reset everything
            </Button>
          </>
        }
      >
        <Alert tone="warning" title="What will be erased">
          <ul className="list-disc space-y-1 pl-4">
            <li>Accounts you registered on this device</li>
            <li>Your lessons, quiz attempts, XP, badges and bookmarks</li>
            <li>Classes, assignments, shared resources and announcements you created</li>
          </ul>
        </Alert>
      </Modal>
    </div>
  )
}
