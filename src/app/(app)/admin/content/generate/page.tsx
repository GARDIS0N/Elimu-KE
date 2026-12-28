'use client'

import { LessonGenerator } from '@/components/content/lesson-generator'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'

function AdminGenerateInner() {
  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Content Studio"
        title="AI Lesson Generator"
        description="Select a grade, learning area, strand, sub-strand and topic to draft a complete, age-appropriate CBC/CBE lesson. Edit the draft, then save it as an AI draft, submit it for review or approve and publish it. Nothing is published for learners without human review."
        crumbs={[
          { label: 'Admin Overview', href: '/admin' },
          { label: 'Content Studio', href: '/admin/content' },
          { label: 'AI Lesson Generator' },
        ]}
      />
      <LessonGenerator role="admin" />
    </div>
  )
}

export default function AdminGeneratePage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminGenerateInner />
    </RoleGate>
  )
}
