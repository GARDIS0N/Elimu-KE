/*
 * Content management rules: resource types, licences, review workflow,
 * normalisation of legacy records, upload validation and pure helpers shared by
 * the CMS, the library and the AI lesson generator.
 */

import { GRADES, getGrade, gradeName, levelOfGrade } from './curriculum-kit'
import { BUILT_IN_SOURCE_IDS, builtInSources, findSource, mergeSources } from './sources'
import type {
  Accent,
  AppDB,
  ContentSource,
  DeliveryMode,
  LessonContent,
  LessonExample,
  LessonQuizQuestion,
  LibraryResource,
  LicenseStatus,
  MediaKind,
  PracticeQuestion,
  ResourceAttachment,
  ResourceLike,
  ResourceType,
  ReviewAction,
  ReviewStatus,
  Strand,
  SubStrand,
  LearningArea,
} from './types'

export type StatusTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger' | 'golden' | 'violet' | 'outline'

/** XP awarded once when a learner marks a library lesson/material as complete. */
export const RESOURCE_COMPLETE_XP = 15

/* ------------------------------ Resource types ------------------------------ */

export const RESOURCE_TYPES: ResourceType[] = [
  'Lesson',
  'Study guide',
  'Revision notes',
  'Assessment',
  'Worksheet',
  'Video',
  'Audio',
  'Illustration',
  'E-book',
  'Career guide',
  'Curriculum design',
]

export const RESOURCE_TYPE_META: Record<ResourceType, { description: string; icon: string; accent: Accent }> = {
  Lesson: { description: 'Full curriculum-aligned lesson with objectives, explanations, examples, activities and practice.', icon: 'BookOpen', accent: 'forest' },
  'Study guide': { description: 'Readable guide that explains a topic in depth.', icon: 'FileText', accent: 'forest' },
  'Revision notes': { description: 'Short, focused notes for revising before a test.', icon: 'FileText', accent: 'teal' },
  Assessment: { description: 'Quiz, exercise or exam-style assessment.', icon: 'FileText', accent: 'violet' },
  Worksheet: { description: 'Printable or on-screen practice activity.', icon: 'FileText', accent: 'sky' },
  Video: { description: 'Authorised educational video (uploaded or embedded).', icon: 'BookOpen', accent: 'rose' },
  Audio: { description: 'Lesson audio or radio-style recording.', icon: 'Music', accent: 'amber' },
  Illustration: { description: 'Diagram, illustration or poster with alt text.', icon: 'Palette', accent: 'golden' },
  'E-book': { description: 'Digital book or multi-chapter reader.', icon: 'BookMarked', accent: 'orange' },
  'Career guide': { description: 'Pathways, careers and subject guidance.', icon: 'Compass', accent: 'violet' },
  'Curriculum design': { description: 'Official or reference curriculum designs and curriculum notes.', icon: 'GraduationCap', accent: 'golden' },
}

export function iconForType(type: ResourceType): string {
  return RESOURCE_TYPE_META[type]?.icon ?? 'FileText'
}

export function isResourceType(value: unknown): value is ResourceType {
  return typeof value === 'string' && (RESOURCE_TYPES as string[]).includes(value)
}

/* ------------------------------ Licences ------------------------------ */

export const LICENSE_STATUSES: LicenseStatus[] = [
  'original',
  'cc_by',
  'cc_by_sa',
  'cc_by_nc',
  'cc_by_nc_sa',
  'cc0',
  'public_domain',
  'official_public',
  'licensed',
  'all_rights_reserved',
  'unverified',
]

export interface LicenseMeta {
  label: string
  short: string
  description: string
  /** Whether the platform may store a copy of the content (body, uploads). */
  allowsHosting: boolean
  /** Whether hosting requires a licence note citing permission/terms. */
  requiresNote: boolean
  tone: StatusTone
}

export const LICENSE_META: Record<LicenseStatus, LicenseMeta> = {
  original: {
    label: 'Original content (created for Elimu KE)',
    short: 'Original',
    description: 'Written for Elimu KE or by the submitting educator. No third-party copyrighted material is reproduced.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'success',
  },
  cc_by: {
    label: 'Creative Commons — CC BY (attribution)',
    short: 'CC BY',
    description: 'Openly licensed for reuse with attribution to the creator.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'success',
  },
  cc_by_sa: {
    label: 'Creative Commons — CC BY-SA (attribution, share-alike)',
    short: 'CC BY-SA',
    description: 'Openly licensed for reuse with attribution; adaptations must use the same licence.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'success',
  },
  cc_by_nc: {
    label: 'Creative Commons — CC BY-NC (attribution, non-commercial)',
    short: 'CC BY-NC',
    description: 'Openly licensed for non-commercial educational use with attribution.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'info',
  },
  cc_by_nc_sa: {
    label: 'Creative Commons — CC BY-NC-SA (attribution, non-commercial, share-alike)',
    short: 'CC BY-NC-SA',
    description: 'Openly licensed for non-commercial reuse with attribution and share-alike.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'info',
  },
  cc0: {
    label: 'CC0 — public domain dedication',
    short: 'CC0',
    description: 'Dedicated to the public domain; no attribution required (credit is still good practice).',
    allowsHosting: true,
    requiresNote: false,
    tone: 'success',
  },
  public_domain: {
    label: 'Public domain',
    short: 'Public domain',
    description: 'Copyright has expired or the work is otherwise free of copyright restrictions.',
    allowsHosting: true,
    requiresNote: false,
    tone: 'success',
  },
  official_public: {
    label: 'Official KICD / public institution publication (per terms)',
    short: 'Official publication',
    description:
      'Published by KICD or another public institution. Only host a copy when the publisher’s terms allow it and describe those terms in the licence note.',
    allowsHosting: true,
    requiresNote: true,
    tone: 'golden',
  },
  licensed: {
    label: 'Licensed proprietary (agreement on file)',
    short: 'Licensed',
    description:
      'Commercial content used under a signed licence or distribution agreement. Record the licence reference, scope and expiry in the licence note.',
    allowsHosting: true,
    requiresNote: true,
    tone: 'violet',
  },
  all_rights_reserved: {
    label: 'All rights reserved — link out only',
    short: 'All rights reserved',
    description: 'Copyright belongs to a third party and no permission to host has been recorded. Create a link-out record instead.',
    allowsHosting: false,
    requiresNote: false,
    tone: 'danger',
  },
  unverified: {
    label: 'Licence not verified — link out only',
    short: 'Unverified',
    description: 'The licence has not been checked yet, so the content cannot be hosted on the platform. Use a link-out record or verify the licence first.',
    allowsHosting: false,
    requiresNote: false,
    tone: 'warning',
  },
}

export function licenseAllowsHosting(license: LicenseStatus): boolean {
  return Boolean(LICENSE_META[license]?.allowsHosting)
}

export function isLicenseStatus(value: unknown): value is LicenseStatus {
  return typeof value === 'string' && (LICENSE_STATUSES as string[]).includes(value)
}

export const DELIVERY_MODE_META: Record<DeliveryMode, { label: string; description: string }> = {
  hosted: {
    label: 'Host on Elimu KE',
    description: 'Store the lesson text, uploaded files or authorised media inside the platform (only for licences that permit hosting).',
  },
  link_out: {
    label: 'Link to the original',
    description: 'Keep only a title, description and link to the original source. No copied text or files are stored.',
  },
}

/* ------------------------------ Review workflow ------------------------------ */

export const REVIEW_STATUSES: ReviewStatus[] = ['draft', 'ai_draft', 'in_review', 'approved', 'changes_requested', 'archived']

export const REVIEW_STATUS_META: Record<ReviewStatus, { label: string; short: string; tone: StatusTone; description: string }> = {
  draft: { label: 'Draft', short: 'Draft', tone: 'neutral', description: 'Private to administrators and the author. Not visible to learners.' },
  ai_draft: { label: 'AI draft — not submitted', short: 'AI draft', tone: 'violet', description: 'Drafted with the AI lesson generator. Needs human editing and review before learners see it.' },
  in_review: { label: 'In review', short: 'In review', tone: 'warning', description: 'Waiting for an administrator to review and approve it.' },
  approved: { label: 'Approved & published', short: 'Approved', tone: 'success', description: 'Visible to learners in the Digital Library and search.' },
  changes_requested: { label: 'Changes requested', short: 'Changes requested', tone: 'danger', description: 'A reviewer asked for changes. The author can edit and resubmit.' },
  archived: { label: 'Archived', short: 'Archived', tone: 'neutral', description: 'Hidden from learners. Kept for records and can be restored as a draft.' },
}

export const REVIEW_ACTIONS: ReviewAction[] = ['submit', 'approve', 'request_changes', 'archive', 'restore']

export const REVIEW_ACTION_META: Record<ReviewAction, { label: string; from: ReviewStatus[]; tone: 'primary' | 'secondary' | 'danger' }> = {
  submit: { label: 'Submit for review', from: ['draft', 'ai_draft', 'changes_requested'], tone: 'primary' },
  approve: { label: 'Approve & publish', from: ['draft', 'ai_draft', 'in_review', 'changes_requested'], tone: 'primary' },
  request_changes: { label: 'Request changes', from: ['in_review', 'ai_draft'], tone: 'secondary' },
  archive: { label: 'Archive', from: ['draft', 'ai_draft', 'in_review', 'approved', 'changes_requested'], tone: 'danger' },
  restore: { label: 'Restore as draft', from: ['archived'], tone: 'secondary' },
}

export function canApplyReviewAction(status: ReviewStatus, action: ReviewAction): boolean {
  return Boolean(REVIEW_ACTION_META[action]?.from.includes(status))
}

/** Legacy `status` value mirrored from the workflow state so old screens stay consistent. */
export function legacyStatusFor(reviewStatus: ReviewStatus): LibraryResource['status'] {
  if (reviewStatus === 'approved') return 'published'
  if (reviewStatus === 'changes_requested') return 'rejected'
  return 'pending'
}

export function isReviewStatus(value: unknown): value is ReviewStatus {
  return typeof value === 'string' && (REVIEW_STATUSES as string[]).includes(value)
}

/** Statuses a learner must never see. */
export function isPubliclyVisible(resource: LibraryResource): boolean {
  return resource.reviewStatus === 'approved' && resource.status === 'published' && !resource.reviewNote?.startsWith('[archived]')
}

/** Whether a user may open a resource in the library (full preview for admins/authors). */
export function canViewResource(resource: LibraryResource, viewer: { id: string; role: string } | null): boolean {
  if (!viewer) return isPubliclyVisible(resource)
  if (viewer.role === 'admin') return true
  if (resource.submittedBy && resource.submittedBy === viewer.id) return true
  return isPubliclyVisible(resource)
}

/** Whether a resource should be listed on the Digital Library page for this viewer. */
export function isVisibleInLibrary(resource: LibraryResource, viewer: { id: string; role: string } | null): boolean {
  if (viewer?.role === 'admin') return true
  if (viewer && resource.submittedBy === viewer.id) return resource.reviewStatus !== 'archived'
  if (isPubliclyVisible(resource)) return true
  return Boolean(viewer && viewer.role === 'teacher' && resource.submittedBy === viewer.id && resource.reviewStatus !== 'archived')
}

/** Admin can edit anything; teachers can edit their own unpublished work. */
export function canEditResource(resource: LibraryResource, viewer: { id: string; role: string } | null): boolean {
  if (!viewer) return false
  if (viewer.role === 'admin') return true
  if (viewer.role !== 'teacher' || resource.submittedBy !== viewer.id) return false
  return ['draft', 'ai_draft', 'changes_requested'].includes(resource.reviewStatus)
}

/* ------------------------------ Media & uploads ------------------------------ */

export const MEDIA_KINDS: MediaKind[] = ['pdf', 'image', 'video_upload', 'audio_upload', 'video_link', 'audio_link', 'link']

export const UPLOAD_MEDIA_KINDS: MediaKind[] = ['pdf', 'image', 'video_upload', 'audio_upload']
export const EXTERNAL_MEDIA_KINDS: MediaKind[] = ['video_link', 'audio_link', 'link']

export const MEDIA_KIND_META: Record<MediaKind, { label: string; upload: boolean; description: string }> = {
  pdf: { label: 'PDF document', upload: true, description: 'Printable notes, worksheets, official curriculum design PDFs or licensed excerpts.' },
  image: { label: 'Image / diagram', upload: true, description: 'Diagrams, illustrations or photos you created or are licensed to use. Always add alt text.' },
  video_upload: { label: 'Uploaded video', upload: true, description: 'Short original or licensed video clips (MP4/WebM). Keep files small for low-bandwidth learners.' },
  audio_upload: { label: 'Uploaded audio', upload: true, description: 'Original or licensed audio lessons and radio-style recordings.' },
  video_link: { label: 'External video link', upload: false, description: 'Link to an authorised video page. Use the embed option only when embedding is permitted.' },
  audio_link: { label: 'External audio link', upload: false, description: 'Link to an authorised audio page or file.' },
  link: { label: 'External link', upload: false, description: 'Link to a related website, interactive activity or open resource.' },
}

export const MAX_UPLOAD_BYTES: Record<'pdf' | 'image' | 'video_upload' | 'audio_upload', number> = {
  pdf: 15 * 1024 * 1024,
  image: 5 * 1024 * 1024,
  video_upload: 40 * 1024 * 1024,
  audio_upload: 15 * 1024 * 1024,
}

const MIME_RULES: Record<'pdf' | 'image' | 'video_upload' | 'audio_upload', { types: string[]; extensions: string[] }> = {
  pdf: { types: ['application/pdf'], extensions: ['.pdf'] },
  image: { types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'], extensions: ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
  video_upload: { types: ['video/mp4', 'video/webm', 'video/ogg'], extensions: ['.mp4', '.webm', '.ogv'] },
  audio_upload: { types: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/x-m4a'], extensions: ['.mp3', '.wav', '.ogg', '.m4a', '.aac'] },
}

export const UPLOAD_ACCEPT: Record<'pdf' | 'image' | 'video_upload' | 'audio_upload', string> = {
  pdf: '.pdf,application/pdf',
  image: '.png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif',
  video_upload: '.mp4,.webm,.ogv,video/mp4,video/webm,video/ogg',
  audio_upload: '.mp3,.wav,.ogg,.m4a,.aac,audio/*',
}

export function isUploadKind(kind: MediaKind): kind is 'pdf' | 'image' | 'video_upload' | 'audio_upload' {
  return (UPLOAD_MEDIA_KINDS as MediaKind[]).includes(kind)
}

export interface UploadLike {
  name: string
  type: string
  size: number
}

/** Returns a friendly error message, or null when the file may be uploaded as this kind. */
export function validateUpload(kind: MediaKind, file: UploadLike): string | null {
  if (!isUploadKind(kind)) return 'This media type is not an upload.'
  const rules = MIME_RULES[kind]
  const meta = MEDIA_KIND_META[kind]
  const name = file.name.toLowerCase()
  const extOk = rules.extensions.some((ext) => name.endsWith(ext))
  const typeOk = file.type ? rules.types.includes(file.type.toLowerCase()) : false
  if (!extOk && !typeOk) {
    return `${meta.label} must be one of: ${rules.extensions.join(', ')}. This file does not look like a supported ${meta.label.toLowerCase()}.`
  }
  if (file.size <= 0) return 'The file is empty.'
  if (file.size > MAX_UPLOAD_BYTES[kind]) {
    return `The file is too large (${formatBytes(file.size)}). The limit for ${meta.label.toLowerCase()}s is ${formatBytes(MAX_UPLOAD_BYTES[kind])}.`
  }
  return null
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/* ------------------------------ URLs & text helpers ------------------------------ */

export function isValidHttpUrl(value: string | undefined | null): boolean {
  if (!value) return false
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function parseLines(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*[-•*]\s+/, '').trim())
    .filter(Boolean)
}

export function linesToText(items: string[] | undefined): string {
  return (items ?? []).join('\n')
}

export function parseTags(text: string): string[] {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const part of text.split(/[,\n]+/)) {
    const tag = part.trim().replace(/^#+/, '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 32)
    if (tag && !seen.has(tag)) {
      seen.add(tag)
      tags.push(tag)
    }
    if (tags.length >= 12) break
  }
  return tags
}

/**
 * Parses the textarea format used by the lesson editor:
 * blocks are separated by blank lines; a block where every line starts with
 * "- ", "• " or "* " becomes a bullet list, otherwise it is a paragraph.
 */
export function parseSectionText(text: string): { paragraphs: string[]; bullets?: string[] } {
  const paragraphs: string[] = []
  const bullets: string[] = []
  for (const rawBlock of text.split(/\n\s*\n/)) {
    const lines = rawBlock
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length === 0) continue
    const isBulletBlock = lines.every((line) => /^([-•*])\s+/.test(line))
    if (isBulletBlock) {
      for (const line of lines) bullets.push(line.replace(/^[-•*]\s+/, '').trim())
    } else {
      paragraphs.push(lines.join(' '))
    }
  }
  return bullets.length > 0 ? { paragraphs, bullets } : { paragraphs }
}

/** Inverse of parseSectionText for editing existing sections. */
export function sectionToEditorText(section: { paragraphs: string[]; bullets?: string[] }): string {
  const blocks: string[] = []
  const paragraphs = (section.paragraphs ?? []).filter((p) => p.trim().length > 0)
  const bullets = (section.bullets ?? []).filter((b) => b.trim().length > 0)
  if (paragraphs.length > 0) blocks.push(paragraphs.join('\n\n'))
  if (bullets.length > 0) blocks.push(bullets.map((bullet) => `- ${bullet}`).join('\n'))
  return blocks.join('\n\n')
}

function cleanStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return fallback
  return value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean)
}

function cleanSections(value: unknown): LessonContent['sections'] {
  if (!Array.isArray(value)) return []
  const sections: LessonContent['sections'] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as { heading?: unknown; paragraphs?: unknown; bullets?: unknown }
    const heading = typeof raw.heading === 'string' ? raw.heading.trim() : ''
    const paragraphs = cleanStringArray(raw.paragraphs)
    const bullets = cleanStringArray(raw.bullets)
    if (paragraphs.length === 0 && bullets.length === 0) continue
    sections.push({ heading: heading || 'Notes', paragraphs, ...(bullets.length > 0 ? { bullets } : {}) })
  }
  return sections
}

export function emptyLessonContent(): LessonContent {
  return {
    introduction: '',
    objectives: [],
    sections: [{ heading: '', paragraphs: [] }],
    examples: [],
    realLifeApplications: [],
    activities: [],
    practiceQuestions: [],
    quizQuestions: [],
    summary: '',
    keyPoints: [],
  }
}

/** Normalises partial/legacy lesson content into the full structure with stable fallback ids. */
export function normalizeLessonContent(input: Partial<LessonContent> | undefined): LessonContent {
  const raw = input ?? {}
  const examples: LessonExample[] = (Array.isArray(raw.examples) ? raw.examples : [])
    .map((example, index) => {
      const e = example as Partial<LessonExample>
      const prompt = typeof e.prompt === 'string' ? e.prompt.trim() : ''
      const steps = cleanStringArray(e.steps)
      if (!prompt && steps.length === 0) return null
      return {
        id: typeof e.id === 'string' && e.id ? e.id : `ex-${index + 1}`,
        prompt,
        steps,
        ...(typeof e.answer === 'string' && e.answer.trim() ? { answer: e.answer.trim() } : {}),
      } satisfies LessonExample
    })
    .filter((item): item is LessonExample => item !== null)

  const practiceQuestions: PracticeQuestion[] = (Array.isArray(raw.practiceQuestions) ? raw.practiceQuestions : [])
    .map((question, index) => {
      const q = question as Partial<PracticeQuestion>
      const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : ''
      const answer = typeof q.answer === 'string' ? q.answer.trim() : ''
      if (!prompt) return null
      return {
        id: typeof q.id === 'string' && q.id ? q.id : `pq-${index + 1}`,
        prompt,
        answer,
        ...(typeof q.explanation === 'string' && q.explanation.trim() ? { explanation: q.explanation.trim() } : {}),
      } satisfies PracticeQuestion
    })
    .filter((item): item is PracticeQuestion => item !== null)

  const quizQuestions: LessonQuizQuestion[] = (Array.isArray(raw.quizQuestions) ? raw.quizQuestions : [])
    .map((question, index) => {
      const q = question as Partial<LessonQuizQuestion>
      const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : ''
      if (!prompt) return null
      const options = cleanStringArray(q.options)
      while (options.length < 4) options.push(`Option ${String.fromCharCode(65 + options.length)}`)
      const trimmedOptions = options.slice(0, 4)
      const correctIndex = Math.max(0, Math.min(3, Math.round(Number(q.correctIndex) || 0)))
      return {
        id: typeof q.id === 'string' && q.id ? q.id : `qz-${index + 1}`,
        prompt,
        options: trimmedOptions,
        correctIndex,
        explanation: typeof q.explanation === 'string' ? q.explanation.trim() : '',
      } satisfies LessonQuizQuestion
    })
    .filter((item): item is LessonQuizQuestion => item !== null)

  return {
    introduction: typeof raw.introduction === 'string' ? raw.introduction.trim() : '',
    objectives: cleanStringArray(raw.objectives),
    sections: cleanSections(raw.sections),
    examples,
    realLifeApplications: cleanStringArray(raw.realLifeApplications),
    activities: cleanStringArray(raw.activities),
    practiceQuestions,
    quizQuestions,
    summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
    keyPoints: cleanStringArray(raw.keyPoints),
  }
}

export function lessonHasContent(lesson: LessonContent | undefined): boolean {
  if (!lesson) return false
  return Boolean(
    lesson.introduction ||
      lesson.objectives.length ||
      lesson.sections.some((section) => section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0) ||
      lesson.examples.length ||
      lesson.realLifeApplications.length ||
      lesson.activities.length ||
      lesson.practiceQuestions.length ||
      lesson.quizQuestions.length ||
      lesson.summary ||
      lesson.keyPoints.length,
  )
}

/** Reading sections derived from a structured lesson (mirrors the explanations). */
export function bodyFromLesson(lesson: LessonContent): LibraryResource['body'] {
  return lesson.sections
    .filter((section) => section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0)
    .map((section) => ({ heading: section.heading || 'Explanation', paragraphs: section.paragraphs, ...(section.bullets?.length ? { bullets: section.bullets } : {}) }))
}

function cleanBody(value: unknown): LibraryResource['body'] {
  if (!Array.isArray(value)) return []
  const body: LibraryResource['body'] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as { heading?: unknown; paragraphs?: unknown; bullets?: unknown }
    const heading = typeof raw.heading === 'string' ? raw.heading.trim() : ''
    const paragraphs = cleanStringArray(raw.paragraphs)
    const bullets = cleanStringArray(raw.bullets)
    if (paragraphs.length === 0 && bullets.length === 0) continue
    body.push({ heading: heading || 'Notes', paragraphs, ...(bullets.length > 0 ? { bullets } : {}) })
  }
  return body
}

/** Counts words across everything a learner reads in the resource. */
export function resourceWordCount(resource: Pick<LibraryResource, 'title' | 'description' | 'body' | 'lesson'>): number {
  const parts: string[] = [resource.title, resource.description]
  for (const section of resource.body ?? []) parts.push(section.heading, ...section.paragraphs, ...(section.bullets ?? []))
  const lesson = resource.lesson
  if (lesson) {
    parts.push(lesson.introduction, lesson.summary, ...lesson.objectives, ...lesson.keyPoints)
    for (const section of lesson.sections) parts.push(section.heading, ...section.paragraphs, ...(section.bullets ?? []))
    for (const example of lesson.examples) parts.push(example.prompt, ...example.steps, example.answer ?? '')
    parts.push(...lesson.realLifeApplications, ...lesson.activities)
    for (const q of lesson.practiceQuestions) parts.push(q.prompt, q.answer, q.explanation ?? '')
    for (const q of lesson.quizQuestions) parts.push(q.prompt, ...q.options, q.explanation)
  }
  return parts.join(' ').split(/\s+/).filter(Boolean).length
}

export function readMinFor(resource: Pick<LibraryResource, 'title' | 'description' | 'body' | 'lesson'>): number {
  return Math.max(1, Math.round(resourceWordCount(resource) / 200))
}

/* ------------------------------ Normalisation ------------------------------ */

function cleanCache(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Fills CMS defaults onto legacy resources (seeded library items and data saved
 * by earlier versions of the app) without touching custom CMS fields.
 */
export function normalizeResource(input: ResourceLike): LibraryResource {
  const createdAt = input.createdAt || new Date().toISOString()
  const type: ResourceType = isResourceType(input.type) ? input.type : 'Study guide'
  const lesson = input.lesson ? normalizeLessonContent(input.lesson) : undefined
  const hasLesson = lesson && lessonHasContent(lesson) ? lesson : undefined

  let reviewStatus: ReviewStatus
  if (isReviewStatus(input.reviewStatus)) {
    reviewStatus = input.reviewStatus
  } else if (input.status === 'published') {
    reviewStatus = 'approved'
  } else if (input.status === 'rejected') {
    reviewStatus = 'changes_requested'
  } else {
    reviewStatus = 'in_review'
  }
  if (reviewStatus === 'approved' && input.status === 'pending' && !input.reviewedAt && !input.reviewStatus) {
    reviewStatus = 'in_review'
  }

  let body = cleanBody(input.body)
  if (body.length === 0 && hasLesson) body = bodyFromLesson(hasLesson)

  const fallbackSourceId = input.aiModel ? BUILT_IN_SOURCE_IDS.aiGenerated : BUILT_IN_SOURCE_IDS.educatorOriginals
  const sourceId = typeof input.sourceId === 'string' && input.sourceId ? input.sourceId : fallbackSourceId
  const registrySource = builtInSources().find((source) => source.id === sourceId)

  const deliveryMode: DeliveryMode = input.deliveryMode === 'link_out' ? 'link_out' : 'hosted'
  const licenseStatus: LicenseStatus = isLicenseStatus(input.licenseStatus) ? input.licenseStatus : 'original'
  const publicationDate =
    typeof input.publicationDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(input.publicationDate) ? input.publicationDate.slice(0, 10) : createdAt.slice(0, 10)

  const base = {
    ...input,
    id: input.id,
    title: input.title.trim(),
    description: input.description.trim(),
    type,
    levelId: input.levelId || levelOfGrade(input.gradeIds?.[0] ?? 'g7'),
    gradeIds: cleanStringArray(input.gradeIds),
    accent: input.accent ?? 'forest',
    icon: input.icon || iconForType(type),
    body,
    tags: cleanStringArray(input.tags),
    createdAt,
    objectives: cleanStringArray(input.objectives).length > 0 ? cleanStringArray(input.objectives) : (hasLesson?.objectives ?? []),
    ...(hasLesson ? { lesson: hasLesson } : {}),
    sourceId,
    sourceName: cleanCache(input.sourceName) || registrySource?.name || 'Unknown source',
    author: cleanCache(input.author) || cleanCache(input.submittedByName) || 'Elimu KE content team',
    deliveryMode,
    licenseStatus,
    ...(cleanCache(input.licenseNotes) ? { licenseNotes: cleanCache(input.licenseNotes) } : {}),
    publicationDate,
    reviewStatus,
    status: legacyStatusFor(reviewStatus),
    attachments: Array.isArray(input.attachments) ? input.attachments.filter(Boolean) : [],
    updatedAt: input.updatedAt || createdAt,
  } as LibraryResource

  if (!base.readMin || base.readMin < 1) base.readMin = readMinFor(base)
  if (!base.areaId && !base.areaName) {
    // legacy "General" resources keep no area unless provided
  }
  return base
}

/** Normalises a loaded database: source registry is merged with built-ins and resources are migrated. */
export function normalizeDb(db: AppDB): AppDB {
  return {
    ...db,
    sources: mergeSources(db.sources),
    resources: Array.isArray(db.resources) ? db.resources.map((resource) => normalizeResource(resource)) : [],
  }
}

/* ------------------------------ Validation rules ------------------------------ */

export interface ResourceSaveInput {
  id?: string
  title: string
  description: string
  type: ResourceType
  gradeIds: string[]
  areaId?: string
  areaName?: string
  strandId?: string
  strandTitle?: string
  subStrandId?: string
  subStrandTitle?: string
  topicTitle?: string
  objectives?: string[]
  lesson?: LessonContent
  body?: LibraryResource['body']
  sourceId: string
  author?: string
  sourceUrl?: string
  deliveryMode: DeliveryMode
  licenseStatus: LicenseStatus
  licenseNotes?: string
  publicationDate?: string
  tags?: string[]
  accent?: Accent
  attachments?: ResourceAttachment[]
  aiModel?: string
  /** Submit to the review queue after saving. */
  submitForReview?: boolean
  /** Admin only: approve and publish immediately after saving. */
  publishNow?: boolean
}

function hasHostedSubstance(resource: Pick<LibraryResource, 'body' | 'lesson' | 'attachments'>): boolean {
  const bodyText = resource.body.some((section) => section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0)
  return bodyText || lessonHasContent(resource.lesson) || resource.attachments.length > 0
}

export function externalUrlOf(resource: Pick<LibraryResource, 'sourceUrl' | 'attachments'>): string | undefined {
  if (isValidHttpUrl(resource.sourceUrl)) return resource.sourceUrl?.trim()
  const link = resource.attachments.find((attachment) => !isUploadKind(attachment.kind) && isValidHttpUrl(attachment.url))
  return link?.url?.trim()
}

/**
 * Explains why a resource cannot be approved/published yet, or returns null when
 * it is ready. This is the single gate used for "submit for review" and "approve".
 */
export function publishBlockReason(resource: LibraryResource): string | null {
  if (resource.title.trim().length < 5) return 'Give the resource a clear title (at least 5 characters).'
  if (resource.description.trim().length < 10) return 'Add a short description of at least 10 characters.'
  if (!RESOURCE_TYPES.includes(resource.type)) return 'Choose a valid resource type.'
  if (!resource.sourceId || !findSource(builtInSources(), resource.sourceId)) {
    if (resource.sourceId === '') return 'Choose a content source (or add one under Content sources).'
  }
  if (resource.gradeIds.length === 0) return 'Select at least one grade.'
  if (resource.gradeIds.some((gradeId) => !GRADES.some((grade) => grade.id === gradeId))) return 'One of the selected grades is not valid.'
  if (!resource.author.trim()) return 'Add an author or creator name.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(resource.publicationDate)) return 'Add a valid publication date.'

  const uploads = resource.attachments.filter((attachment) => isUploadKind(attachment.kind) || Boolean(attachment.blobKey))
  const links = resource.attachments.filter((attachment) => !isUploadKind(attachment.kind))
  for (const link of links) {
    if (!isValidHttpUrl(link.url)) return `The link “${link.title}” needs a valid http(s) address.`
  }

  if (resource.deliveryMode === 'link_out') {
    if (resource.body.length > 0 || resource.lesson || uploads.length > 0) {
      return 'Link-out resources must not store copied text, lessons or uploaded files. Remove the stored content or switch to “Host on Elimu KE” with a licence that permits hosting.'
    }
    if (!externalUrlOf(resource)) return 'Link-out resources need a valid http(s) link to the original source.'
    return null
  }

  // Hosted resources
  if (!licenseAllowsHosting(resource.licenseStatus)) {
    return `The licence “${LICENSE_META[resource.licenseStatus].short}” does not allow hosting this content on Elimu KE. Verify the licence or create a link-out record instead.`
  }
  if (LICENSE_META[resource.licenseStatus].requiresNote && (resource.licenseNotes ?? '').trim().length < 8) {
    return `Add a licence note for “${LICENSE_META[resource.licenseStatus].short}” citing the permission, agreement reference or publisher terms.`
  }
  if (!hasHostedSubstance(resource)) return 'Add lesson text, objectives, uploaded media or an authorised link before publishing.'

  if (resource.type === 'Lesson') {
    if (resource.objectives.length === 0) return 'A lesson needs at least one learning objective.'
    if (!resource.areaName?.trim() && !resource.areaId) return 'Link the lesson to a learning area.'
    if (!resource.strandTitle?.trim() && !resource.strandId) return 'Link the lesson to a strand.'
    if (!resource.subStrandTitle?.trim() && !resource.subStrandId) return 'Link the lesson to a sub-strand.'
    if (!resource.lesson || resource.lesson.sections.filter((section) => section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0).length === 0) {
      return 'A lesson needs at least one explanation section.'
    }
    if (resource.lesson.summary.trim().length < 10) return 'Add a lesson summary (at least 10 characters).'
  }
  return null
}

/** Basic checks applied when saving any resource (draft or otherwise). */
export function saveBlockReason(input: {
  title: string
  description: string
  type: ResourceType
  gradeIds: string[]
  deliveryMode: DeliveryMode
  licenseStatus: LicenseStatus
  licenseNotes?: string
  sourceUrl?: string
  attachments: ResourceAttachment[]
  body: LibraryResource['body']
  lesson?: LessonContent
}): string | null {
  if (input.title.trim().length < 5) return 'Give the resource a clear title (at least 5 characters).'
  if (input.title.trim().length > 140) return 'Keep the title under 140 characters.'
  if (input.description.trim().length < 10) return 'Add a short description of at least 10 characters.'
  if (input.description.trim().length > 800) return 'Keep the description under 800 characters.'
  if (!isResourceType(input.type)) return 'Choose a valid resource type.'
  if (input.gradeIds.length === 0) return 'Select at least one grade.'
  if (input.gradeIds.some((gradeId) => !getGrade(gradeId))) return 'One of the selected grades is not valid.'
  if (!isLicenseStatus(input.licenseStatus)) return 'Choose a valid licence status.'

  const uploads = input.attachments.filter((attachment) => isUploadKind(attachment.kind) || Boolean(attachment.blobKey))
  if (input.deliveryMode === 'link_out') {
    if (!isValidHttpUrl(input.sourceUrl) && !input.attachments.some((attachment) => !isUploadKind(attachment.kind) && isValidHttpUrl(attachment.url))) {
      return 'Add a valid http(s) link to the original resource.'
    }
    if (input.body.length > 0 || lessonHasContent(input.lesson) || uploads.length > 0) {
      return 'Link-out records can only hold a title, description and link. Remove the stored lesson text or uploaded files.'
    }
    return null
  }
  if (!licenseAllowsHosting(input.licenseStatus)) {
    return `The licence “${LICENSE_META[input.licenseStatus].short}” does not allow hosting content on Elimu KE. If you have permission, update the licence status and add a licence note; otherwise use “Link to the original”.`
  }
  if (LICENSE_META[input.licenseStatus].requiresNote && (input.licenseNotes ?? '').trim().length < 8) {
    return `Add a licence note for “${LICENSE_META[input.licenseStatus].short}” citing the permission, agreement reference or publisher terms.`
  }
  for (const link of input.attachments) {
    if (!isUploadKind(link.kind) && !isValidHttpUrl(link.url)) return `The link “${link.title || 'External link'}” needs a valid http(s) address.`
    if (isUploadKind(link.kind) && !link.blobKey) return `The upload “${link.title || 'file'}” is missing its stored file. Remove it and upload again.`
  }
  return null
}

/** A lesson is "AI-drafted" when created by the AI source or flagged with an AI model. */
export function isAiDrafted(resource: Pick<LibraryResource, 'sourceId' | 'aiModel'>): boolean {
  return resource.sourceId === BUILT_IN_SOURCE_IDS.aiGenerated || Boolean(resource.aiModel)
}

/* ------------------------------ Curriculum path helpers ------------------------------ */

export interface CurriculumPath {
  area?: LearningArea
  strand?: Strand
  subStrand?: SubStrand
}

export function resolveCurriculumPath(
  areas: LearningArea[],
  resource: Pick<LibraryResource, 'areaId' | 'strandId' | 'subStrandId' | 'strandTitle' | 'subStrandTitle'>,
): CurriculumPath {
  const area = resource.areaId ? areas.find((item) => item.id === resource.areaId) : undefined
  let strand = resource.strandId && area ? area.strands.find((item) => item.id === resource.strandId) : undefined
  if (!strand && area && resource.strandTitle) strand = area.strands.find((item) => item.title.toLowerCase() === resource.strandTitle?.toLowerCase())
  let subStrand = resource.subStrandId && strand ? strand.subStrands.find((item) => item.id === resource.subStrandId) : undefined
  if (!subStrand && strand && resource.subStrandTitle) {
    subStrand = strand.subStrands.find((item) => item.title.toLowerCase() === resource.subStrandTitle?.toLowerCase())
  }
  return { area, strand, subStrand }
}

export function curriculumPathLabel(resource: Pick<LibraryResource, 'areaName' | 'strandTitle' | 'subStrandTitle'>): string {
  const parts = [resource.areaName, resource.strandTitle, resource.subStrandTitle].map((part) => (part ?? '').trim()).filter(Boolean)
  return parts.length > 0 ? parts.join(' › ') : 'General'
}

export function gradeRangeLabel(resource: Pick<LibraryResource, 'gradeIds'>): string {
  return resource.gradeIds.length > 0 ? resource.gradeIds.map((gradeId) => gradeName(gradeId)).join(', ') : 'No grade'
}

/* ------------------------------ Search & stats helpers ------------------------------ */

export function resourceSearchText(resource: LibraryResource): string {
  const parts: string[] = [
    resource.title,
    resource.description,
    resource.type,
    resource.areaName ?? '',
    resource.strandTitle ?? '',
    resource.subStrandTitle ?? '',
    resource.topicTitle ?? '',
    resource.author,
    resource.sourceName,
    resource.aiModel ?? '',
    ...resource.tags,
    ...resource.objectives,
  ]
  const lesson = resource.lesson
  if (lesson) {
    parts.push(
      lesson.introduction,
      lesson.summary,
      ...lesson.keyPoints,
      ...lesson.realLifeApplications,
      ...lesson.activities,
    )
    for (const section of lesson.sections) parts.push(section.heading, ...section.paragraphs, ...(section.bullets ?? []))
    for (const example of lesson.examples) parts.push(example.prompt, ...example.steps, example.answer ?? '')
    for (const pq of lesson.practiceQuestions) parts.push(pq.prompt, pq.answer, pq.explanation ?? '')
    for (const qz of lesson.quizQuestions) parts.push(qz.prompt, ...qz.options, qz.explanation)
  }
  for (const section of resource.body) parts.push(section.heading, ...section.paragraphs, ...(section.bullets ?? []))
  return parts.join(' ').toLowerCase()
}

export interface ContentStats {
  total: number
  approved: number
  inReview: number
  aiDrafts: number
  changesRequested: number
  drafts: number
  archived: number
  linkOut: number
  bySource: Record<string, number>
  byType: Record<string, number>
  uploads: number
  awaitingDecision: number
}

export function contentStats(resources: LibraryResource[]): ContentStats {
  const stats: ContentStats = {
    total: resources.length,
    approved: 0,
    inReview: 0,
    aiDrafts: 0,
    changesRequested: 0,
    drafts: 0,
    archived: 0,
    linkOut: 0,
    bySource: {},
    byType: {},
    uploads: 0,
    awaitingDecision: 0,
  }
  for (const resource of resources) {
    stats.approved += resource.reviewStatus === 'approved' ? 1 : 0
    stats.inReview += resource.reviewStatus === 'in_review' ? 1 : 0
    stats.aiDrafts += resource.reviewStatus === 'ai_draft' ? 1 : 0
    stats.changesRequested += resource.reviewStatus === 'changes_requested' ? 1 : 0
    stats.drafts += resource.reviewStatus === 'draft' ? 1 : 0
    stats.archived += resource.reviewStatus === 'archived' ? 1 : 0
    stats.linkOut += resource.deliveryMode === 'link_out' ? 1 : 0
    stats.bySource[resource.sourceId] = (stats.bySource[resource.sourceId] ?? 0) + 1
    stats.byType[resource.type] = (stats.byType[resource.type] ?? 0) + 1
    stats.uploads += resource.attachments.filter((attachment) => isUploadKind(attachment.kind)).length
  }
  stats.awaitingDecision = stats.inReview + stats.aiDrafts
  return stats
}

/** Plain-text excerpt for review cards. */
export function resourceExcerpt(resource: LibraryResource, max = 220): string {
  const source = resource.type === 'Lesson' && resource.lesson?.introduction ? resource.lesson.introduction : resource.description
  return source.length > max ? `${source.slice(0, max - 1).trimEnd()}…` : source
}

/** Suggests a default accent colour for a new resource of this type. */
export function defaultAccentForType(type: ResourceType): Accent {
  return RESOURCE_TYPE_META[type]?.accent ?? 'forest'
}

/** Returns sources that reference a given source kind, used for registry hints. */
export function sourcesByKind(sources: ContentSource[], kind: ContentSource['kind']): ContentSource[] {
  return sources.filter((source) => source.kind === kind)
}
