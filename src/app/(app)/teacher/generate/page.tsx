'use client'

import { LessonGenerator } from '@/components/content/lesson-generator'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'

function TeacherGenerateInner() {
  return (
    <div>
      <PageHeader
        eyebrow="Teacher • AI Lesson Generator"
        title="Draft a lesson for your class"
        description="Choose the grade, learning area, strand, sub-strand and topic. When the school has connected an AI provider you can generate a complete draft and edit it; otherwise you can write the full lesson with the structured editor. Every lesson you submit is reviewed by an administrator before learners see it."
        crumbs={[
          { label: 'Teacher Dashboard', href: '/teacher' },
          { label: 'AI Lesson Generator' },
        ]}
      />
      <LessonGenerator role="teacher" />
    </div>
  )
}

export default function TeacherGeneratePage() {
  return (
    <RoleGate allow={['teacher']}>
      <TeacherGenerateInner />
    </RoleGate>
  )
}
