import { describe, expect, it } from 'vitest'
import {
  MAX_UPLOAD_BYTES,
  RESOURCE_TYPES,
  REVIEW_ACTION_META,
  canApplyReviewAction,
  contentStats,
  externalUrlOf,
  isVisibleInLibrary,
  isValidHttpUrl,
  lessonHasContent,
  licenseAllowsHosting,
  normalizeDb,
  normalizeLessonContent,
  normalizeResource,
  parseLines,
  parseSectionText,
  parseTags,
  publishBlockReason,
  canEditResource,
  canViewResource,
  isPubliclyVisible,
  resourceSearchText,
  saveBlockReason,
  sectionToEditorText,
  validateUpload,
} from './content'
import { BUILT_IN_SOURCE_IDS, builtInSources, mergeSources } from './sources'
import { generatedLessonSchema, lessonContentFromGenerated, type GeneratedLesson } from './lesson-schema'
import { emptyLessonDraft, lessonContentFromDraft, lessonDraftFromContent } from '@/components/content/lesson-draft'
import { BASE_RESOURCES } from './library'
import type { LessonContent, ResourceLike, ResourceAttachment } from './types'

const NOW = '2026-02-10T08:00:00.000Z'

function makeResource(overrides: Partial<ResourceLike> = {}) {
  return normalizeResource({
    id: 'res-test',
    title: 'Equivalent Fractions Lesson',
    description: 'A complete lesson on equivalent fractions for Grade 7 learners.',
    type: 'Study guide',
    levelId: 'junior',
    gradeIds: ['g7'],
    accent: 'forest',
    icon: 'FileText',
    body: [{ heading: 'Overview', paragraphs: ['Fractions name equal parts of a whole.'] }],
    tags: ['fractions'],
    createdAt: NOW,
    ...overrides,
  })
}

function fullLesson(): LessonContent {
  return {
    introduction: 'In this lesson you will learn how fractions with different denominators can name the same amount.',
    objectives: ['Identify equivalent fractions', 'Simplify fractions to lowest terms'],
    sections: [
      {
        heading: 'What are equivalent fractions?',
        paragraphs: ['Equivalent fractions have the same value even though they look different.'],
        bullets: ['1/2 = 2/4 = 4/8'],
      },
    ],
    examples: [{ id: 'ex-1', prompt: 'Show that 1/2 equals 2/4.', steps: ['Multiply numerator and denominator by 2.', '1×2 / 2×2 = 2/4.'], answer: 'Yes, they are equivalent.' }],
    realLifeApplications: ['Sharing a chapati equally between two or four friends.'],
    activities: ['Fold paper strips to show halves, quarters and eighths.'],
    practiceQuestions: [{ id: 'pq-1', prompt: 'Write two fractions equivalent to 1/3.', answer: '2/6 and 3/9', explanation: 'Multiply top and bottom by the same number.' }],
    quizQuestions: [
      { id: 'qz-1', prompt: 'Which fraction is equivalent to 1/2?', options: ['2/3', '2/4', '3/5', '1/4'], correctIndex: 1, explanation: '2/4 simplifies to 1/2.' },
      { id: 'qz-2', prompt: 'Simplify 6/8.', options: ['3/4', '2/3', '6/8', '1/2'], correctIndex: 0, explanation: 'Divide both parts by 2.' },
    ],
    summary: 'Equivalent fractions name the same amount; multiply or divide both parts by the same number.',
    keyPoints: ['Multiply or divide the numerator and denominator by the same number.', 'Always simplify your final answer.'],
  }
}

function hostedLesson(overrides: Partial<ResourceLike> = {}) {
  return makeResource({
    type: 'Lesson',
    areaId: 'g7-math',
    areaName: 'Mathematics',
    strandId: 'g7-math-strand-1',
    strandTitle: 'Numbers',
    subStrandId: 'g7-math-strand-1-sub-1',
    subStrandTitle: 'Fractions',
    objectives: ['Identify equivalent fractions'],
    lesson: fullLesson(),
    body: [],
    ...overrides,
  })
}

function linkOutResource(overrides: Partial<ResourceLike> = {}) {
  return makeResource({
    type: 'Curriculum design',
    deliveryMode: 'link_out',
    licenseStatus: 'all_rights_reserved',
    sourceId: BUILT_IN_SOURCE_IDS.kicdDesigns,
    sourceUrl: 'https://kicd.ac.ke/cbc-materials/curriculum-designs/',
    body: [],
    attachments: [],
    ...overrides,
  })
}

function upload(kind: ResourceAttachment['kind'], overrides: Partial<ResourceAttachment> = {}): ResourceAttachment {
  return {
    id: 'att-1',
    kind,
    title: 'Uploaded file',
    blobKey: 'blob-1',
    addedAt: NOW,
    ...overrides,
  }
}

describe('source registry', () => {
  it('includes the required built-in sources with honest integration statuses', () => {
    const sources = builtInSources()
    const byId = new Map(sources.map((source) => [source.id, source]))
    expect(byId.get(BUILT_IN_SOURCE_IDS.kicdDesigns)?.integrationStatus).toBe('link_only')
    expect(byId.get(BUILT_IN_SOURCE_IDS.kenyaEducationCloud)?.integrationStatus).toBe('needs_credentials')
    expect(byId.get(BUILT_IN_SOURCE_IDS.kicdOer)?.integrationStatus).toBe('link_only')
    expect(byId.get(BUILT_IN_SOURCE_IDS.publisher)?.integrationStatus).toBe('needs_agreement')
    expect(byId.get(BUILT_IN_SOURCE_IDS.aiGenerated)?.integrationStatus).toBe('needs_credentials')
    expect(byId.get(BUILT_IN_SOURCE_IDS.educatorOriginals)?.integrationStatus).toBe('local')
    // No built-in external provider claims to be live.
    const external = sources.filter((source) => [BUILT_IN_SOURCE_IDS.kicdDesigns, BUILT_IN_SOURCE_IDS.kenyaEducationCloud, BUILT_IN_SOURCE_IDS.kicdOer, BUILT_IN_SOURCE_IDS.publisher].includes(source.id as never))
    expect(external.every((source) => source.integrationStatus !== 'connected')).toBe(true)
    expect(byId.get(BUILT_IN_SOURCE_IDS.aiGenerated)?.requirements.join(' ')).toMatch(/OPENAI_API_KEY/)
  })

  it('mergeSources keeps custom sources and restores missing built-ins', () => {
    const custom = {
      id: 'src-custom',
      name: 'County Publisher',
      kind: 'publisher' as const,
      organization: 'County Education Office',
      description: 'Locally licensed revision booklets for upper primary.',
      homepageUrl: 'https://example.ac.ke/',
      integrationStatus: 'link_only' as const,
      licenseSummary: 'Proprietary — link out only until a written licence is signed.',
      termsNotes: 'Do not upload chapters.',
      allowedUsage: 'Link-out records only.',
      attributionRequired: true,
      requirements: ['Signed licence'],
      isBuiltIn: false,
      createdAt: NOW,
      updatedAt: NOW,
    }
    const merged = mergeSources([custom])
    expect(merged.length).toBe(builtInSources().length + 1)
    expect(merged.find((source) => source.id === 'src-custom')?.name).toBe('County Publisher')
    expect(merged.find((source) => source.id === BUILT_IN_SOURCE_IDS.kicdDesigns)?.isBuiltIn).toBe(true)
    // Built-in definitions win over stale copies.
    const tampered = { ...builtInSources()[0], integrationStatus: 'connected' as const }
    expect(mergeSources([tampered]).find((source) => source.id === tampered.id)?.integrationStatus).not.toBe('connected')
  })
})

describe('normalizeResource', () => {
  it('migrates legacy published resources to approved, hosted, original content', () => {
    const resource = normalizeResource({
      id: 'legacy-1',
      title: 'Legacy study guide',
      description: 'Written for the original library.',
      type: 'Study guide',
      levelId: 'junior',
      gradeIds: ['g7'],
      accent: 'forest',
      icon: 'FileText',
      body: [{ heading: 'Overview', paragraphs: ['Some text.'] }],
      status: 'published',
      submittedBy: 'u-teacher',
      submittedByName: 'Grace Njeri',
      createdAt: NOW,
    })
    expect(resource.reviewStatus).toBe('approved')
    expect(resource.status).toBe('published')
    expect(resource.deliveryMode).toBe('hosted')
    expect(resource.licenseStatus).toBe('original')
    expect(resource.sourceId).toBe(BUILT_IN_SOURCE_IDS.educatorOriginals)
    expect(resource.author).toBe('Grace Njeri')
    expect(resource.publicationDate).toBe('2026-02-10')
    expect(resource.attachments).toEqual([])
    expect(resource.sourceName).toBe('Elimu KE originals & educator submissions')
    expect(isPubliclyVisible(resource)).toBe(true)
  })

  it('migrates legacy pending and rejected resources into the review workflow', () => {
    const pending = makeResource({ status: 'pending', submittedBy: 'u-1', submittedByName: 'Teacher One' })
    expect(pending.reviewStatus).toBe('in_review')
    expect(pending.status).toBe('pending')
    expect(isPubliclyVisible(pending)).toBe(false)

    const rejected = makeResource({ status: 'rejected', reviewNote: 'Add a Kenyan example.' })
    expect(rejected.reviewStatus).toBe('changes_requested')
    expect(rejected.status).toBe('rejected')
    expect(rejected.reviewNote).toBe('Add a Kenyan example.')
  })

  it('keeps explicit CMS fields and derives reading sections from a lesson', () => {
    const resource = makeResource({
      type: 'Lesson',
      reviewStatus: 'ai_draft',
      sourceId: BUILT_IN_SOURCE_IDS.aiGenerated,
      aiModel: 'test-model-1',
      lesson: fullLesson(),
      body: [],
      licenseStatus: 'licensed',
      licenseNotes: 'Agreement LH-2026-014.',
    })
    expect(resource.reviewStatus).toBe('ai_draft')
    expect(resource.status).toBe('pending')
    expect(resource.aiModel).toBe('test-model-1')
    expect(resource.body).toHaveLength(1)
    expect(resource.body[0].heading).toBe('What are equivalent fractions?')
    expect(resource.objectives).toEqual(['Identify equivalent fractions', 'Simplify fractions to lowest terms'])
    expect(resource.licenseStatus).toBe('licensed')
    expect(resource.licenseNotes).toBe('Agreement LH-2026-014.')
    expect(resource.readMin).toBeGreaterThanOrEqual(1)
  })

  it('all seeded library resources normalise to approved, publicly visible content', () => {
    expect(BASE_RESOURCES.length).toBeGreaterThan(0)
    for (const resource of BASE_RESOURCES) {
      expect(resource.reviewStatus).toBe('approved')
      expect(resource.deliveryMode).toBe('hosted')
      expect(resource.licenseStatus).toBe('original')
      expect(isPubliclyVisible(resource)).toBe(true)
      expect(resource.author.length).toBeGreaterThan(0)
      expect(resource.publicationDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(publishBlockReason(resource)).toBeNull()
    }
  })

  it('normalizeDb merges sources and migrates resources', () => {
    const db = normalizeDb({
      version: 1,
      users: [],
      progress: {},
      classes: [],
      assignments: [],
      parentLinks: [],
      announcements: [],
      notifications: [],
      resources: [],
      customAreas: [],
      customStrands: [],
      descending: [],
      sources: [],
    })
    expect(db.sources.length).toBe(builtInSources().length)
  })
})

describe('licence rules', () => {
  it('only allows hosting for original, open, official and licensed content', () => {
    expect(licenseAllowsHosting('original')).toBe(true)
    expect(licenseAllowsHosting('cc_by')).toBe(true)
    expect(licenseAllowsHosting('cc_by_sa')).toBe(true)
    expect(licenseAllowsHosting('cc0')).toBe(true)
    expect(licenseAllowsHosting('public_domain')).toBe(true)
    expect(licenseAllowsHosting('official_public')).toBe(true)
    expect(licenseAllowsHosting('licensed')).toBe(true)
    expect(licenseAllowsHosting('all_rights_reserved')).toBe(false)
    expect(licenseAllowsHosting('unverified')).toBe(false)
  })
})

describe('publishBlockReason', () => {
  it('accepts a complete hosted original resource', () => {
    expect(publishBlockReason(makeResource())).toBeNull()
    expect(publishBlockReason(makeResource({ type: 'Revision notes', licenseStatus: 'cc_by_sa' }))).toBeNull()
  })

  it('rejects hosting all-rights-reserved or unverified content', () => {
    expect(publishBlockReason(makeResource({ licenseStatus: 'all_rights_reserved', sourceId: BUILT_IN_SOURCE_IDS.kenyaEducationCloud }))).toMatch(/does not allow hosting/i)
    expect(publishBlockReason(makeResource({ licenseStatus: 'unverified' }))).toMatch(/does not allow hosting/i)
  })

  it('requires a licence note for official publications and licensed content', () => {
    const official = makeResource({ licenseStatus: 'official_public', sourceId: BUILT_IN_SOURCE_IDS.kicdDesigns })
    expect(publishBlockReason(official)).toMatch(/licence note/i)
    expect(publishBlockReason({ ...official, licenseNotes: 'KICD publication used under KICD terms for non-commercial school use.' })).toBeNull()

    const licensed = makeResource({ licenseStatus: 'licensed', sourceId: BUILT_IN_SOURCE_IDS.publisher })
    expect(publishBlockReason(licensed)).toMatch(/licence note/i)
    expect(publishBlockReason({ ...licensed, licenseNotes: 'Licence LH-2026-014 valid until 31 Dec 2026.' })).toBeNull()
    // Too-short notes do not count.
    expect(publishBlockReason({ ...licensed, licenseNotes: 'ok' })).toMatch(/licence note/i)
  })

  it('requires basic metadata', () => {
    expect(publishBlockReason(makeResource({ title: 'abc' }))).toMatch(/title/i)
    expect(publishBlockReason(makeResource({ description: 'short' }))).toMatch(/description/i)
    expect(publishBlockReason(makeResource({ gradeIds: [] }))).toMatch(/grade/i)
    expect(publishBlockReason({ ...makeResource(), author: '' })).toMatch(/author/i)
    expect(publishBlockReason(makeResource({ body: [] }))).toMatch(/lesson text|uploaded media/i)
  })

  it('allows link-out records for all-rights-reserved and unverified material without copied content', () => {
    expect(publishBlockReason(linkOutResource())).toBeNull()
    expect(publishBlockReason(linkOutResource({ licenseStatus: 'unverified' }))).toBeNull()
    expect(publishBlockReason(linkOutResource({ sourceUrl: undefined }))).toMatch(/link/i)
    expect(publishBlockReason(linkOutResource({ sourceUrl: 'ftp://example.com/file' }))).toMatch(/link/i)
    expect(publishBlockReason(linkOutResource({ body: [{ heading: 'Copied', paragraphs: ['Text'] }] }))).toMatch(/must not store copied/i)
    expect(
      publishBlockReason(
        linkOutResource({
          sourceUrl: undefined,
          attachments: [upload('image')],
        }),
      ),
    ).toMatch(/must not store copied/i)
    // Link-out can use an attachment link instead of sourceUrl.
    const viaAttachment = linkOutResource({
      sourceUrl: undefined,
      attachments: [{ id: 'att-link', kind: 'link', title: 'Official page', url: 'https://kicd.ac.ke/cbc-materials/curriculum-designs/', addedAt: NOW }],
    })
    expect(externalUrlOf(viaAttachment)).toBe('https://kicd.ac.ke/cbc-materials/curriculum-designs/')
    expect(publishBlockReason(viaAttachment)).toBeNull()
    // Attachment links must be valid http(s) URLs.
    const badLink = makeResource({
      attachments: [{ id: 'att-bad', kind: 'link', title: 'Broken', url: 'javascript:alert(1)', addedAt: NOW }],
    })
    expect(publishBlockReason(badLink)).toMatch(/valid http/i)
  })

  it('validates structured lessons', () => {
    expect(publishBlockReason(hostedLesson())).toBeNull()
    expect(publishBlockReason(hostedLesson({ objectives: [], lesson: { ...fullLesson(), objectives: [] } }))).toMatch(/learning objective/i)
    expect(publishBlockReason(hostedLesson({ areaId: undefined, areaName: undefined }))).toMatch(/learning area/i)
    expect(publishBlockReason(hostedLesson({ strandId: undefined, strandTitle: undefined }))).toMatch(/strand/i)
    expect(publishBlockReason(hostedLesson({ subStrandId: undefined, subStrandTitle: undefined }))).toMatch(/sub-strand/i)
    expect(publishBlockReason(hostedLesson({ lesson: { ...fullLesson(), sections: [] } }))).toMatch(/explanation section/i)
    expect(publishBlockReason(hostedLesson({ lesson: { ...fullLesson(), summary: 'Short' } }))).toMatch(/summary/i)
  })
})

describe('saveBlockReason', () => {
  const base = {
    title: 'A valid title',
    description: 'A valid description for saving.',
    type: 'Study guide' as const,
    gradeIds: ['g7'],
    deliveryMode: 'hosted' as const,
    licenseStatus: 'original' as const,
    attachments: [] as ResourceAttachment[],
    body: [{ heading: 'Overview', paragraphs: ['Text'] }],
  }

  it('accepts valid drafts including those not yet ready to publish', () => {
    expect(saveBlockReason(base)).toBeNull()
    expect(saveBlockReason({ ...base, body: [] })).toBeNull()
  })

  it('rejects invalid basics, unhostable licences and missing licence notes', () => {
    expect(saveBlockReason({ ...base, title: 'abc' })).toMatch(/title/i)
    expect(saveBlockReason({ ...base, description: 'tiny' })).toMatch(/description/i)
    expect(saveBlockReason({ ...base, gradeIds: ['not-a-grade'] })).toMatch(/grade/i)
    expect(saveBlockReason({ ...base, licenseStatus: 'all_rights_reserved' })).toMatch(/does not allow hosting/i)
    expect(saveBlockReason({ ...base, licenseStatus: 'official_public' })).toMatch(/licence note/i)
    expect(saveBlockReason({ ...base, licenseStatus: 'official_public', licenseNotes: 'KICD terms — non-commercial school use.' })).toBeNull()
  })

  it('rejects link-out records that carry stored content or have no link', () => {
    expect(saveBlockReason({ ...base, deliveryMode: 'link_out', body: [] })).toMatch(/valid http/i)
    expect(saveBlockReason({ ...base, deliveryMode: 'link_out', body: [], sourceUrl: 'https://kicd.ac.ke/' })).toBeNull()
    expect(saveBlockReason({ ...base, deliveryMode: 'link_out', sourceUrl: 'https://kicd.ac.ke/' })).toMatch(/only hold a title/i)
    expect(
      saveBlockReason({
        ...base,
        deliveryMode: 'link_out',
        body: [],
        sourceUrl: 'https://kicd.ac.ke/',
        attachments: [upload('pdf')],
      }),
    ).toMatch(/only hold a title/i)
    expect(saveBlockReason({ ...base, attachments: [upload('image', { blobKey: undefined })] })).toMatch(/missing its stored file/i)
    expect(saveBlockReason({ ...base, attachments: [{ id: 'a', kind: 'link', title: 'Bad', url: 'not-a-url', addedAt: NOW }] })).toMatch(/valid http/i)
  })
})

describe('review workflow visibility', () => {
  it('maps allowed actions per status', () => {
    expect(canApplyReviewAction('draft', 'submit')).toBe(true)
    expect(canApplyReviewAction('in_review', 'submit')).toBe(false)
    expect(canApplyReviewAction('in_review', 'approve')).toBe(true)
    expect(canApplyReviewAction('ai_draft', 'approve')).toBe(true)
    expect(canApplyReviewAction('approved', 'approve')).toBe(false)
    expect(canApplyReviewAction('archived', 'restore')).toBe(true)
    expect(canApplyReviewAction('archived', 'approve')).toBe(false)
    expect(REVIEW_ACTION_META.request_changes.from).toEqual(['in_review', 'ai_draft'])
  })

  it('hides anything not approved from learners and shows admin/author previews', () => {
    const approved = makeResource({ reviewStatus: 'approved' })
    const inReview = makeResource({ reviewStatus: 'in_review', submittedBy: 'u-teacher' })
    const aiDraft = makeResource({ reviewStatus: 'ai_draft', submittedBy: 'u-admin', sourceId: BUILT_IN_SOURCE_IDS.aiGenerated, aiModel: 'm' })
    const archived = makeResource({ reviewStatus: 'archived' })

    expect(isPubliclyVisible(approved)).toBe(true)
    expect(isPubliclyVisible(inReview)).toBe(false)
    expect(isPubliclyVisible(aiDraft)).toBe(false)
    expect(isPubliclyVisible(archived)).toBe(false)

    const student = { id: 'u-student', role: 'student' }
    const admin = { id: 'u-admin', role: 'admin' }
    const author = { id: 'u-teacher', role: 'teacher' }
    const otherTeacher = { id: 'u-teacher-2', role: 'teacher' }

    expect(canViewResource(inReview, student)).toBe(false)
    expect(canViewResource(inReview, admin)).toBe(true)
    expect(canViewResource(inReview, author)).toBe(true)
    expect(canViewResource(inReview, otherTeacher)).toBe(false)
    expect(canViewResource(archived, admin)).toBe(true)
    expect(canViewResource(archived, author)).toBe(false)
    expect(canViewResource(approved, null)).toBe(true)

    expect(isVisibleInLibrary(inReview, admin)).toBe(true)
    expect(isVisibleInLibrary(inReview, author)).toBe(true)
    expect(isVisibleInLibrary(inReview, student)).toBe(false)
    expect(isVisibleInLibrary(archived, admin)).toBe(true)
    expect(isVisibleInLibrary(archived, author)).toBe(false)
    expect(isVisibleInLibrary(approved, student)).toBe(true)
    expect(isVisibleInLibrary(approved, null)).toBe(true)
  })

  it('only lets teachers edit their own unpublished work', () => {
    const draft = makeResource({ reviewStatus: 'draft', submittedBy: 'u-teacher' })
    const approved = makeResource({ reviewStatus: 'approved', submittedBy: 'u-teacher' })
    const admin = { id: 'u-admin', role: 'admin' }
    const author = { id: 'u-teacher', role: 'teacher' }
    expect(canEditResource(draft, admin)).toBe(true)
    expect(canEditResource(approved, admin)).toBe(true)
    expect(canEditResource(draft, author)).toBe(true)
    expect(canEditResource(approved, author)).toBe(false)
    expect(canEditResource(draft, { id: 'u-other', role: 'teacher' })).toBe(false)
    expect(canEditResource(draft, { id: 'u-student', role: 'student' })).toBe(false)
    expect(canEditResource(draft, null)).toBe(false)
  })
})

describe('text helpers', () => {
  it('round-trips paragraphs and bullet lists through the section editor format', () => {
    const text = 'First paragraph line one.\nIt continues here.\n\nSecond paragraph.\n\n- Bullet one\n- Bullet two\n* Bullet three'
    const parsed = parseSectionText(text)
    expect(parsed.paragraphs).toEqual(['First paragraph line one. It continues here.', 'Second paragraph.'])
    expect(parsed.bullets).toEqual(['Bullet one', 'Bullet two', 'Bullet three'])
    const roundTrip = parseSectionText(sectionToEditorText(parsed))
    expect(roundTrip.paragraphs).toEqual(parsed.paragraphs)
    expect(roundTrip.bullets).toEqual(parsed.bullets)
    expect(parseSectionText('')).toEqual({ paragraphs: [] })
  })

  it('parses lines and tags cleanly', () => {
    expect(parseLines('- one\n* two\n• three\n\nfour')).toEqual(['one', 'two', 'three', 'four'])
    expect(parseTags('Fractions, #Grade 7, fractions,  maths ,,')).toEqual(['fractions', 'grade 7', 'maths'])
    expect(parseTags(Array.from({ length: 20 }, (_, index) => `tag ${index}`).join(','))).toHaveLength(12)
  })

  it('validates http(s) URLs only', () => {
    expect(isValidHttpUrl('https://kicd.ac.ke/cbc-materials/curriculum-designs/')).toBe(true)
    expect(isValidHttpUrl('http://localhost:3000/x')).toBe(true)
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isValidHttpUrl('data:text/html,hi')).toBe(false)
    expect(isValidHttpUrl('kicd.ac.ke')).toBe(false)
    expect(isValidHttpUrl('')).toBe(false)
    expect(isValidHttpUrl(undefined)).toBe(false)
  })

  it('searches across CMS metadata and lesson content', () => {
    const resource = hostedLesson({ tags: ['fractions', 'grade 7'], aiModel: 'gpt-4o-mini' })
    const haystack = resourceSearchText(resource)
    expect(haystack).toContain('equivalent fractions lesson')
    expect(haystack).toContain('fractions')
    expect(haystack).toContain('sharing a chapati')
    expect(haystack).toContain('gpt-4o-mini')
  })
})

describe('validateUpload', () => {
  it('accepts supported files within their size limits', () => {
    expect(validateUpload('pdf', { name: 'notes.pdf', type: 'application/pdf', size: 1024 })).toBeNull()
    expect(validateUpload('image', { name: 'diagram.PNG', type: 'image/png', size: 2048 })).toBeNull()
    expect(validateUpload('image', { name: 'photo.webp', type: '', size: 2048 })).toBeNull()
    expect(validateUpload('video_upload', { name: 'clip.mp4', type: 'video/mp4', size: 1024 })).toBeNull()
    expect(validateUpload('audio_upload', { name: 'radio.mp3', type: 'audio/mpeg', size: 1024 })).toBeNull()
    expect(validateUpload('pdf', { name: 'exact.pdf', type: 'application/pdf', size: MAX_UPLOAD_BYTES.pdf })).toBeNull()
  })

  it('rejects wrong types, SVG, oversized and empty files', () => {
    expect(validateUpload('pdf', { name: 'notes.docx', type: 'application/msword', size: 1024 })).toMatch(/must be one of/i)
    expect(validateUpload('image', { name: 'vector.svg', type: 'image/svg+xml', size: 1024 })).toMatch(/must be one of/i)
    expect(validateUpload('image', { name: 'script.exe', type: 'application/octet-stream', size: 1024 })).toMatch(/must be one of/i)
    expect(validateUpload('image', { name: 'huge.png', type: 'image/png', size: MAX_UPLOAD_BYTES.image + 1 })).toMatch(/too large/i)
    expect(validateUpload('video_upload', { name: 'huge.mp4', type: 'video/mp4', size: MAX_UPLOAD_BYTES.video_upload + 1 })).toMatch(/too large/i)
    expect(validateUpload('pdf', { name: 'empty.pdf', type: 'application/pdf', size: 0 })).toMatch(/empty/i)
    expect(validateUpload('link', { name: 'x', type: 'text/uri-list', size: 10 })).toMatch(/not an upload/i)
  })
})

describe('lesson helpers', () => {
  it('normalises partial lesson content and clamps quiz data', () => {
    const lesson = normalizeLessonContent({
      objectives: [' Objective one ', '', 'Objective two'],
      sections: [{ heading: '', paragraphs: ['Only paragraph'] }, { heading: 'Empty', paragraphs: [], bullets: [] }],
      quizQuestions: [
        { id: '', prompt: 'Q1?', options: ['A', 'B'], correctIndex: 9, explanation: '' },
        { id: '', prompt: '', options: ['A'], correctIndex: 0, explanation: '' },
      ],
      practiceQuestions: [{ id: '', prompt: 'P1', answer: '' }],
      examples: [{ id: '', prompt: 'E1', steps: ['Step 1'] }],
    })
    expect(lesson.objectives).toEqual(['Objective one', 'Objective two'])
    expect(lesson.sections).toHaveLength(1)
    expect(lesson.sections[0].heading).toBe('Notes')
    expect(lesson.quizQuestions).toHaveLength(1)
    expect(lesson.quizQuestions[0].options).toHaveLength(4)
    expect(lesson.quizQuestions[0].correctIndex).toBe(3)
    expect(lesson.quizQuestions[0].id).toBe('qz-1')
    expect(lesson.practiceQuestions[0].id).toBe('pq-1')
    expect(lesson.examples[0].id).toBe('ex-1')
    expect(lessonHasContent(lesson)).toBe(true)
    expect(lessonHasContent(normalizeLessonContent(undefined))).toBe(false)
  })

  it('round-trips a lesson through the editor draft', () => {
    const original = fullLesson()
    const draft = lessonDraftFromContent(original)
    expect(draft.objectives.split('\n')).toEqual(original.objectives)
    expect(draft.sections[0].text).toContain('- 1/2 = 2/4 = 4/8')
    const back = lessonContentFromDraft(draft)
    expect(back.introduction).toBe(original.introduction)
    expect(back.objectives).toEqual(original.objectives)
    expect(back.sections).toEqual(original.sections)
    expect(back.examples).toHaveLength(1)
    expect(back.examples[0].prompt).toBe(original.examples[0].prompt)
    expect(back.examples[0].steps).toEqual(original.examples[0].steps)
    expect(back.examples[0].answer).toBe(original.examples[0].answer)
    expect(back.realLifeApplications).toEqual(original.realLifeApplications)
    expect(back.activities).toEqual(original.activities)
    expect(back.practiceQuestions[0].prompt).toBe(original.practiceQuestions[0].prompt)
    expect(back.practiceQuestions[0].answer).toBe(original.practiceQuestions[0].answer)
    expect(back.practiceQuestions[0].explanation).toBe(original.practiceQuestions[0].explanation)
    expect(back.quizQuestions[0].options).toEqual(original.quizQuestions[0].options)
    expect(back.quizQuestions[0].correctIndex).toBe(original.quizQuestions[0].correctIndex)
    expect(back.quizQuestions[1].explanation).toBe(original.quizQuestions[1].explanation)
    expect(back.summary).toBe(original.summary)
    expect(back.keyPoints).toEqual(original.keyPoints)
    // New ids are generated for repeatable items, never reusing draft keys.
    expect(back.quizQuestions[0].id).not.toBe(original.quizQuestions[0].id)
  })

  it('drops incomplete draft items when converting to content', () => {
    const draft = emptyLessonDraft()
    expect(lessonHasContent(lessonContentFromDraft(draft))).toBe(false)
    const filled = lessonContentFromDraft({
      ...draft,
      introduction: '  Intro text  ',
      objectives: 'One\n- Two',
      sections: [{ key: 's', heading: ' Heading ', text: 'Para one.\n\n- Bullet' }],
      examples: [{ key: 'e', prompt: 'Prompt', steps: 'Step 1\nStep 2', answer: ' 42 ' }, { key: 'e2', prompt: '', steps: '', answer: '' }],
      practiceQuestions: [{ key: 'p', prompt: 'Q', answer: 'A', explanation: '' }, { key: 'p2', prompt: 'No answer', answer: '', explanation: '' }],
      quizQuestions: [
        { key: 'q', prompt: 'MCQ', options: ['A', 'B', 'C', ''], correctIndex: 1, explanation: ' Because ' },
        { key: 'q2', prompt: '', options: ['A', 'B', 'C', 'D'], correctIndex: 0, explanation: '' },
      ],
    })
    expect(filled.introduction).toBe('Intro text')
    expect(filled.objectives).toEqual(['One', 'Two'])
    expect(filled.sections).toEqual([{ heading: 'Heading', paragraphs: ['Para one.'], bullets: ['Bullet'] }])
    expect(filled.examples).toHaveLength(1)
    expect(filled.examples[0].steps).toEqual(['Step 1', 'Step 2'])
    expect(filled.examples[0].answer).toBe('42')
    expect(filled.practiceQuestions).toHaveLength(1)
    expect(filled.quizQuestions).toHaveLength(1)
    expect(filled.quizQuestions[0].explanation).toBe('Because')
  })
})

describe('AI lesson schema', () => {
  const valid: GeneratedLesson = {
    title: 'Equivalent Fractions — Grade 7',
    description: 'Learn how different fractions can name the same amount.',
    introduction: 'Fractions appear everywhere, from sharing food to measuring medicine. In this lesson we explore equivalent fractions.',
    objectives: ['Identify equivalent fractions using diagrams', 'Simplify fractions to their lowest terms'],
    explanations: [
      { heading: 'Equivalent fractions', paragraphs: ['Equivalent fractions name the same value.'], bullets: ['1/2 = 2/4'] },
      { heading: 'Simplifying', paragraphs: ['Divide the numerator and denominator by their highest common factor.'] },
    ],
    examples: [{ prompt: 'Show that 2/3 equals 4/6.', steps: ['Multiply both parts by 2.', '2×2=4 and 3×2=6.'], answer: '4/6' }],
    realLifeApplications: ['Sharing a mandazi equally among friends.'],
    activities: ['Use paper strips to fold and compare fractions.'],
    practiceQuestions: [{ prompt: 'Write an equivalent fraction for 3/5.', answer: '6/10', explanation: 'Multiply both parts by 2.' }],
    quizQuestions: [
      { prompt: 'Which fraction is equivalent to 1/2?', options: ['1/3', '2/4', '3/5', '2/3'], correctIndex: 1, explanation: '2/4 simplifies to 1/2.' },
      { prompt: 'Simplify 4/8.', options: ['1/2', '2/4', '4/8', '1/4'], correctIndex: 0, explanation: 'Divide both parts by 4.' },
    ],
    summary: 'Equivalent fractions represent the same value and can be simplified by dividing both parts by the same number.',
    keyPoints: ['Multiply or divide both parts by the same number.', 'Equivalent fractions sit at the same point on a number line.'],
    tags: ['fractions', 'grade 7'],
  }

  it('accepts a complete generated lesson', () => {
    const parsed = generatedLessonSchema.safeParse(valid)
    expect(parsed.success).toBe(true)
  })

  it('rejects malformed model output', () => {
    expect(generatedLessonSchema.safeParse({ ...valid, objectives: [] }).success).toBe(false)
    expect(generatedLessonSchema.safeParse({ ...valid, explanations: [] }).success).toBe(false)
    expect(generatedLessonSchema.safeParse({ ...valid, quizQuestions: valid.quizQuestions.slice(0, 1) }).success).toBe(false)
    expect(
      generatedLessonSchema.safeParse({
        ...valid,
        quizQuestions: [{ ...valid.quizQuestions[0], options: ['A', 'B', 'C'] }],
      }).success,
    ).toBe(false)
    expect(
      generatedLessonSchema.safeParse({
        ...valid,
        quizQuestions: [{ ...valid.quizQuestions[0], correctIndex: 4 }],
      }).success,
    ).toBe(false)
    expect(generatedLessonSchema.safeParse({ ...valid, summary: 'Too short' }).success).toBe(false)
    expect(generatedLessonSchema.safeParse({ nope: true }).success).toBe(false)
  })

  it('converts validated output into LessonContent with ids', () => {
    const parsed = generatedLessonSchema.parse(valid)
    const content = lessonContentFromGenerated(parsed)
    expect(content.introduction).toBe(valid.introduction)
    expect(content.objectives).toEqual(valid.objectives)
    expect(content.sections).toEqual([
      { heading: 'Equivalent fractions', paragraphs: ['Equivalent fractions name the same value.'], bullets: ['1/2 = 2/4'] },
      { heading: 'Simplifying', paragraphs: ['Divide the numerator and denominator by their highest common factor.'] },
    ])
    expect(content.examples[0]).toMatchObject({ prompt: valid.examples[0].prompt, steps: valid.examples[0].steps, answer: '4/6' })
    expect(content.examples[0].id).toMatch(/^ex-/)
    expect(content.practiceQuestions[0].id).toMatch(/^pq-/)
    expect(content.quizQuestions[1]).toMatchObject({ prompt: 'Simplify 4/8.', options: ['1/2', '2/4', '4/8', '1/4'], correctIndex: 0 })
    expect(content.quizQuestions[1].id).toMatch(/^qz-/)
    expect(content.summary).toBe(valid.summary)
    expect(content.keyPoints).toEqual(valid.keyPoints)
    expect(lessonHasContent(content)).toBe(true)
  })
})

describe('contentStats', () => {
  it('counts resources by review status, source, type and uploads', () => {
    const resources = [
      hostedLesson({ id: 'r1', reviewStatus: 'approved' }),
      hostedLesson({ id: 'r2', reviewStatus: 'ai_draft', sourceId: BUILT_IN_SOURCE_IDS.aiGenerated, aiModel: 'model-x' }),
      makeResource({ id: 'r3', reviewStatus: 'in_review', type: 'Worksheet', attachments: [upload('pdf'), { id: 'l1', kind: 'link', title: 'Link', url: 'https://example.com', addedAt: NOW }] }),
      linkOutResource({ id: 'r4', reviewStatus: 'approved' }),
      linkOutResource({ id: 'r5', reviewStatus: 'archived' }),
      makeResource({ id: 'r6', reviewStatus: 'draft', type: 'Worksheet' }),
      makeResource({ id: 'r7', reviewStatus: 'changes_requested' }),
    ]
    const stats = contentStats(resources)
    expect(stats.total).toBe(7)
    expect(stats.approved).toBe(2)
    expect(stats.inReview).toBe(1)
    expect(stats.aiDrafts).toBe(1)
    expect(stats.changesRequested).toBe(1)
    expect(stats.drafts).toBe(1)
    expect(stats.archived).toBe(1)
    expect(stats.awaitingDecision).toBe(2)
    expect(stats.linkOut).toBe(2)
    expect(stats.uploads).toBe(1)
    expect(stats.bySource[BUILT_IN_SOURCE_IDS.educatorOriginals]).toBe(4)
    expect(stats.bySource[BUILT_IN_SOURCE_IDS.aiGenerated]).toBe(1)
    expect(stats.bySource[BUILT_IN_SOURCE_IDS.kicdDesigns]).toBe(2)
    expect(stats.byType.Lesson).toBe(2)
    expect(stats.byType.Worksheet).toBe(2)
    expect(Object.keys(stats.byType).every((type) => (RESOURCE_TYPES as string[]).includes(type))).toBe(true)
  })
})
