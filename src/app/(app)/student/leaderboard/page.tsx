'use client'

import { Leaderboard } from '@/components/leaderboard'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Alert, Card } from '@/components/ui'

function LeaderboardInner() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Leaderboard"
        title="Learning together"
        description="See how your grade is doing this term. Every completed lesson, correct quiz answer and explored career earns XP — effort counts more than being first."
        crumbs={[{ label: 'Dashboard', href: '/student/dashboard' }, { label: 'Leaderboard' }]}
      />
      <Leaderboard title="Grade 7 leaderboard" limit={20} />
      <Alert tone="info" title="About this leaderboard" className="mt-5">
        Classmates shown with a “Sample” badge are demo accounts created so the leaderboard works offline. Real learners who register on this device appear alongside them and are ranked by XP only — no personal data is shared.
      </Alert>
      <Card className="mt-5 p-5">
        <h2 className="font-display text-base font-semibold text-fg">How to earn XP</h2>
        <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
          <li>• Complete a lesson in the Learning Hub: <strong className="text-fg">+20 XP</strong></li>
          <li>• Each correct quiz answer: <strong className="text-fg">+10 XP</strong></li>
          <li>• Score 80% or more in a quiz: <strong className="text-fg">+20 XP bonus</strong></li>
          <li>• Explore a career for the first time: <strong className="text-fg">+5 XP</strong></li>
        </ul>
      </Card>
    </div>
  )
}

export default function StudentLeaderboardPage() {
  return (
    <RoleGate allow={['student']}>
      <LeaderboardInner />
    </RoleGate>
  )
}
