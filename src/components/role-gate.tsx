'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import { useApp } from './app-provider'
import { EmptyState, buttonClass } from './ui'
import { ROLE_HOME, ROLE_LABELS } from '@/lib/badges'
import type { Role } from '@/lib/types'

/** Restricts page content to specific roles; shows a friendly message otherwise. */
export function RoleGate({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const { user } = useApp()
  if (!user) return null
  if (!allow.includes(user.role)) {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-6 w-6" />}
        title="This page is for a different account type"
        description={`You are signed in as a ${ROLE_LABELS[user.role]}. Head back to your own dashboard to continue.`}
        action={
          <Link href={ROLE_HOME[user.role]} className={buttonClass('primary', 'md')}>
            Go to my dashboard
          </Link>
        }
      />
    )
  }
  return <>{children}</>
}
