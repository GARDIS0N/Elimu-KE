'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Bell, CheckCheck, CheckCircle2, Info, Megaphone, TriangleAlert } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { Badge, Button, Card, EmptyState, Tabs, buttonClass } from '@/components/ui'
import { relativeTime } from '@/lib/engine'
import { ROLE_LABELS } from '@/lib/badges'
import type { AppNotification } from '@/lib/types'
import { cn } from '@/lib/utils'

function ToneIcon({ tone }: { tone: AppNotification['tone'] }) {
  if (tone === 'success') return <CheckCircle2 className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" />
  if (tone === 'warning') return <TriangleAlert className="h-5 w-5 text-amber-600 dark:text-amber-300" aria-hidden="true" />
  return <Info className="h-5 w-5 text-sky-600 dark:text-sky-300" aria-hidden="true" />
}

export default function NotificationsPage() {
  const { user, notifications, unreadCount, markNotificationRead, markAllNotificationsRead, db, getUser } = useApp()
  const [tab, setTab] = useState<'all' | 'unread' | 'announcements'>('all')

  const announcements = useMemo(() => {
    if (!user) return []
    return db.announcements
      .filter((item) => item.audience === 'all' || item.audience === user.role)
      .slice()
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }, [db.announcements, user])

  const visible = tab === 'unread' ? notifications.filter((item) => !item.read) : notifications

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Notifications"
        title="Stay in the loop"
        description="Assignments, badges, resource reviews and school announcements appear here. Unread items are highlighted."
        crumbs={[{ label: 'Notifications' }]}
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" onClick={markAllNotificationsRead} leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}>
              Mark all as read
            </Button>
          ) : null
        }
      />

      <Tabs
        ariaLabel="Notification filters"
        value={tab}
        onChange={(value) => setTab(value as typeof tab)}
        tabs={[
          { id: 'all', label: 'All', count: notifications.length },
          { id: 'unread', label: 'Unread', count: unreadCount },
          { id: 'announcements', label: 'Announcements', count: announcements.length },
        ]}
        className="mb-5"
      />

      {tab === 'announcements' ? (
        announcements.length === 0 ? (
          <EmptyState icon={<Megaphone className="h-6 w-6" />} title="No announcements yet" description="School and platform announcements for your role will appear here." />
        ) : (
          <div className="space-y-3">
            {announcements.map((item) => {
              const author = getUser(item.createdBy)
              return (
                <Card key={item.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
                        <Megaphone className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-semibold leading-snug text-fg">{item.title}</h2>
                        <p className="mt-0.5 text-xs text-muted">
                          {author?.name ?? 'Administrator'} • {relativeTime(item.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge tone="violet">
                      {item.audience === 'all' ? 'Everyone' : ROLE_LABELS[item.audience]}
                    </Badge>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-fg/85">{item.body}</p>
                </Card>
              )
            })}
          </div>
        )
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={tab === 'unread' ? 'You are all caught up' : 'No notifications yet'}
          description={
            tab === 'unread'
              ? 'There are no unread notifications. Switch to “All” to see earlier ones.'
              : 'Complete a lesson, take a quiz or explore careers and your updates will appear here.'
          }
          action={
            tab === 'unread' ? (
              <button type="button" onClick={() => setTab('all')} className={buttonClass('secondary', 'md')}>
                View all notifications
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2.5">
          {visible.map((item) => {
            const inner = (
              <>
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    item.tone === 'success'
                      ? 'bg-forest-50 dark:bg-forest-900/50'
                      : item.tone === 'warning'
                        ? 'bg-amber-50 dark:bg-amber-900/40'
                        : 'bg-sky-50 dark:bg-sky-900/40',
                  )}
                >
                  <ToneIcon tone={item.tone} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('text-sm leading-snug', item.read ? 'font-semibold text-fg/80' : 'font-bold text-fg')}>{item.title}</p>
                    {!item.read ? <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest-500" aria-label="Unread" /> : null}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                  <p className="mt-1.5 text-[11px] font-semibold text-muted/80">{relativeTime(item.createdAt)}</p>
                </div>
                {item.href ? <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-muted" aria-hidden="true" /> : null}
              </>
            )

            const className = cn(
              'flex items-start gap-3 rounded-2xl border p-4 transition-colors',
              item.read
                ? 'border-line bg-surface'
                : 'border-forest-200 bg-forest-50/50 hover:bg-forest-50 dark:border-forest-800 dark:bg-forest-900/25 dark:hover:bg-forest-900/40',
              item.href ? 'hover:border-forest-300' : '',
            )

            return item.href ? (
              <Link key={item.id} href={item.href} onClick={() => markNotificationRead(item.id)} className={className}>
                {inner}
              </Link>
            ) : (
              <button key={item.id} type="button" onClick={() => markNotificationRead(item.id)} className={cn(className, 'w-full text-left')}>
                {inner}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
