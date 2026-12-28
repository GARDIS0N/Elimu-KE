'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  GraduationCap,
  Info,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { Alert, Badge, Button, Card, EmptyState, Input, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { ACCENTS } from '@/lib/accents'
import { CAREERS, CAREER_PATHWAYS, getCareer } from '@/lib/careers'
import { BADGE_MAP } from '@/lib/badges'
import type { Career } from '@/lib/types'
import { cn } from '@/lib/utils'

function CareerExplorerInner() {
  const { progress, exploreCareer } = useApp()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryCareer = searchParams.get('career')
  const [selectedId, setSelectedId] = useState<string | null>(() => (getCareer(queryCareer ?? undefined) ? (queryCareer as string) : null))
  const [pathway, setPathway] = useState<string>('all')
  const [query, setQuery] = useState('')

  // Award exploration XP when opening a career from a deep link.
  useEffect(() => {
    if (queryCareer && getCareer(queryCareer) && !progress.careerExplored.includes(queryCareer)) {
      exploreCareerWithToast(queryCareer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selected = getCareer(selectedId ?? undefined)

  function exploreCareerWithToast(careerId: string) {
    const before = progress.careerExplored.length
    const already = progress.careerExplored.includes(careerId)
    exploreCareer(careerId)
    if (!already) {
      toast({
        title: 'Career explored! +5 XP',
        description:
          before + 1 === 3
            ? `You unlocked the ${BADGE_MAP['path-finder']?.emoji ?? '🧭'} Path Finder badge for exploring 3 careers.`
            : 'Keep exploring to unlock the Path Finder badge after 3 careers.',
        tone: 'success',
      })
    }
  }

  function openCareer(careerId: string) {
    setSelectedId(careerId)
    router.replace(`/career-explore?career=${careerId}`, { scroll: false })
    exploreCareerWithToast(careerId)
  }

  function closeCareer() {
    setSelectedId(null)
    router.replace('/career-explore', { scroll: false })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CAREERS.filter((career) => {
      if (pathway !== 'all' && career.pathway !== pathway) return false
      if (q.length === 0) return true
      return (
        career.title.toLowerCase().includes(q) ||
        career.summary.toLowerCase().includes(q) ||
        career.cluster.toLowerCase().includes(q) ||
        career.interests.some((item) => item.toLowerCase().includes(q)) ||
        career.skills.some((item) => item.toLowerCase().includes(q)) ||
        career.subjects.some((item) => item.toLowerCase().includes(q))
      )
    })
  }, [pathway, query])

  const exploredCount = progress.careerExplored.filter((id) => CAREERS.some((career) => career.id === id)).length

  if (selected) {
    return <CareerDetail career={selected} onBack={closeCareer} />
  }

  return (
    <div>
      <PageHeader
        eyebrow="Career Exploration"
        title="Discover careers that fit your strengths"
        description="Explore 18 careers across STEM, Social Sciences, Arts & Sports Science and TVET. See the interests, skills, school subjects, university courses and TVET routes that lead there."
        crumbs={[{ label: 'Career Explore' }]}
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-bold text-fg">
            <Compass className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" />
            {exploredCount} of {CAREERS.length} explored
          </span>
        }
      />

      <Alert tone="info" title="Guidance, not admission rules" icon={<Info className="h-4 w-4" aria-hidden="true" />} className="mb-5">
        Career ideas here are general guidance for Kenyan learners. Entry requirements, course availability and cut-offs change every year — always confirm with KUCCPS, KICD, your school and the specific university or TVET institution.
      </Alert>

      <Card className="mb-6 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by pathway">
          <button
            type="button"
            onClick={() => setPathway('all')}
            aria-pressed={pathway === 'all'}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
              pathway === 'all' ? 'border-forest-700 bg-forest-700 text-white dark:border-forest-400 dark:bg-forest-400 dark:text-forest-950' : 'border-line bg-surface text-muted hover:text-fg',
            )}
          >
            All pathways ({CAREERS.length})
          </button>
          {CAREER_PATHWAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPathway(item.id)}
              aria-pressed={pathway === item.id}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                pathway === item.id ? 'border-forest-700 bg-forest-700 text-white dark:border-forest-400 dark:bg-forest-400 dark:text-forest-950' : 'border-line bg-surface text-muted hover:text-fg',
              )}
            >
              <span aria-hidden="true">{item.emoji}</span> {item.name}
            </button>
          ))}
        </div>
        <div className="relative mt-3">
          <label htmlFor="career-search" className="sr-only">
            Search careers
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <Input
            id="career-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by career, interest, skill or subject — e.g. drawing, numbers, biology, fixing things…"
            className="pl-10"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="No careers match your search"
          description="Try a broader word like “science”, “people”, “creative” or “hands-on”, or choose another pathway."
          action={
            <button
              type="button"
              className={buttonClass('secondary', 'md')}
              onClick={() => {
                setQuery('')
                setPathway('all')
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((career) => {
            const accent = ACCENTS[career.accent]
            const explored = progress.careerExplored.includes(career.id)
            return (
              <button
                key={career.id}
                type="button"
                onClick={() => openCareer(career.id)}
                className="group flex flex-col rounded-3xl border border-line bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl text-2xl', accent.soft)} aria-hidden="true">
                    {career.emoji}
                  </span>
                  {explored ? (
                    <Badge tone="success"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Explored</Badge>
                  ) : (
                    <Badge tone="neutral">{career.pathway}</Badge>
                  )}
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold leading-snug tracking-tight text-fg">{career.title}</h2>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-forest-600 dark:text-forest-300">{career.cluster}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{career.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {career.interests.slice(0, 3).map((interest) => (
                    <span key={interest} className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">{interest}</span>
                  ))}
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 dark:text-forest-300">
                  Explore career <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function CareerDetail({ career, onBack }: { career: Career; onBack: () => void }) {
  const accent = ACCENTS[career.accent]
  const pathway = CAREER_PATHWAYS.find((item) => item.id === career.pathway)

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        crumbs={[{ label: 'Career Explore', href: '/career-explore' }, { label: career.title }]}
        eyebrow={`${career.pathway} pathway • ${career.cluster}`}
        title={
          <span className="flex items-center gap-3">
            <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl text-2xl', accent.soft)} aria-hidden="true">
              {career.emoji}
            </span>
            {career.title}
          </span>
        }
        description={career.summary}
        actions={
          <Button variant="secondary" onClick={onBack} leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
            All careers
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
                  <Sparkles className="h-4.5 w-4.5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> You may enjoy this if…
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {career.interests.map((interest) => (
                    <span key={interest} className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-fg">{interest}</span>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
                  <Briefcase className="h-4.5 w-4.5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Skills you will build
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {career.skills.map((skill) => (
                    <span key={skill} className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-fg">{skill}</span>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <BookOpen className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> School subjects to focus on
            </h2>
            <p className="mt-1 text-sm text-muted">Subject names follow the Senior School pathway structure. Availability depends on your school.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {career.subjects.map((subject) => (
                <Badge key={subject} tone="success" className="!px-3 !py-1.5 !text-xs">{subject}</Badge>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              In Junior School, build strong foundations in Mathematics, English, Kiswahili, Integrated Science and Pre-Technical Studies. They keep your options open for every pathway.
            </p>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <GraduationCap className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> University and college routes
            </h2>
            <p className="mt-1 text-sm text-muted">Example courses and institutions that offer related programmes. This is not an exhaustive list.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Example courses</p>
                <ul className="mt-2 space-y-2">
                  {career.universityCourses.map((course) => (
                    <li key={course} className="flex gap-2.5 text-sm leading-relaxed text-fg/90">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" />
                      {course}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Institutions to research</p>
                <ul className="mt-2 space-y-2">
                  {career.institutions.map((institution) => (
                    <li key={institution} className="flex gap-2.5 text-sm leading-relaxed text-fg/90">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" aria-hidden="true" />
                      {institution}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-300" aria-hidden="true" /> TVET and hands-on routes
            </h2>
            <p className="mt-1 text-sm text-muted">TVET offers practical qualifications from artisan and craft up to diploma level, and can lead to further study.</p>
            <ul className="mt-3 space-y-2">
              {career.tvetOptions.map((option) => (
                <li key={option} className="flex gap-2.5 rounded-xl bg-surface-2/50 px-3.5 py-2.5 text-sm leading-relaxed text-fg/90">
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                  {option}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Before enrolling in any TVET institution, confirm that it is accredited by the relevant authority (for example TVETA) and ask about recognised certification.
            </p>
          </Card>

          <Card className="border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <CheckCircle2 className="h-5 w-5 text-forest-700 dark:text-forest-300" aria-hidden="true" /> Your next steps
            </h2>
            <ol className="mt-3 space-y-2.5">
              {career.nextSteps.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg/90">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-700 text-[11px] font-bold text-white dark:bg-forest-400 dark:text-forest-950">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-surface/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
              <strong className="text-fg">Important: </strong>Entry requirements differ by institution and year. Confirm current cut-offs and subject requirements with KUCCPS and the specific institution before making decisions.
            </p>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Pathway</p>
            <p className="mt-1.5 flex items-center gap-2 font-display text-lg font-semibold text-fg">
              <span aria-hidden="true">{pathway?.emoji}</span> {career.pathway}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{pathway?.blurb}</p>
            <Link href="/learning-hub" className={buttonClass('secondary', 'sm', 'mt-4 w-full')}>
              <BookOpen className="h-4 w-4" aria-hidden="true" /> Browse pathway subjects
            </Link>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Still curious?</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">Ask the AI Study Buddy how to prepare, or read the Senior School pathways guide in the library.</p>
            <div className="mt-3 space-y-2">
              <Link href="/ai-assistant" className={buttonClass('soft', 'sm', 'w-full')}>
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Ask a study question
              </Link>
              <Link href="/library/lib-senior-pathways" className={buttonClass('ghost', 'sm', 'w-full')}>
                <Compass className="h-4 w-4" aria-hidden="true" /> Pathways guide
              </Link>
            </div>
          </Card>
          <Alert tone="warning" icon={<Building2 className="h-4 w-4" aria-hidden="true" />} title="Talk to someone">
            Careers are personal. Discuss these ideas with your teacher, parent or guardian and people already working in the field.
          </Alert>
        </aside>
      </div>
    </div>
  )
}

export default function CareerExplorePage() {
  return (
    <Suspense fallback={<div className="h-24" />}>
      <CareerExplorerInner />
    </Suspense>
  )
}
