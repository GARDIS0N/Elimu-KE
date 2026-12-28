import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export interface Crumb {
  label: string
  href?: string
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  crumbs,
}: {
  title: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  actions?: ReactNode
  crumbs?: Crumb[]
}) {
  return (
    <div className="mb-6">
      {crumbs && crumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1 text-xs font-semibold text-muted">
            {crumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 ? <ChevronRight className="h-3.5 w-3.5 text-muted/60" aria-hidden="true" /> : null}
                {crumb.href ? (
                  <Link href={crumb.href} className="rounded transition-colors hover:text-forest-700 dark:hover:text-forest-300">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-fg" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          {eyebrow ? (
            <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-forest-600 dark:text-forest-300">{eyebrow}</p>
          ) : null}
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h1>
          {description ? <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}
