'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { Bell, Info, Megaphone, Send, Trash2, Users } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ROLE_LABELS } from '@/lib/badges'
import { relativeTime } from '@/lib/engine'
import type { Announcement, Role } from '@/lib/types'

type Audience = Role | 'all'

const AUDIENCE_OPTIONS: { id: Audience; label: string; description: string }[] = [
  { id: 'all', label: 'Everyone', description: 'All active learners, teachers, parents and administrators.' },
  { id: 'student', label: 'Learners', description: 'All active learner accounts.' },
  { id: 'teacher', label: 'Teachers', description: 'All active teacher accounts.' },
  { id: 'parent', label: 'Parents / Guardians', description: 'All active parent accounts.' },
  { id: 'admin', label: 'Administrators', description: 'Other active administrators.' },
]

function AdminAnnouncementsInner() {
  const { user, db, createAnnouncement, deleteAnnouncement, getUser } = useApp()
  const { toast } = useToast()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState<Audience>('all')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null)

  const sorted = useMemo(
    () => db.announcements.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [db.announcements],
  )

  const recipientCount = useMemo(
    () => db.users.filter((member) => member.active && (audience === 'all' || member.role === audience)).length,
    [audience, db.users],
  )

  if (!user) return null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const result = createAnnouncement({ title, body, audience })
    if (!result.ok) {
      setError(result.error ?? 'Could not post the announcement.')
      return
    }
    setTitle('')
    setBody('')
    toast({
      title: 'Announcement posted',
      description: `${recipientCount} active account${recipientCount === 1 ? '' : 's'} received an in-app notification.`,
      tone: 'success',
    })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteAnnouncement(deleteTarget.id)
    toast({ title: 'Announcement deleted', description: 'It no longer appears on dashboards. Notifications already delivered remain in inboxes.', tone: 'info' })
    setDeleteTarget(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Announcements"
        title="Share school-wide updates"
        description="Post announcements to everyone or to a specific audience. Each matching active account receives an in-app notification and sees the announcement on their dashboard and Notifications page."
        crumbs={[{ label: 'Admin Overview', href: '/admin' }, { label: 'Announcements' }]}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-start">
        {/* Compose */}
        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
            <Megaphone className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" /> New announcement
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <Field label="Title" htmlFor="ann-title" required hint="At least 3 characters. Keep it short and clear.">
              <Input
                id="ann-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Mid-term revision week"
                maxLength={90}
              />
            </Field>
            <Field label="Audience" htmlFor="ann-audience" required hint={AUDIENCE_OPTIONS.find((option) => option.id === audience)?.description}>
              <Select id="ann-audience" value={audience} onChange={(event) => setAudience(event.target.value as Audience)}>
                {AUDIENCE_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Message" htmlFor="ann-body" required hint="At least 10 characters. Plain text; line breaks are kept.">
              <Textarea
                id="ann-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write the announcement for your school community…"
                className="min-h-[140px]"
                maxLength={1200}
              />
            </Field>

            <div className="flex items-center gap-2 rounded-xl bg-surface-2/60 px-3.5 py-2.5 text-xs text-muted">
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Will notify <strong className="text-fg">{recipientCount}</strong> active account{recipientCount === 1 ? '' : 's'} in-app
                {audience === 'all' ? ' (everyone)' : ` (${ROLE_LABELS[audience].toLowerCase()}s)`}.
              </span>
            </div>

            {error ? (
              <Alert tone="danger" title="Could not post the announcement">
                {error}
              </Alert>
            ) : null}

            <Button type="submit" leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}>
              Post announcement
            </Button>
          </form>

          <Alert tone="info" title="In-app only in this build" icon={<Info className="h-4 w-4" aria-hidden="true" />} className="mt-5">
            Announcements are delivered to in-app notification inboxes on this device. Email, SMS and WhatsApp delivery are not connected.
          </Alert>
        </Card>

        {/* List */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <Bell className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Posted announcements
            </h2>
            <Badge tone="neutral">{sorted.length} total</Badge>
          </div>

          {sorted.length === 0 ? (
            <EmptyState
              className="mt-4"
              icon={<Megaphone className="h-6 w-6" />}
              title="No announcements yet"
              description="Use the form to post your first update. It will appear on the matching dashboards and Notifications pages immediately."
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {sorted.map((item) => {
                const author = getUser(item.createdBy)
                return (
                  <li key={item.id} className="rounded-2xl border border-line bg-surface-2/30 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold leading-snug text-fg">{item.title}</h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {author?.name ?? 'Administrator'} • {relativeTime(item.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={item.audience === 'all' ? 'violet' : 'info'}>
                          {item.audience === 'all' ? 'Everyone' : ROLE_LABELS[item.audience]}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="!h-8 !w-8 !text-rose-600 hover:!bg-rose-50 dark:!text-rose-300 dark:hover:!bg-rose-950/30"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete announcement ${item.title}`}
                          title="Delete announcement"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-fg/85">{item.body}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget ? `Delete “${deleteTarget.title}”?` : 'Delete announcement'}
        description="The announcement will be removed from dashboards and the announcements list. Notifications that were already sent stay in user inboxes."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Keep announcement
            </Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
              Delete announcement
            </Button>
          </>
        }
      >
        {deleteTarget ? (
          <p className="rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm leading-relaxed text-muted">
            <strong className="text-fg">{deleteTarget.title}</strong> was posted to{' '}
            {deleteTarget.audience === 'all' ? 'everyone' : ROLE_LABELS[deleteTarget.audience].toLowerCase() + 's'}. Deleting it cannot be undone.
          </p>
        ) : null}
      </Modal>
    </div>
  )
}

export default function AdminAnnouncementsPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminAnnouncementsInner />
    </RoleGate>
  )
}
