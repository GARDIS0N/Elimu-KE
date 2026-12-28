import type { Metadata } from 'next'
import Link from 'next/link'
import { CloudOff, RefreshCw, WifiOff } from 'lucide-react'
import { buttonClass } from '@/components/ui/primitives'

export const metadata: Metadata = {
  title: 'You are offline',
  description: 'Elimu KE works offline for pages you have already opened.',
}

function RetryButton() {
  return (
    <form action="" method="get">
      <button type="submit" className={buttonClass('primary', 'md')}>
        <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
      </button>
    </form>
  )
}

export default function OfflinePage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-bg px-4 py-12 text-fg">
      <div className="w-full max-w-lg rounded-3xl border border-line bg-surface p-7 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
          <WifiOff className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight sm:text-3xl">You are offline</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This page has not been saved on your device yet. Reconnect to the internet and try again.
        </p>
        <div className="mt-5 rounded-2xl border border-line bg-surface-2/50 p-4 text-left">
          <p className="flex items-center gap-2 text-sm font-bold text-fg">
            <CloudOff className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" /> What still works offline
          </p>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
            <li>• Pages you opened earlier (lessons, quizzes, library guides) load from your device cache.</li>
            <li>• Your sign-in, XP, badges and progress are saved in this browser and sync back when you are online.</li>
            <li>• The AI Study Buddy needs internet, but the quizzes, Revision Centre and library do not.</li>
          </ul>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <RetryButton />
          <Link href="/" className={buttonClass('secondary', 'md')}>
            Go to home
          </Link>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          Tip: open the lessons and study guides you need before travelling or when power is unreliable, and they will stay available in the app.
        </p>
      </div>
    </main>
  )
}
