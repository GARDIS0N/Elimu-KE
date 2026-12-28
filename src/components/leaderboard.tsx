'use client'

import { Crown, Flame, Medal } from 'lucide-react'
import { useApp } from './app-provider'
import { Avatar, Badge, Card } from './ui'
import { gradeName } from '@/lib/curriculum'
import { levelFromXp } from '@/lib/engine'
import { cn } from '@/lib/utils'

interface Row {
  id: string
  name: string
  xp: number
  streak: number
  lessons: number
  isSample: boolean
  gradeId?: string
}

export function Leaderboard({ title = 'Class leaderboard', limit = 8 }: { title?: string; limit?: number }) {
  const { db, progressFor, user } = useApp()
  const gradeId = user?.gradeId ?? 'g7'

  const rows: Row[] = db.users
    .filter((item) => item.role === 'student' && item.active && item.gradeId === gradeId)
    .map((item) => {
      const prog = progressFor(item.id)
      return {
        id: item.id,
        name: item.name,
        xp: prog.xp,
        streak: prog.streakCount,
        lessons: prog.completedLessons.length,
        isSample: Boolean(item.isSample),
        gradeId: item.gradeId,
      }
    })
    .sort((a, b) => b.xp - a.xp || b.lessons - a.lessons || a.name.localeCompare(b.name))
    .slice(0, limit)

  const myRank = db.users
    .filter((item) => item.role === 'student' && item.active && item.gradeId === gradeId)
    .map((item) => ({ id: item.id, xp: progressFor(item.id).xp }))
    .sort((a, b) => b.xp - a.xp)
    .findIndex((item) => item.id === user?.id)

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-fg">{title}</h2>
          <p className="mt-0.5 text-xs text-muted">{gradeName(gradeId)} learners • ranked by XP</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-golden-100 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200">
          <Crown className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2/60 px-3 py-4 text-sm text-muted">No learners in this grade yet.</p>
      ) : (
        <ol className="mt-4 space-y-1.5">
          {rows.map((row, index) => {
            const isMe = row.id === user?.id
            const level = levelFromXp(row.xp).level
            return (
              <li
                key={row.id}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-2.5 py-2',
                  isMe ? 'bg-forest-50 ring-1 ring-forest-200 dark:bg-forest-900/40 dark:ring-forest-800' : index < 3 ? 'bg-surface-2/50' : '',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                    index === 0
                      ? 'bg-golden-400 text-charcoal-900'
                      : index === 1
                        ? 'bg-charcoal-200 text-charcoal-800'
                        : index === 2
                          ? 'bg-orange-200 text-orange-900'
                          : 'bg-surface-2 text-muted',
                  )}
                >
                  {index < 3 ? <Medal className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                </span>
                <Avatar name={row.name} accent={isMe ? 'forest' : index === 0 ? 'golden' : 'teal'} className="h-8 w-8 text-[11px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-fg">
                    {row.name}
                    {isMe ? <span className="ml-1.5 text-[11px] font-bold text-forest-700 dark:text-forest-300">(You)</span> : null}
                  </p>
                  <p className="text-[11px] text-muted">Level {level} • {row.lessons} lessons</p>
                </div>
                {row.isSample ? <Badge tone="neutral" className="hidden sm:inline-flex">Sample</Badge> : null}
                <div className="text-right">
                  <p className="text-sm font-bold tabular-nums text-fg">{row.xp.toLocaleString()} XP</p>
                  <p className="flex items-center justify-end gap-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-300">
                    <Flame className="h-3 w-3" aria-hidden="true" /> {row.streak}d
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {myRank >= 0 ? (
        <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
          You are ranked <strong className="text-fg">#{myRank + 1}</strong> of{' '}
          {db.users.filter((item) => item.role === 'student' && item.active && item.gradeId === gradeId).length} learners in {gradeName(gradeId)}.
          Earn XP by completing lessons, answering quiz questions and exploring careers.
        </p>
      ) : null}
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Leaderboard includes sample classmates seeded for the demo and resets when you reset demo data.
      </p>
    </Card>
  )
}
