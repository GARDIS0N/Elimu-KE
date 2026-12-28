'use client'

import { CheckCircle2, Info, TriangleAlert, XCircle } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type ToastTone = 'success' | 'info' | 'warning' | 'danger'

interface ToastInput {
  title: string
  description?: string
  tone?: ToastTone
}

interface ToastItem extends ToastInput {
  id: number
}

const ToastContext = createContext<{ toast: (input: ToastInput) => void } | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

const TONE_STYLES: Record<ToastTone, string> = {
  success: 'border-forest-300 bg-forest-50 text-forest-900 dark:border-forest-700 dark:bg-forest-950 dark:text-forest-50',
  info: 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-50',
  warning: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-50',
  danger: 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-50',
}

function ToneIcon({ tone }: { tone: ToastTone }) {
  const cls = 'h-5 w-5 shrink-0'
  if (tone === 'success') return <CheckCircle2 className={cn(cls, 'text-forest-600 dark:text-forest-300')} aria-hidden="true" />
  if (tone === 'warning') return <TriangleAlert className={cn(cls, 'text-amber-600 dark:text-amber-300')} aria-hidden="true" />
  if (tone === 'danger') return <XCircle className={cn(cls, 'text-rose-600 dark:text-rose-300')} aria-hidden="true" />
  return <Info className={cn(cls, 'text-sky-600 dark:text-sky-300')} aria-hidden="true" />
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = nextId.current
      nextId.current += 1
      setItems((current) => [...current.slice(-3), { ...input, id }])
      window.setTimeout(() => dismiss(id), 5000)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:items-end sm:px-0"
      >
        {items.map((item) => {
          const tone = item.tone ?? 'info'
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                'animate-fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg',
                TONE_STYLES[tone],
              )}
            >
              <ToneIcon tone={tone} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{item.title}</p>
                {item.description ? <p className="mt-0.5 text-xs leading-relaxed opacity-85">{item.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold opacity-60 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
