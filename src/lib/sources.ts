/*
 * Content source registry.
 *
 * Built-in sources describe, honestly, what this platform can and cannot do with
 * external curriculum content. Nothing here scrapes or copies third-party content:
 * external sources are either linked to or used only when a school has the right
 * to host the material and records the licence on the resource.
 */

import type { ContentSource, IntegrationStatus, SourceKind } from './types'

const REGISTRY_DATE = '2026-01-01T00:00:00.000Z'

export const SOURCE_KIND_META: Record<SourceKind, { label: string; description: string }> = {
  kicd_designs: {
    label: 'KICD curriculum designs',
    description: 'Official curriculum designs published by the Kenya Institute of Curriculum Development.',
  },
  kenya_education_cloud: {
    label: 'Kenya Education Cloud',
    description: 'National digital content portal run by KICD (videos, radio lessons, interactive lessons, e-books).',
  },
  kicd_oer: {
    label: 'KICD Open Educational Resources',
    description: 'Openly licensed KICD courses and materials for educational, non-commercial use with attribution.',
  },
  publisher: {
    label: 'Licensed publisher',
    description: 'Commercial publisher content usable only under a signed licence or distribution agreement.',
  },
  ai_generated: {
    label: 'AI-generated draft',
    description: 'Lesson drafts produced by an AI model and approved by a human reviewer before publishing.',
  },
  educator_original: {
    label: 'Educator original',
    description: 'Original content written by an educator or the Elimu KE team.',
  },
  school_original: {
    label: 'School original',
    description: 'Original material produced by a school or county education team.',
  },
}

export const INTEGRATION_STATUSES: IntegrationStatus[] = [
  'connected',
  'local',
  'link_only',
  'needs_credentials',
  'needs_agreement',
  'planned',
]

export const INTEGRATION_STATUS_META: Record<
  IntegrationStatus,
  { label: string; tone: 'success' | 'info' | 'neutral' | 'warning' | 'golden' | 'violet'; description: string }
> = {
  connected: {
    label: 'Connected',
    tone: 'success',
    description: 'A live technical integration exists in this build and works without manual copying.',
  },
  local: {
    label: 'Local & working',
    tone: 'info',
    description: 'Works entirely in this build (browser storage); no external account or API is needed.',
  },
  link_only: {
    label: 'Link-out only',
    tone: 'neutral',
    description: 'No API or import agreement is in place, so the platform only links to the original source.',
  },
  needs_credentials: {
    label: 'Needs credentials / adapter',
    tone: 'warning',
    description: 'Requires server-side credentials and a provider adapter that has not been built yet.',
  },
  needs_agreement: {
    label: 'Needs licence / agreement',
    tone: 'warning',
    description: 'Content can only be imported after a written licence or partnership agreement is on file.',
  },
  planned: {
    label: 'Planned',
    tone: 'violet',
    description: 'Not started yet. Listed so schools can see what a future rollout would involve.',
  },
}

export const BUILT_IN_SOURCE_IDS = {
  kicdDesigns: 'kicd-designs',
  kenyaEducationCloud: 'kenya-education-cloud',
  kicdOer: 'kicd-oer',
  publisher: 'publisher-licensed',
  aiGenerated: 'ai-generated',
  educatorOriginals: 'educator-originals',
} as const

export const BUILT_IN_SOURCES: ContentSource[] = [
  {
    id: BUILT_IN_SOURCE_IDS.kicdDesigns,
    name: 'KICD Curriculum Designs',
    kind: 'kicd_designs',
    organization: 'Kenya Institute of Curriculum Development (KICD)',
    description:
      'Official competency-based curriculum designs for Pre-Primary, Primary, Junior School and Senior School. Used as the organising foundation for grades, learning areas, strands, sub-strands and learning outcomes.',
    homepageUrl: 'https://kicd.ac.ke/cbc-materials/curriculum-designs/',
    integrationStatus: 'link_only',
    licenseSummary: 'Official KICD publication. Copyright belongs to KICD; designs are published for schools and curriculum implementers.',
    termsNotes:
      'No public API or bulk-import feed is documented. Administrators can download official designs from the KICD website, upload a PDF copy for internal school use, or record the design as a curriculum reference. Do not copy KICD text into lessons unless the KICD terms allow it.',
    allowedUsage:
      'Link to the official KICD page, record curriculum references, and attach PDFs downloaded from KICD for internal school use with the licence note citing KICD.',
    attributionRequired: true,
    requirements: [
      'Manual download from the official KICD website (or a KICD-approved channel)',
      'An official API / bulk-export agreement before any automated import can be built',
    ],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
  {
    id: BUILT_IN_SOURCE_IDS.kenyaEducationCloud,
    name: 'Kenya Education Cloud (KEC)',
    kind: 'kenya_education_cloud',
    organization: 'Kenya Education Cloud / KICD',
    description:
      'National digital learning platform with curated grade-wise content: Educhannel TV lessons, radio lessons, interactive digital lessons, e-books and other materials from KICD, publishers and content creators.',
    homepageUrl: 'https://kec.ac.ke/',
    integrationStatus: 'needs_credentials',
    licenseSummary: 'Mixed: KICD-owned and third-party publisher content, each with its own terms. Not openly licensed by default.',
    termsNotes:
      'No public API credentials, embed agreement or data-sharing agreement is in place, so this build does not fetch, scrape, download or re-host KEC content. Use link-out records to the original KEC page (https://lms.kec.ac.ke/ hosts digital content) until an authorised API or embed agreement exists.',
    allowedUsage:
      'Create link-out records that send learners to the original KEC page with attribution. Hosting or embedding KEC content needs written permission or official API access first.',
    attributionRequired: true,
    requirements: [
      'Official API access or written permission from KICD / Kenya Education Cloud',
      'An authorised embed or content-sharing agreement',
      'A server-side KEC provider adapter (not built in this release)',
    ],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
  {
    id: BUILT_IN_SOURCE_IDS.kicdOer,
    name: 'KICD Open Educational Resources (OER)',
    kind: 'kicd_oer',
    organization: 'Kenya Institute of Curriculum Development (KICD)',
    description:
      'KICD OER platform (developed with support from the Communications Authority of Kenya) offering openly licensed courses for Pre-Primary, Primary, Junior and Senior School, including adapted resources for learners with special needs.',
    homepageUrl: 'https://oer.kec.ac.ke/',
    integrationStatus: 'link_only',
    licenseSummary:
      'Openly licensed for educational use under the KICD OER Terms of Use: free to download, modify and share with attribution to KICD; commercial use and resale are prohibited.',
    termsNotes:
      'No public API is documented. Openly licensed OER may be downloaded from oer.kec.ac.ke and uploaded here with attribution to KICD (and the original creator where named), provided use stays non-commercial. Record the exact source URL and licence in the resource record; note any changes you make when adapting the material.',
    allowedUsage:
      'Link to OER courses, or host downloaded/adapted OER with full attribution and a licence note under the KICD OER Terms of Use.',
    attributionRequired: true,
    requirements: [
      'Attribution to KICD (and the original creator) on every reused item',
      'Non-commercial educational use only',
      'A recorded source URL and licence note on the resource',
    ],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
  {
    id: BUILT_IN_SOURCE_IDS.publisher,
    name: 'Licensed publishers & partners',
    kind: 'publisher',
    organization: 'Approved publishers (e.g. KICD-approved course books)',
    description:
      'Commercial textbooks, revision kits, videos and e-books from publishers that can only be used under a signed licence or distribution agreement.',
    homepageUrl: '',
    integrationStatus: 'needs_agreement',
    licenseSummary: 'Proprietary — all rights reserved by the publisher unless a written licence says otherwise.',
    termsNotes:
      'Do not import, scan or upload publisher content until a signed licence or distribution agreement is on file. Use this registry to track sources and licences. Hosting is only permitted for records with licence status “Licensed proprietary (agreement on file)” and a licence note; otherwise create link-out records only. No publisher API or automated import is connected.',
    allowedUsage:
      'Track licensed imports manually, link out to publisher-authorised pages, and host only what the signed licence permits.',
    attributionRequired: true,
    requirements: [
      'Signed licence or distribution agreement with the publisher',
      'The licence terms and expiry recorded in the resource licence note',
      'A publisher API or import feed if automated import is wanted (not built in this release)',
    ],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
  {
    id: BUILT_IN_SOURCE_IDS.aiGenerated,
    name: 'AI Lesson Generator',
    kind: 'ai_generated',
    organization: 'Elimu KE (OpenAI-compatible provider)',
    description:
      'Original lessons drafted by an AI model through the admin/teacher lesson generator, then reviewed and approved by a human before publication.',
    homepageUrl: '',
    integrationStatus: 'needs_credentials',
    licenseSummary:
      'Original content generated for Elimu KE and reviewed by a named staff member before publication. No third-party text is intentionally reproduced.',
    termsNotes:
      'Output is drafted by an AI model and can contain mistakes. Reviewers must check accuracy, age-appropriateness, curriculum alignment and absence of copied copyrighted text before approving. The model name is recorded on each AI-drafted resource and AI drafts are never visible to learners before approval. The AI Lesson Generator page shows live connection status from the server.',
    allowedUsage: 'Generate lesson drafts for human review; publish only after an administrator approves them.',
    attributionRequired: false,
    requirements: [
      'OPENAI_API_KEY set in the server environment',
      'OPENAI_MODEL (optional, default gpt-4o-mini)',
      'OPENAI_BASE_URL (optional, for OpenAI-compatible providers)',
    ],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
  {
    id: BUILT_IN_SOURCE_IDS.educatorOriginals,
    name: 'Elimu KE originals & educator submissions',
    kind: 'educator_original',
    organization: 'Elimu KE',
    description:
      'Original study guides, lessons and revision notes written for Elimu KE or submitted by teachers and administrators on this platform.',
    homepageUrl: '',
    integrationStatus: 'local',
    licenseSummary: 'Original content owned by Elimu KE or the submitting educator, shared under Elimu KE’s educational-use terms.',
    termsNotes:
      'Submit only original content or content you have permission to share. Teachers confirm authorship on submission; use the licence note to record co-authors or sources of inspiration where relevant.',
    allowedUsage: 'Create, edit, review, publish, archive and attach uploaded files.',
    attributionRequired: false,
    requirements: [],
    isBuiltIn: true,
    createdAt: REGISTRY_DATE,
    updatedAt: REGISTRY_DATE,
  },
]

/** Returns the built-in registry (cloned so callers cannot mutate the constant). */
export function builtInSources(): ContentSource[] {
  return BUILT_IN_SOURCES.map((source) => ({ ...source, requirements: [...source.requirements] }))
}

/**
 * Merges stored sources with the built-in registry: built-ins always exist, and
 * any saved built-in record wins over the default (so wording changes persist).
 */
export function mergeSources(existing: ContentSource[] | undefined): ContentSource[] {
  const saved = Array.isArray(existing) ? existing : []
  const builtInIds = new Set(BUILT_IN_SOURCES.map((source) => source.id))
  const merged: ContentSource[] = []
  for (const builtIn of BUILT_IN_SOURCES) {
    const stored = saved.find((source) => source.id === builtIn.id)
    merged.push(
      stored
        ? {
            ...stored,
            ...builtIn,
            isBuiltIn: true,
            requirements: builtIn.requirements.length > 0 ? [...builtIn.requirements] : stored.requirements ?? [],
          }
        : { ...builtIn, requirements: [...builtIn.requirements] },
    )
  }
  for (const custom of saved) {
    if (builtInIds.has(custom.id)) continue
    merged.push({ ...custom, isBuiltIn: false, requirements: custom.requirements ?? [] })
  }
  return merged
}

export function findSource(sources: ContentSource[], sourceId: string | undefined): ContentSource | undefined {
  if (!sourceId) return undefined
  return sources.find((source) => source.id === sourceId) ?? BUILT_IN_SOURCES.find((source) => source.id === sourceId)
}

export function sourceName(sources: ContentSource[], sourceId: string | undefined): string {
  return findSource(sources, sourceId)?.name ?? 'Unknown source'
}

/** Sources an admin can create resources from (AI source is only available through the generator). */
export function selectableSources(sources: ContentSource[]): ContentSource[] {
  return sources.filter((source) => source.kind !== 'ai_generated')
}
