'use client'

import Link from 'next/link'
import { useMemo, useState, type FormEvent } from 'react'
import {
  Bot,
  Building2,
  Cloud,
  ExternalLink,
  Globe2,
  GraduationCap,
  Handshake,
  KeyRound,
  Link2,
  PenLine,
  Pencil,
  Plus,
  School,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { useApp, type SourceInput } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { RoleGate } from '@/components/role-gate'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, Select, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import {
  INTEGRATION_STATUSES,
  INTEGRATION_STATUS_META,
  SOURCE_KIND_META,
  builtInSources,
} from '@/lib/sources'
import { isValidHttpUrl, parseLines } from '@/lib/content'
import type { ContentSource, IntegrationStatus, SourceKind } from '@/lib/types'
import { cn } from '@/lib/utils'

const KIND_ICON: Record<SourceKind, typeof GraduationCap> = {
  kicd_designs: GraduationCap,
  kenya_education_cloud: Cloud,
  kicd_oer: Globe2,
  publisher: Building2,
  ai_generated: Bot,
  educator_original: PenLine,
  school_original: School,
}

const KIND_STYLE: Record<SourceKind, string> = {
  kicd_designs: 'bg-golden-100 text-golden-800 dark:bg-golden-700/25 dark:text-golden-100',
  kenya_education_cloud: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-100',
  kicd_oer: 'bg-forest-100 text-forest-800 dark:bg-forest-900/60 dark:text-forest-100',
  publisher: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-100',
  ai_generated: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-100',
  educator_original: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-100',
  school_original: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-100',
}

const CUSTOM_KINDS: SourceKind[] = ['kicd_designs', 'kenya_education_cloud', 'kicd_oer', 'publisher', 'educator_original', 'school_original']
const CUSTOM_STATUSES: IntegrationStatus[] = INTEGRATION_STATUSES.filter((status) => status !== 'connected')

interface SourceFormState {
  id?: string
  name: string
  kind: SourceKind
  organization: string
  description: string
  homepageUrl: string
  integrationStatus: IntegrationStatus
  licenseSummary: string
  termsNotes: string
  allowedUsage: string
  attributionRequired: boolean
  requirements: string
}

function emptySourceForm(): SourceFormState {
  return {
    name: '',
    kind: 'publisher',
    organization: '',
    description: '',
    homepageUrl: '',
    integrationStatus: 'link_only',
    licenseSummary: '',
    termsNotes: '',
    allowedUsage: '',
    attributionRequired: true,
    requirements: '',
  }
}

function formFromSource(source: ContentSource): SourceFormState {
  return {
    id: source.id,
    name: source.name,
    kind: source.kind,
    organization: source.organization,
    description: source.description,
    homepageUrl: source.homepageUrl,
    integrationStatus: source.integrationStatus,
    licenseSummary: source.licenseSummary,
    termsNotes: source.termsNotes,
    allowedUsage: source.allowedUsage,
    attributionRequired: source.attributionRequired,
    requirements: source.requirements.join('\n'),
  }
}

function SourceStatusBadge({ status }: { status: IntegrationStatus }) {
  const meta = INTEGRATION_STATUS_META[status]
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  )
}

function AdminSourcesInner() {
  const { db, saveSource, deleteSource } = useApp()
  const { toast } = useToast()
  const [form, setForm] = useState<SourceFormState | null>(null)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<ContentSource | null>(null)

  const counts = useMemo(() => {
    const byStatus: Record<IntegrationStatus, number> = {
      connected: 0,
      local: 0,
      link_only: 0,
      needs_credentials: 0,
      needs_agreement: 0,
      planned: 0,
    }
    for (const source of db.sources) byStatus[source.integrationStatus] += 1
    const usage = new Map<string, number>()
    for (const resource of db.resources) usage.set(resource.sourceId, (usage.get(resource.sourceId) ?? 0) + 1)
    return { byStatus, usage, builtIn: db.sources.filter((source) => source.isBuiltIn).length, custom: db.sources.filter((source) => !source.isBuiltIn).length }
  }, [db.sources, db.resources])

  const builtInIds = new Set(builtInSources().map((source) => source.id))
  const ordered = useMemo(() => {
    const rank = (source: ContentSource) => {
      // Built-ins first in registry order, then custom sources most-recent first.
      if (source.isBuiltIn) {
        const index = builtInSources().findIndex((item) => item.id === source.id)
        return index === -1 ? 99 : index
      }
      return 100
    }
    return db.sources.slice().sort((a, b) => rank(a) - rank(b) || (a.createdAt < b.createdAt ? 1 : -1))
  }, [db.sources])

  function openNew() {
    setForm(emptySourceForm())
    setFormError('')
  }

  function openEdit(source: ContentSource) {
    setForm(formFromSource(source))
    setFormError('')
  }

  function patchForm(partial: Partial<SourceFormState>) {
    setForm((current) => (current ? { ...current, ...partial } : current))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    setFormError('')
    const input: SourceInput = {
      ...(form.id ? { id: form.id } : {}),
      name: form.name,
      kind: form.kind,
      organization: form.organization,
      description: form.description,
      homepageUrl: form.homepageUrl,
      integrationStatus: form.integrationStatus,
      licenseSummary: form.licenseSummary,
      termsNotes: form.termsNotes,
      allowedUsage: form.allowedUsage,
      attributionRequired: form.attributionRequired,
      requirements: parseLines(form.requirements),
    }
    const result = saveSource(input)
    if (!result.ok) {
      setFormError(result.error ?? 'The source could not be saved.')
      return
    }
    toast({
      title: form.id ? 'Source updated' : 'Source added',
      description: `“${form.name.trim()}” is now in the content source registry.`,
      tone: 'success',
    })
    setForm(null)
  }

  function handleDelete() {
    if (!confirmDelete) return
    setDeleteError('')
    const result = deleteSource(confirmDelete.id)
    if (!result.ok) {
      setDeleteError(result.error ?? 'The source could not be deleted.')
      toast({ title: 'Could not delete the source', description: result.error ?? 'Please try again.', tone: 'danger' })
      setConfirmDelete(null)
      return
    }
    toast({ title: 'Source deleted', description: `“${confirmDelete.name}” was removed from the registry.`, tone: 'info' })
    setConfirmDelete(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Administrator • Content Studio"
        title="Content sources & integrations"
        description="An honest registry of every place curriculum content can come from, how it is integrated today, and what credentials, licences or agreements are still required. Elimu KE never scrapes, downloads or re-hosts copyrighted material without permission — until an authorised integration exists, external sources are link-out only."
        crumbs={[
          { label: 'Admin Overview', href: '/admin' },
          { label: 'Content Studio', href: '/admin/content' },
          { label: 'Content sources' },
        ]}
        actions={
          <>
            <Link href="/admin/content" className={buttonClass('secondary', 'md')}>
              Content Studio
            </Link>
            <Button variant="primary" onClick={openNew} leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              Add custom source
            </Button>
          </>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Sources registered</p>
          <p className="mt-2 font-display text-2xl font-bold leading-none text-fg">{db.sources.length}</p>
          <p className="mt-2 text-xs text-muted">{counts.builtIn} built-in • {counts.custom} school-added</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" /> Needs credentials / adapter
          </p>
          <p className="mt-2 font-display text-2xl font-bold leading-none text-fg">{counts.byStatus.needs_credentials}</p>
          <p className="mt-2 text-xs text-muted">No provider API or server key is configured yet</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Handshake className="h-3.5 w-3.5" aria-hidden="true" /> Needs licence / agreement
          </p>
          <p className="mt-2 font-display text-2xl font-bold leading-none text-fg">{counts.byStatus.needs_agreement}</p>
          <p className="mt-2 text-xs text-muted">Publisher content requires a signed agreement first</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Link-out only
          </p>
          <p className="mt-2 font-display text-2xl font-bold leading-none text-fg">{counts.byStatus.link_only}</p>
          <p className="mt-2 text-xs text-muted">
            {counts.byStatus.connected} connected • {counts.byStatus.local} local &amp; working • {counts.byStatus.planned} planned
          </p>
        </Card>
      </div>

      <Alert tone="info" title="How external content is handled in this build" icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />} className="mb-5">
        <ul className="list-disc space-y-1 pl-4">
          <li>
            <strong className="font-semibold">Official KICD curriculum designs</strong> are the organising foundation for grades, learning areas, strands, sub-strands and outcomes. Administrators can record curriculum references or upload a PDF copy for internal school use with a licence note citing KICD. No automated KICD import exists.
          </li>
          <li>
            <strong className="font-semibold">Kenya Education Cloud</strong> content (videos, interactive lessons, e-books) is not openly licensed by default and no API credentials or embed agreement are in place, so this build only supports link-out records to the original KEC pages. No content is fetched, scraped or re-hosted.
          </li>
          <li>
            <strong className="font-semibold">KICD Open Educational Resources</strong> may be downloaded from oer.kec.ac.ke and hosted here under the KICD OER Terms of Use (educational, non-commercial use with attribution to KICD; no resale). Record the source URL and licence note on every reused item.
          </li>
          <li>
            <strong className="font-semibold">Licensed publishers</strong> require a signed licence or distribution agreement. Only then may content be imported as “Licensed proprietary” with a licence note; otherwise link out or track the source for future use.
          </li>
          <li>
            <strong className="font-semibold">AI-generated lessons</strong> come only from the AI Lesson Generator, which requires <code className="rounded bg-surface px-1 py-0.5 font-mono text-[11px]">OPENAI_API_KEY</code> on the server. When it is not configured, the generator says so honestly and staff can write lessons manually.
          </li>
        </ul>
      </Alert>

      {deleteError ? (
        <Alert tone="danger" title="Could not delete the source" className="mb-4">
          {deleteError}
        </Alert>
      ) : null}

      <div className="space-y-4">
        {ordered.map((source) => {
          const Icon = KIND_ICON[source.kind]
          const status = INTEGRATION_STATUS_META[source.integrationStatus]
          const usage = counts.usage.get(source.id) ?? 0
          const isBuiltIn = Boolean(source.isBuiltIn) || builtInIds.has(source.id)
          return (
            <Card key={source.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', KIND_STYLE[source.kind])}>
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="outline">{SOURCE_KIND_META[source.kind].label}</Badge>
                    <SourceStatusBadge status={source.integrationStatus} />
                    {source.attributionRequired ? <Badge tone="golden">Attribution required</Badge> : null}
                    {isBuiltIn ? <Badge tone="neutral">Built-in</Badge> : <Badge tone="info">School-added</Badge>}
                    <Badge tone="neutral">{usage} resource{usage === 1 ? '' : 's'}</Badge>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-fg">{source.name}</h2>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{source.organization}</p>
                  <p className="mt-2 text-sm leading-relaxed text-fg/85">{source.description}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{status.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {source.homepageUrl ? (
                    <a href={source.homepageUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'sm')}>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Official website
                    </a>
                  ) : null}
                  {!isBuiltIn ? (
                    <>
                      <Button variant="secondary" size="sm" onClick={() => openEdit(source)} leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="!text-rose-600 dark:!text-rose-300"
                        onClick={() => setConfirmDelete(source)}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Delete
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-line bg-surface-2/30 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Licence summary</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg/85">{source.licenseSummary}</p>
                </div>
                <div className="rounded-2xl border border-line bg-surface-2/30 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Terms &amp; notes</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg/85">{source.termsNotes}</p>
                </div>
                <div className="rounded-2xl border border-line bg-surface-2/30 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Permitted use in Elimu KE</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fg/85">{source.allowedUsage}</p>
                </div>
              </div>

              {source.requirements.length > 0 ? (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-800/60 dark:bg-amber-950/20">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-200">
                    <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" /> Required before deeper integration
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {source.requirements.map((requirement) => (
                      <li key={requirement} className="flex gap-2 text-xs leading-relaxed text-fg/85">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                        <span>{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 text-xs text-muted">No external credentials or agreements are required for this source in this build.</p>
              )}
            </Card>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-start gap-3">
          <School className="mt-0.5 h-5 w-5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-fg">Working with a publisher, county team or another provider?</p>
            <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted">
              Register the source here so staff know what may and may not be done with its materials. Add materials as <strong>link-out</strong> records until a written licence or API agreement is on file; only then record them as licensed imports with a licence note.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={openNew} leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          Add custom source
        </Button>
      </div>

      {/* Add/edit custom source */}
      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit content source' : 'Add a custom content source'}
        description="Custom sources let the school track licensed publishers, county content or other providers. External imports remain manual until a real integration or agreement exists."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="source-form" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              {form?.id ? 'Save changes' : 'Add source'}
            </Button>
          </>
        }
      >
        {form ? (
          <form id="source-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Source name" htmlFor="src-name" required>
                <Input id="src-name" value={form.name} onChange={(event) => patchForm({ name: event.target.value })} placeholder="e.g. Longhorn Publishers — Grade 7 Mathematics" maxLength={90} />
              </Field>
              <Field label="Source type" htmlFor="src-kind" required hint={SOURCE_KIND_META[form.kind].description}>
                <Select id="src-kind" value={form.kind} onChange={(event) => patchForm({ kind: event.target.value as SourceKind })}>
                  {CUSTOM_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {SOURCE_KIND_META[kind].label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Organisation / publisher" htmlFor="src-org" required>
              <Input id="src-org" value={form.organization} onChange={(event) => patchForm({ organization: event.target.value })} placeholder="Who owns or publishes this content?" maxLength={120} />
            </Field>
            <Field label="Description" htmlFor="src-desc" required hint="At least 10 characters. What does this source provide?">
              <Textarea id="src-desc" value={form.description} onChange={(event) => patchForm({ description: event.target.value })} placeholder="e.g. Approved Grade 7 mathematics course book, teacher's guide and digital exercises." className="min-h-[70px]" maxLength={400} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Website" htmlFor="src-url" hint="Optional. Must start with http:// or https://." error={form.homepageUrl.trim() && !isValidHttpUrl(form.homepageUrl) ? 'Enter a full URL starting with http:// or https://.' : undefined}>
                <Input id="src-url" value={form.homepageUrl} onChange={(event) => patchForm({ homepageUrl: event.target.value })} placeholder="https://…" />
              </Field>
              <Field
                label="Integration status"
                htmlFor="src-status"
                required
                hint="“Connected” is reserved for live technical integrations built into the platform; no external provider adapter exists in this build."
              >
                <Select id="src-status" value={form.integrationStatus} onChange={(event) => patchForm({ integrationStatus: event.target.value as IntegrationStatus })}>
                  {CUSTOM_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {INTEGRATION_STATUS_META[status].label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Licence summary" htmlFor="src-license" required hint="At least 10 characters. Who owns the copyright and under what terms?">
              <Textarea id="src-license" value={form.licenseSummary} onChange={(event) => patchForm({ licenseSummary: event.target.value })} placeholder="e.g. Proprietary — all rights reserved. Licensed to the school under agreement LH-2026-014 until 31 Dec 2026." className="min-h-[70px]" maxLength={400} />
            </Field>
            <Field label="Terms & notes" htmlFor="src-terms" required hint="What staff must know before using the material?">
              <Textarea id="src-terms" value={form.termsNotes} onChange={(event) => patchForm({ termsNotes: event.target.value })} placeholder="e.g. Do not upload full chapters. Only link out until the signed licence reference is recorded." className="min-h-[70px]" maxLength={600} />
            </Field>
            <Field label="Permitted use in Elimu KE" htmlFor="src-usage" required>
              <Textarea id="src-usage" value={form.allowedUsage} onChange={(event) => patchForm({ allowedUsage: event.target.value })} placeholder="e.g. Link-out records only, or record licensed excerpts with the licence note." className="min-h-[60px]" maxLength={400} />
            </Field>
            <Field label="Requirements before deeper integration" htmlFor="src-requirements" hint="One per line. Leave blank if none.">
              <Textarea id="src-requirements" value={form.requirements} onChange={(event) => patchForm({ requirements: event.target.value })} placeholder={'Signed distribution agreement\nLicence expiry date recorded on every resource'} className="min-h-[70px]" />
            </Field>
            <label className="flex items-start gap-2.5 rounded-xl bg-surface-2/50 px-3.5 py-3 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={form.attributionRequired}
                onChange={(event) => patchForm({ attributionRequired: event.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-line accent-forest-600"
              />
              <span>
                <strong className="text-fg">Attribution required.</strong> Resources from this source must credit the creator and name the licence in their licence note.
              </span>
            </label>
            {formError ? (
              <Alert tone="danger" title="Could not save the source">
                {formError}
              </Alert>
            ) : null}
          </form>
        ) : null}
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title={confirmDelete ? `Delete “${confirmDelete.name}”?` : 'Delete source'}
        description="This only removes the custom source from the registry. Resources that use it must be reassigned or deleted first."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
              Delete source
            </Button>
          </>
        }
      >
        <p className="rounded-xl bg-surface-2/60 px-3.5 py-3 text-sm leading-relaxed text-muted">
          {confirmDelete && (counts.usage.get(confirmDelete.id) ?? 0) > 0
            ? `${counts.usage.get(confirmDelete.id)} resource${(counts.usage.get(confirmDelete.id) ?? 0) === 1 ? '' : 's'} currently use this source, so it cannot be deleted until they are reassigned.`
            : 'No resources use this source, so it can be deleted safely. Built-in sources cannot be deleted.'}
        </p>
      </Modal>
    </div>
  )
}

export default function AdminSourcesPage() {
  return (
    <RoleGate allow={['admin']}>
      <AdminSourcesInner />
    </RoleGate>
  )
}
