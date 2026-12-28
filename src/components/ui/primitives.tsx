/* Elimu KE design system primitives (no hooks — usable in server and client components). */

import { Loader2 } from 'lucide-react'
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from 'react'
import { ACCENTS } from '@/lib/accents'
import type { Accent } from '@/lib/types'
import { cn } from '@/lib/utils'

/* ------------------------------ Button ------------------------------ */

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'soft'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-forest-700 text-white shadow-sm hover:bg-forest-800 active:bg-forest-900 dark:bg-forest-500 dark:text-forest-950 dark:hover:bg-forest-400',
  secondary: 'border border-line bg-surface-2 text-fg hover:bg-line/60',
  accent: 'bg-golden-400 text-charcoal-900 shadow-sm hover:bg-golden-300 active:bg-golden-500',
  outline:
    'border border-forest-700/30 bg-transparent text-forest-700 hover:bg-forest-50 dark:border-forest-300/40 dark:text-forest-200 dark:hover:bg-forest-900/50',
  ghost: 'bg-transparent text-fg hover:bg-surface-2',
  danger: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700',
  soft: 'bg-forest-50 text-forest-800 hover:bg-forest-100 dark:bg-forest-900/50 dark:text-forest-100 dark:hover:bg-forest-900',
}

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-12 gap-2.5 rounded-xl px-6 text-sm sm:text-base',
  icon: 'h-10 w-10 rounded-xl',
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center font-semibold tracking-tight transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className,
  )
}

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
}

/* ------------------------------ Card ------------------------------ */

export function Card({ className, children, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(15,30,20,0.04)]',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? <div className="mt-0.5 shrink-0">{icon}</div> : null}
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-tight tracking-tight text-fg">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

/* ------------------------------ Badge ------------------------------ */

export type BadgeTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger' | 'golden' | 'violet' | 'outline'

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'border-line bg-surface-2 text-muted',
  success:
    'border-forest-200 bg-forest-50 text-forest-700 dark:border-forest-800 dark:bg-forest-900/50 dark:text-forest-200',
  info: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
  warning:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  danger: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  golden:
    'border-golden-200 bg-golden-100 text-golden-700 dark:border-golden-700/50 dark:bg-golden-700/20 dark:text-golden-200',
  violet:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  outline: 'border-line bg-transparent text-fg',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
  dot = false,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
  dot?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 tracking-wide',
        BADGE_TONES[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

export function AccentBadge({
  accent,
  children,
  className,
  icon,
}: {
  accent: Accent
  children: ReactNode
  className?: string
  icon?: ReactNode
}) {
  const style = ACCENTS[accent]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5',
        style.soft,
        style.border,
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}

/* ------------------------------ Progress ------------------------------ */

const PROGRESS_TONES: Record<Accent, string> = {
  forest: 'bg-forest-500',
  golden: 'bg-golden-400',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'forest',
  size = 'md',
  label,
  className,
}: {
  value: number
  max?: number
  tone?: Accent
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)))
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2'
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
      className={cn('w-full overflow-hidden rounded-full bg-surface-2', height, className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', PROGRESS_TONES[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

/* ------------------------------ Form controls ------------------------------ */

const CONTROL_CLASS =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-fg placeholder:text-muted/70 transition-colors focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/25 disabled:cursor-not-allowed disabled:opacity-60'

export function Input({ className, ...rest }: ComponentPropsWithRef<'input'>) {
  return <input className={cn(CONTROL_CLASS, 'h-11', className)} {...rest} />
}

export function Textarea({ className, ...rest }: ComponentPropsWithRef<'textarea'>) {
  return <textarea className={cn(CONTROL_CLASS, 'min-h-[96px] resize-y leading-relaxed', className)} {...rest} />
}

export function Select({ className, children, ...rest }: ComponentPropsWithRef<'select'>) {
  return (
    <select className={cn(CONTROL_CLASS, 'h-11 appearance-none bg-no-repeat pr-9', className)} {...rest}>
      {children}
    </select>
  )
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  required,
  children,
  className,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string
  htmlFor?: string
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-fg">
        {label}
        {required ? <span className="ml-0.5 text-rose-600">*</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------ Switch ------------------------------ */

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-fg">{label}</p>
        {description ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50',
          checked ? 'bg-forest-600 dark:bg-forest-500' : 'bg-charcoal-300 dark:bg-charcoal-600',
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </button>
    </div>
  )
}

/* ------------------------------ Misc ------------------------------ */

export function Avatar({
  name,
  className,
  accent = 'forest',
}: {
  name: string
  className?: string
  accent?: Accent
}) {
  const parts = name.split(/\s+/).filter(Boolean).slice(0, 2)
  const text = parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || '?'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold',
        ACCENTS[accent].soft,
        className,
      )}
    >
      {text}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton-shine rounded-xl', className)} aria-hidden="true" />
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">{icon}</div>
      ) : null}
      <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
      {description ? <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = 'forest',
  className,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  accent?: Accent
  className?: string
}) {
  return (
    <div className={cn('rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,30,20,0.04)]', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        {icon ? (
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', ACCENTS[accent].soft)}>{icon}</span>
        ) : null}
      </div>
      <p className="mt-2 font-display text-2xl font-bold leading-none tracking-tight text-fg sm:text-[1.75rem]">{value}</p>
      {hint ? <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p> : null}
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">{eyebrow}</p>
        ) : null}
        <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">{title}</h2>
        {description ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

const ALERT_TONES = {
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-100',
  success: 'border-forest-200 bg-forest-50 text-forest-900 dark:border-forest-800 dark:bg-forest-950/50 dark:text-forest-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100',
  danger: 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-100',
} as const

export function Alert({
  tone = 'info',
  title,
  children,
  icon,
  className,
}: {
  tone?: keyof typeof ALERT_TONES
  title?: ReactNode
  children?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div role="note" className={cn('flex gap-3 rounded-2xl border p-3.5 text-sm leading-relaxed', ALERT_TONES[tone], className)}>
      {icon ? <div className="mt-0.5 shrink-0">{icon}</div> : null}
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title ? 'mt-1 opacity-90' : '')}>{children}</div> : null}
      </div>
    </div>
  )
}

export interface TabItem {
  id: string
  label: string
  count?: number
}

export function Tabs({
  tabs,
  value,
  onChange,
  ariaLabel = 'Sections',
  className,
}: {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  ariaLabel?: string
  className?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('scrollbar-none flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-surface-2 p-1.5', className)}
    >
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              active ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
            )}
          >
            {tab.label}
            {typeof tab.count === 'number' ? (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                  active ? 'bg-forest-50 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200' : 'bg-line/70 text-muted',
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
