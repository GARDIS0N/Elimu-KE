'use client'

import { useParams } from 'next/navigation'
import { ResourceEditor } from '@/components/content/resource-editor'
import { RoleGate } from '@/components/role-gate'

export default function AdminEditContentPage() {
  const params = useParams<{ resourceId: string }>()
  const resourceId = decodeURIComponent(params.resourceId ?? '')
  return (
    <RoleGate allow={['admin']}>
      <ResourceEditor resourceId={resourceId} />
    </RoleGate>
  )
}
