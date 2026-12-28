import Link from 'next/link'
import { Compass, Home, Search } from 'lucide-react'
import { BrandMark } from '@/components/brand'
import { buttonClass } from '@/components/ui/primitives'

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-bg px-4 py-12 text-fg">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto flex w-fit items-center gap-2.5">
          <BrandMark size="lg" />
          <span className="font-display text-2xl font-bold tracking-tight">
            Elimu<span className="text-golden-500"> KE</span>
          </span>
        </div>
        <p className="mt-8 font-display text-7xl font-bold leading-none tracking-tight text-forest-700 dark:text-forest-300 sm:text-8xl">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">This page could not be found</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          The link may be old or mistyped. Let&apos;s get you back to learning — try your dashboard, the Learning Hub, or search for a lesson, quiz or career.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/" className={buttonClass('primary', 'md')}>
            <Home className="h-4 w-4" aria-hidden="true" /> Home
          </Link>
          <Link href="/learning-hub" className={buttonClass('secondary', 'md')}>
            <Compass className="h-4 w-4" aria-hidden="true" /> Learning Hub
          </Link>
          <Link href="/search" className={buttonClass('secondary', 'md')}>
            <Search className="h-4 w-4" aria-hidden="true" /> Search
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          If you followed a link inside the app, it may have been removed by an administrator.
        </p>
      </div>
    </main>
  )
}
