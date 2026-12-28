import { GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const box = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-10 w-10 rounded-xl'
  const icon = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-golden-300 via-golden-400 to-golden-500 text-forest-900 shadow-sm ring-1 ring-golden-600/30',
        box,
        className,
      )}
      aria-hidden="true"
    >
      <GraduationCap className={icon} strokeWidth={2.4} />
    </span>
  )
}

export function BrandLockup({
  size = 'md',
  inverted = false,
  subtitle = 'Kenyan CBC Learning Platform',
}: {
  size?: 'sm' | 'md' | 'lg'
  inverted?: boolean
  subtitle?: string | null
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size={size} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-bold tracking-tight',
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg',
            inverted ? 'text-white' : 'text-fg',
          )}
        >
          Elimu<span className="text-golden-500"> KE</span>
        </span>
        {subtitle ? (
          <span
            className={cn(
              'mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]',
              inverted ? 'text-forest-100/80' : 'text-muted',
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  )
}
