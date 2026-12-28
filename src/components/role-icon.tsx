import { GraduationCap, HeartHandshake, School, ShieldCheck, type LucideIcon } from 'lucide-react'
import type { Role } from '@/lib/types'
import { cn } from '@/lib/utils'

const ROLE_STYLE: Record<Role, { icon: LucideIcon; className: string }> = {
  student: { icon: GraduationCap, className: 'bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200' },
  teacher: { icon: School, className: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200' },
  parent: { icon: HeartHandshake, className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200' },
  admin: { icon: ShieldCheck, className: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200' },
}

export function RoleIcon({ role, className }: { role: Role; className?: string }) {
  const { icon: Icon, className: tone } = ROLE_STYLE[role]
  return (
    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tone, className)}>
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  )
}
