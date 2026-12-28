'use client'

import { useMemo, useState } from 'react'
import { Info, Search, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Avatar, Badge, Button, Card, EmptyState, Input, Modal, Select, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ROLE_LABELS } from '@/lib/badges'
import { gradeName } from '@/lib/curriculum'
import { relativeTime } from '@/lib/engine'
import type { Role, UserProfile } from '@/lib/types'
import { cn } from '@/lib/utils'

const ROLES: Role[] = ['student', 'teacher', 'parent', 'admin']

function AdminUsersInner() {
  const { user, db, setUserRole, setUserActive } = useApp()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<Role | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [deactivateTarget, setDeactivateTarget] = useState<UserProfile | null>(null)

  const userById = useMemo(() => new Map(db.users.map((member) => [member.id, member])), [db.users])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return db.users
      .filter((member) => {
        if (roleFilter !== 'all' && member.role !== roleFilter) return false
        if (statusFilter === 'active' && !member.active) return false
        if (statusFilter === 'inactive' && member.active) return false
        if (q.length === 0) return true
        return (
          member.name.toLowerCase().includes(q) ||
          member.email.toLowerCase().includes(q) ||
          (member.school ?? '').toLowerCase().includes(q)
        )
      })
      .slice()
      .sort((a, b) => {
        if (a.isSample !== b.isSample) return a.isSample ? 1 : -1
        return a.name.localeCompare(b.name)
      })
  }, [db.users, query, roleFilter, statusFilter])

  const counts = useMemo(() => {
    const byRole: Record<Role, number> = { student: 0, teacher: 0, parent: 0, admin: 0 }
    for (const member of db.users) byRole[member.role] += 1
    return {
      byRole,
      active: db.users.filter((member) => member.active).length,
      inactive: db.users.filter((member) => !member.active).length,
      sample: db.users.filter((member) => member.isSample).length,
    }
  }, [db.users])

  if (!user) return null

  function changeRole(member: UserProfile, nextRole: Role) {
    if (nextRole === member.role) return
    const result = setUserRole(member.id, nextRole)
    if (!result.ok) {
      toast({ title: 'Role not changed', description: result.error ?? 'Could not update the role.', tone: 'danger' })
      return
    }
    toast({
      title: `${member.name} is now ${ROLE_LABELS[nextRole] === 'Learner' ? 'a learner' : `a ${ROLE_LABELS[nextRole]}`}`,
      description: 'The new role takes effect the next time they sign in or refresh the page.',
      tone: 'success',
    })
  }

  function confirmDeactivate() {
    if (!deactivateTarget) return
    const result = setUserActive(deactivateTarget.id, false)
    if (!result.ok) {
      toast({ title: 'Account not deactivated', description: result.error ?? 'Could not deactivate the account.', tone: 'danger' })
    } else {
      toast({
        title: 'Account deactivated',
        description: `${deactivateTarget.name} can no longer sign in. Their data is kept and the account can be reactivated at any time.`,
        tone: 'info',
      })
    }
    setDeactivateTarget(null)
  }

  function activate(member: UserProfile) {
    const result = setUserActive(member.id, true)
    if (!result.ok) {
      toast({ title: 'Account not activated', description: result.error ?? 'Could not activate the account.', tone: 'danger' })
      return
    }
    toast({ title: 'Account reactivated', description: `${member.name} can sign in again.`, tone: 'success' })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Users & Roles"
        title="Manage accounts and permissions"
        description="Search accounts, change roles and deactivate or reactivate access. Role changes and deactivated accounts take effect immediately on this device."
        crumbs={[{ label: 'Admin Overview', href: '/admin' }, { label: 'Users & Roles' }]}
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{db.users.length}</p>
            <p className="mt-1 text-xs text-muted">Total accounts</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{counts.active}</p>
            <p className="mt-1 text-xs text-muted">Active accounts</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
            <UserX className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{counts.inactive}</p>
            <p className="mt-1 text-xs text-muted">Deactivated accounts</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-fg">{counts.sample}</p>
            <p className="mt-1 text-xs text-muted">Protected sample accounts</p>
          </div>
        </Card>
      </div>

      <Card className="mb-5 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_190px_190px]">
          <div>
            <label htmlFor="user-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Search accounts
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input
                id="user-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, email or school…"
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="user-role-filter" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Role
            </label>
            <Select id="user-role-filter" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as Role | 'all')}>
              <option value="all">All roles ({db.users.length})</option>
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]} ({counts.byRole[role]})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="user-status-filter" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
              Status
            </label>
            <Select id="user-status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}>
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="inactive">Deactivated only</option>
            </Select>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Sample cohort accounts (the demo accounts and seeded classmates) are protected so the demo stays stable. Accounts you register on this device, and any new accounts, can be edited freely. You cannot change your own role or deactivate yourself.
        </p>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No accounts match your filters"
          description="Try a different search word, role or status."
          action={
            <button
              type="button"
              className={buttonClass('secondary', 'md')}
              onClick={() => {
                setQuery('')
                setRoleFilter('all')
                setStatusFilter('all')
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((member) => {
            const isSelf = member.id === user.id
            const locked = Boolean(member.isSample)
            return (
              <Card
                key={member.id}
                className={cn('p-4 sm:p-5', !member.active ? 'border-rose-200 bg-rose-50/30 dark:border-rose-900/60 dark:bg-rose-950/10' : '')}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar
                      name={member.name}
                      className="h-11 w-11"
                      accent={member.role === 'student' ? 'forest' : member.role === 'teacher' ? 'sky' : member.role === 'parent' ? 'golden' : 'violet'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-fg">{member.name}</p>
                        {isSelf ? <Badge tone="info">You</Badge> : null}
                        {member.isSample ? <Badge tone="neutral">Sample</Badge> : null}
                        {!member.active ? <Badge tone="danger">Deactivated</Badge> : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted">{member.email}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {member.role === 'student' && member.gradeId ? `${gradeName(member.gradeId)} • ` : ''}
                        {member.school ? `${member.school} • ` : ''}
                        Joined {relativeTime(member.createdAt).toLowerCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                    <div>
                      <label htmlFor={`role-${member.id}`} className="sr-only">
                        Role for {member.name}
                      </label>
                      <Select
                        id={`role-${member.id}`}
                        value={member.role}
                        disabled={locked || isSelf}
                        onChange={(event) => changeRole(member, event.target.value as Role)}
                        className="!h-9 !w-40 !py-1.5 !text-xs !font-semibold"
                        title={locked ? 'Sample accounts cannot be modified' : isSelf ? 'You cannot change your own role' : 'Change role'}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </Select>
                    </div>
                    {member.active ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={locked || isSelf}
                        onClick={() => setDeactivateTarget(member)}
                        title={locked ? 'Sample accounts cannot be modified' : isSelf ? 'You cannot deactivate yourself' : undefined}
                        leftIcon={<UserX className="h-3.5 w-3.5" aria-hidden="true" />}
                        className="!text-rose-600 dark:!text-rose-300"
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={locked}
                        onClick={() => activate(member)}
                        leftIcon={<UserCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Reactivate
                      </Button>
                    )}
                  </div>
                </div>
                {(() => {
                  const linkedParent = db.parentLinks.find((link) => link.childId === member.id)
                  const parent = linkedParent ? userById.get(linkedParent.parentId) : undefined
                  if (!parent) return null
                  return (
                    <p className="mt-3 rounded-xl bg-surface-2/50 px-3 py-2 text-xs text-muted">
                      Linked parent/guardian: <strong className="text-fg">{parent.name}</strong> ({parent.email})
                    </p>
                  )
                })()}
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        title={deactivateTarget ? `Deactivate ${deactivateTarget.name}?` : 'Deactivate account'}
        description="Deactivated accounts cannot sign in, but their progress, assignments and submissions are kept. You can reactivate the account at any time."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeactivateTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeactivate} leftIcon={<UserX className="h-4 w-4" aria-hidden="true" />}>
              Deactivate account
            </Button>
          </>
        }
      >
        {deactivateTarget ? (
          <p className="rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm leading-relaxed text-muted">
            <strong className="text-fg">{deactivateTarget.email}</strong> will be signed out on their next visit and will not receive announcement notifications while deactivated.
          </p>
        ) : null}
      </Modal>
    </div>
  )
}

export default function AdminUsersPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminUsersInner />
    </RoleGate>
  )
}
