'use client'

import { ResourceEditor } from '@/components/content/resource-editor'
import { RoleGate } from '@/components/role-gate'

export default function AdminNewContentPage() {
  return (
    <RoleGate allow={['admin']}>
      <ResourceEditor />
    </RoleGate>
  )
}
