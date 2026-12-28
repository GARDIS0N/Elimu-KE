import type { Accent } from './types'

export interface AccentStyle {
  soft: string
  solid: string
  text: string
  bar: string
  gradient: string
  border: string
  dot: string
  ring: string
}

/** Explicit class strings so Tailwind can detect every utility. */
export const ACCENTS: Record<Accent, AccentStyle> = {
  forest: {
    soft: 'bg-forest-50 text-forest-800 dark:bg-forest-900/50 dark:text-forest-100',
    solid: 'bg-forest-600 text-white',
    text: 'text-forest-700 dark:text-forest-300',
    bar: 'bg-forest-500',
    gradient: 'from-forest-700 to-forest-500',
    border: 'border-forest-200 dark:border-forest-800',
    dot: 'bg-forest-500',
    ring: 'ring-forest-200 dark:ring-forest-800',
  },
  golden: {
    soft: 'bg-golden-50 text-golden-700 dark:bg-golden-700/20 dark:text-golden-200',
    solid: 'bg-golden-400 text-charcoal-900',
    text: 'text-golden-700 dark:text-golden-300',
    bar: 'bg-golden-400',
    gradient: 'from-golden-500 to-golden-300',
    border: 'border-golden-200 dark:border-golden-700/50',
    dot: 'bg-golden-400',
    ring: 'ring-golden-200 dark:ring-golden-700/50',
  },
  sky: {
    soft: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200',
    solid: 'bg-sky-600 text-white',
    text: 'text-sky-700 dark:text-sky-300',
    bar: 'bg-sky-500',
    gradient: 'from-sky-600 to-sky-400',
    border: 'border-sky-200 dark:border-sky-800',
    dot: 'bg-sky-500',
    ring: 'ring-sky-200 dark:ring-sky-800',
  },
  violet: {
    soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200',
    solid: 'bg-violet-600 text-white',
    text: 'text-violet-700 dark:text-violet-300',
    bar: 'bg-violet-500',
    gradient: 'from-violet-600 to-violet-400',
    border: 'border-violet-200 dark:border-violet-800',
    dot: 'bg-violet-500',
    ring: 'ring-violet-200 dark:ring-violet-800',
  },
  rose: {
    soft: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
    solid: 'bg-rose-600 text-white',
    text: 'text-rose-700 dark:text-rose-300',
    bar: 'bg-rose-500',
    gradient: 'from-rose-600 to-rose-400',
    border: 'border-rose-200 dark:border-rose-800',
    dot: 'bg-rose-500',
    ring: 'ring-rose-200 dark:ring-rose-800',
  },
  amber: {
    soft: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
    solid: 'bg-amber-500 text-charcoal-900',
    text: 'text-amber-700 dark:text-amber-300',
    bar: 'bg-amber-500',
    gradient: 'from-amber-500 to-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
    ring: 'ring-amber-200 dark:ring-amber-800',
  },
  teal: {
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200',
    solid: 'bg-teal-600 text-white',
    text: 'text-teal-700 dark:text-teal-300',
    bar: 'bg-teal-500',
    gradient: 'from-teal-600 to-teal-400',
    border: 'border-teal-200 dark:border-teal-800',
    dot: 'bg-teal-500',
    ring: 'ring-teal-200 dark:ring-teal-800',
  },
  orange: {
    soft: 'bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200',
    solid: 'bg-orange-500 text-white',
    text: 'text-orange-700 dark:text-orange-300',
    bar: 'bg-orange-500',
    gradient: 'from-orange-500 to-amber-400',
    border: 'border-orange-200 dark:border-orange-800',
    dot: 'bg-orange-500',
    ring: 'ring-orange-200 dark:ring-orange-800',
  },
}
