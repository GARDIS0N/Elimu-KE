'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Cloud,
  CreditCard,
  Database,
  FilePlus2,
  FileText,
  FolderCog,
  Globe2,
  GraduationCap,
  Layers,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Alert, Avatar, Badge, Card, ProgressBar, StatCard, buttonClass } from '@/components/ui'
import { ROLE_LABELS } from '@/lib/badges'
import { isPubliclyVisible } from '@/lib/content'
import { GRADES, countLessons, flattenArea, gradeName } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import { QUIZZES } from '@/lib/quizzes'
import type { Role } from '@/lib/types'
import { cn, greeting } from '@/lib/utils'

type AiState = 'checking' | 'ready' | 'unconfigured' | 'unreachable'

function AdminOverviewInner() {
  const { user, db, areas } = useApp()
  const [aiState, setAiState] = useState<AiState>('checking')
  const [generatorState, setGeneratorState] = useState<AiState>('checking')
  const [supabaseState, setSupabaseState] = useState<{
    status: AiState
    host?: string | null
    gradeCount?: number
    sourceCount?: number
  }>({ status: 'checking' })

  useEffect(() => {
    let cancelled = false
    fetch('/api/supabase-status', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as {
          configured?: boolean
          connected?: boolean
          projectHost?: string | null
          gradeCount?: number
          sourceCount?: number
        }
        if (cancelled) return
        if (response.ok && data.connected) {
          setSupabaseState({
            status: 'ready',
            host: data.projectHost,
            gradeCount: data.gradeCount,
            sourceCount: data.sourceCount,
          })
        } else if (data.configured) {
          setSupabaseState({ status: 'unreachable', host: data.projectHost })
        } else {
          setSupabaseState({ status: 'unconfigured' })
        }
      })
      .catch(() => {
        if (!cancelled) setSupabaseState({ status: 'unreachable' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/ai-assistant', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as { configured?: boolean }
        if (cancelled) return
        setAiState(response.ok && data.configured ? 'ready' : 'unconfigured')
      })
      .catch(() => {
        if (!cancelled) setAiState('unreachable')
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/generate-lesson', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as { configured?: boolean }
        if (cancelled) return
        setGeneratorState(response.ok && data.configured ? 'ready' : response.ok ? 'unconfigured' : 'unreachable')
      })
      .catch(() => {
        if (!cancelled) setGeneratorState('unreachable')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const counts = useMemo(() => {
    const byRole: Record<Role, number> = { student: 0, teacher: 0, parent: 0, admin: 0 }
    const activeByRole: Record<Role, number> = { student: 0, teacher: 0, parent: 0, admin: 0 }
    for (const member of db.users) {
      byRole[member.role] += 1
      if (member.active) activeByRole[member.role] += 1
    }
    return { byRole, activeByRole }
  }, [db.users])

  const pendingResources = useMemo(
    () =>
      db.resources
        .filter((resource) => resource.reviewStatus === 'in_review' || resource.reviewStatus === 'ai_draft')
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)),
    [db.resources],
  )
  const generatorPendingCount = pendingResources.filter((resource) => resource.reviewStatus === 'ai_draft').length
  const publishedResources = db.resources.filter((resource) => isPubliclyVisible(resource)).length
  const totalLessons = areas.reduce((sum, area) => sum + countLessons(area), 0)
  const customAreas = db.customAreas.length
  const customStrands = db.customStrands.length

  const recentUsers = useMemo(
    () => db.users.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5),
    [db.users],
  )
  const recentAnnouncements = useMemo(
    () => db.announcements.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 3),
    [db.announcements],
  )

  const levelBreakdown = useMemo(() => {
    return GRADES.map((grade) => {
      const gradeAreas = areas.filter((area) => area.gradeId === grade.id)
      return {
        grade,
        areas: gradeAreas.length,
        lessons: gradeAreas.reduce((sum, area) => sum + flattenArea(area).length, 0),
      }
    }).filter((row) => row.areas > 0)
  }, [areas])

  if (!user) return null

  const integrations = [
    {
      name: 'AI Study Buddy',
      icon: Bot,
      status: aiState === 'ready' ? 'Connected' : aiState === 'checking' ? 'Checking…' : 'Not configured',
      tone: aiState === 'ready' ? 'success' : aiState === 'checking' ? 'neutral' : 'warning',
      detail:
        aiState === 'ready'
          ? 'Server-side OPENAI_API_KEY is set. Chat requests are proxied with rate limiting and child-safe instructions.'
          : 'Set OPENAI_API_KEY (and optionally OPENAI_MODEL / OPENAI_BASE_URL) in the server environment to enable chat. The page shows an honest fallback until then.',
      href: '/ai-assistant',
      linkLabel: 'Open AI Study Buddy',
    },
    {
      name: 'AI Lesson Generator',
      icon: Bot,
      status: generatorState === 'ready' ? 'Connected' : generatorState === 'checking' ? 'Checking…' : 'Not configured',
      tone: generatorState === 'ready' ? 'success' : generatorState === 'checking' ? 'neutral' : 'warning',
      detail:
        generatorState === 'ready'
          ? 'The server has an OpenAI-compatible key, so staff can generate lesson drafts at /admin/content/generate and /teacher/generate. Drafts are validated and must be reviewed before publishing.'
          : 'No AI key is set on the server, so lesson generation is switched off and says so honestly. Staff can still write complete lessons with the structured editor. Set OPENAI_API_KEY to enable drafting.',
      href: '/admin/content/generate',
      linkLabel: 'Open AI Lesson Generator',
    },
    {
      name: 'Kenya Education Cloud (KEC)',
      icon: Cloud,
      status: 'Not connected',
      tone: 'neutral',
      detail: 'No KEC API credentials, embed permission or content agreement is configured. KEC videos, interactive lessons and e-books can only be referenced as link-out records to the original KEC pages — nothing is downloaded or re-hosted.',
      href: '/admin/content/sources',
      linkLabel: 'View source registry',
    },
    {
      name: 'KICD Open Educational Resources',
      icon: Globe2,
      status: 'Link-out / manual only',
      tone: 'neutral',
      detail: 'No automated import from oer.kec.ac.ke exists. Openly licensed KICD OER may be added manually by an administrator with attribution and the KICD OER terms recorded in the licence note.',
      href: '/admin/content/sources',
      linkLabel: 'View OER terms',
    },
    {
      name: 'Licensed publisher content',
      icon: FileText,
      status: 'No agreement on file',
      tone: 'neutral',
      detail: 'Publisher course books and teacher guides can only be hosted after a signed licence or distribution agreement. Until then they are tracked as link-out sources in the registry.',
      href: '/admin/content/sources',
      linkLabel: 'Manage licensed sources',
    },
    {
      name: 'Online payments & M-Pesa',
      icon: CreditCard,
      status: 'Not connected',
      tone: 'neutral',
      detail: 'Plans on the pricing page are illustrative. No payment provider or M-Pesa Daraja integration is configured and no money can be collected.',
      href: '/pricing',
      linkLabel: 'View plans',
    },
    {
      name: 'SMS / WhatsApp notifications',
      icon: MessageSquare,
      status: 'Not connected',
      tone: 'neutral',
      detail: 'Notifications are delivered in-app only. An SMS gateway (e.g. Africa’s Talking) would need to be configured on the server for real text messages.',
      href: '/notifications',
      linkLabel: 'View notifications',
    },
    {
      name: 'Cloud accounts & sync (Supabase)',
      icon: Database,
      status:
        supabaseState.status === 'ready'
          ? 'Connected'
          : supabaseState.status === 'checking'
            ? 'Checking…'
            : supabaseState.status === 'unreachable'
              ? 'Configured (unreachable)'
              : 'Local demo mode',
      tone:
        supabaseState.status === 'ready'
          ? 'success'
          : supabaseState.status === 'checking'
            ? 'neutral'
            : supabaseState.status === 'unreachable'
              ? 'warning'
              : 'info',
      detail:
        supabaseState.status === 'ready'
          ? `Connected to ${supabaseState.host ?? 'Supabase'} (${supabaseState.gradeCount ?? 14} CBC grades & ${supabaseState.sourceCount ?? 6} content sources verified with RLS). Real accounts sync via Supabase Auth + Postgres; one-click demo accounts remain local.`
          : 'Accounts, progress and school data are stored in this browser only. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable cloud auth and Postgres sync.',
      href: '/settings',
      linkLabel: 'Data & privacy settings',
    },
    {
      name: 'Official KICD curriculum import',
      icon: GraduationCap,
      status: 'Manual only',
      tone: 'neutral',
      detail:
        'Built-in curriculum content is original demo material, not official KICD designs. Administrators can add school curriculum manually and reference curriculum designs on content; importing official designs requires permission and a content pipeline.',
      href: '/admin/curriculum',
      linkLabel: 'Curriculum builder',
    },
  ] as const

  const roleRows: { role: Role; accent: 'forest' | 'sky' | 'golden' | 'violet' }[] = [
    { role: 'student', accent: 'forest' },
    { role: 'teacher', accent: 'sky' },
    { role: 'parent', accent: 'golden' },
    { role: 'admin', accent: 'violet' },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Overview"
        title={`${greeting()}, ${user.name.split(' ')[0]}`}
        description="Monitor accounts, review resources before they reach learners, and manage curriculum, content and announcements."
        crumbs={[{ label: 'Admin Overview' }]}
        actions={
          <>
            <Link href="/admin/announcements" className={buttonClass('secondary', 'md')}>
              <Megaphone className="h-4 w-4" aria-hidden="true" /> New announcement
            </Link>
            <Link href="/admin/content/new" className={buttonClass('secondary', 'md')}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" /> Add material
            </Link>
            <Link href="/admin/content/review" className={buttonClass('primary', 'md')}>
              <FileText className="h-4 w-4" aria-hidden="true" /> Review queue{pendingResources.length > 0 ? ` (${pendingResources.length})` : ''}
            </Link>
          </>
        }
      />

      {pendingResources.length > 0 ? (
        <Alert
          tone="warning"
          title={`${pendingResources.length} resource${pendingResources.length === 1 ? '' : 's'} awaiting review`}
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
          className="mb-5"
        >
          Teachers have submitted resources and AI-drafted lessons need a human decision before learners can see them.
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/admin/content/review" className={buttonClass('primary', 'sm')}>
              Open review queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/admin/curriculum" className={buttonClass('secondary', 'sm')}>
              Curriculum &amp; teacher review
            </Link>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Accounts" value={db.users.length} hint={`${db.users.filter((item) => item.active).length} active • ${db.users.filter((item) => item.isSample).length} sample cohort`} icon={<Users className="h-5 w-5" aria-hidden="true" />} accent="forest" />
        <StatCard label="Learners" value={counts.byRole.student} hint={`${counts.byRole.teacher} teachers • ${counts.byRole.parent} parents`} icon={<GraduationCap className="h-5 w-5" aria-hidden="true" />} accent="sky" />
        <StatCard label="Library resources" value={publishedResources} hint={`${pendingResources.length} pending review • ${db.resources.length} total`} icon={<FileText className="h-5 w-5" aria-hidden="true" />} accent="golden" />
        <StatCard label="Curriculum content" value={totalLessons} hint={`${areas.length} learning areas • ${customAreas + customStrands} custom additions`} icon={<Layers className="h-5 w-5" aria-hidden="true" />} accent="violet" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <div className="space-y-5">
          {/* Accounts by role */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                  <Users className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Accounts by role
                </h2>
                <p className="mt-0.5 text-xs text-muted">Active accounts out of all accounts in each role.</p>
              </div>
              <Link href="/admin/users" className={buttonClass('secondary', 'sm')}>
                Manage users <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {roleRows.map(({ role, accent }) => (
                <div key={role} className="rounded-2xl border border-line bg-surface-2/30 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-fg">{ROLE_LABELS[role]}s</p>
                    <span className="font-display text-xl font-bold leading-none text-fg">{counts.byRole[role]}</span>
                  </div>
                  <ProgressBar value={counts.activeByRole[role]} max={Math.max(counts.byRole[role], 1)} tone={accent} size="sm" className="mt-3" label={`${ROLE_LABELS[role]} active accounts`} />
                  <p className="mt-1.5 text-xs text-muted">
                    {counts.activeByRole[role]} active • {counts.byRole[role] - counts.activeByRole[role]} deactivated
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent users */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Newest accounts</h2>
              <Link href="/admin/users" className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                All users
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {recentUsers.map((member) => (
                <li key={member.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Avatar name={member.name} className="h-9 w-9 text-xs" accent={member.role === 'student' ? 'forest' : member.role === 'teacher' ? 'sky' : member.role === 'parent' ? 'golden' : 'violet'} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-fg">{member.name}</p>
                    <p className="truncate text-xs text-muted">{member.email}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {member.isSample ? <Badge tone="neutral" className="hidden sm:inline-flex">Sample</Badge> : null}
                    <Badge tone="outline">{ROLE_LABELS[member.role]}</Badge>
                    {!member.active ? <Badge tone="danger">Inactive</Badge> : null}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Integration honesty panel */}
          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
              <ShieldCheck className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> What is connected right now
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              This build is a local-first demonstration. Below is an honest status of every external integration that a production school rollout would need.
            </p>
            <ul className="mt-4 space-y-3">
              {integrations.map((item) => (
                <li key={item.name} className="rounded-2xl border border-line bg-surface-2/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-bold text-fg">
                      <item.icon className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" /> {item.name}
                    </p>
                    <Badge tone={item.tone === 'warning' ? 'warning' : item.tone === 'success' ? 'success' : 'neutral'} dot>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.detail}</p>
                  <Link href={item.href} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                    {item.linkLabel} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-5">
          {/* Pending review */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <FileText className="h-5 w-5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Review queue
              </h2>
              <Badge tone={pendingResources.length > 0 ? 'warning' : 'success'}>{pendingResources.length} pending</Badge>
            </div>
            {pendingResources.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">
                Nothing waiting for review. When a teacher shares a resource or an AI draft is saved, it appears here and in the Content Studio review queue.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {pendingResources.slice(0, 4).map((resource) => (
                  <li key={resource.id} className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                    <p className="text-sm font-bold text-fg">{resource.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {resource.type} • {resource.reviewStatus === 'ai_draft' ? 'AI draft' : `by ${resource.submittedByName ?? 'Teacher'}`} • {relativeTime(resource.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {generatorPendingCount > 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {generatorPendingCount} AI draft{generatorPendingCount === 1 ? '' : 's'} need{generatorPendingCount === 1 ? 's' : ''} human review before learners can see {generatorPendingCount === 1 ? 'it' : 'them'}.
              </p>
            ) : null}
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/admin/content/review" className={buttonClass('primary', 'sm', 'w-full')}>
                Open review queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link href="/admin/content" className={buttonClass('secondary', 'sm', 'w-full')}>
                <FolderCog className="h-4 w-4" aria-hidden="true" /> Open Content Studio
              </Link>
              <Link href="/admin/curriculum" className={buttonClass('ghost', 'sm', 'w-full')}>
                Curriculum &amp; teacher review
              </Link>
            </div>
          </Card>

          {/* Curriculum levels */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
              <BookOpen className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Curriculum at a glance
            </h2>
            <p className="mt-0.5 text-xs text-muted">Demo content across grades (includes custom additions).</p>
            <ul className="mt-3 space-y-2">
              {levelBreakdown.map((row) => (
                <li key={row.grade.id} className="flex items-center justify-between gap-2 rounded-xl bg-surface-2/40 px-3 py-2 text-sm">
                  <span className="font-semibold text-fg">{gradeName(row.grade.id)}</span>
                  <span className="text-xs text-muted">
                    {row.areas} area{row.areas === 1 ? '' : 's'} • {row.lessons} lesson{row.lessons === 1 ? '' : 's'}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {QUIZZES.length} demo quizzes are in the assessment bank. Built-in lessons and quizzes are original sample content and are not official KICD designs.
            </p>
          </Card>

          {/* Recent announcements */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                <Megaphone className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> Latest announcements
              </h2>
              <Link href="/admin/announcements" className="text-xs font-bold text-forest-700 hover:underline dark:text-forest-300">
                Manage
              </Link>
            </div>
            {recentAnnouncements.length === 0 ? (
              <p className="mt-3 rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm text-muted">No announcements posted yet.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {recentAnnouncements.map((item) => (
                  <li key={item.id} className={cn('rounded-xl border border-line bg-surface-2/40 p-3')}>
                    <p className="text-sm font-bold text-fg">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">{item.body}</p>
                    <p className="mt-1 text-[11px] font-semibold text-muted/80">
                      {item.audience === 'all' ? 'Everyone' : ROLE_LABELS[item.audience]} • {relativeTime(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3 border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-forest-700 dark:text-forest-300" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-forest-900 dark:text-forest-100">
                Need to restore the original demo state? Reset demo data in Settings (this erases local changes).
              </p>
            </div>
            <Link href="/settings" className={buttonClass('secondary', 'sm')}>
              Settings
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function AdminOverviewPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminOverviewInner />
    </RoleGate>
  )
}
