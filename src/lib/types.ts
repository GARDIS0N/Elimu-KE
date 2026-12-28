/* Shared domain types for the Elimu KE learning platform. */

export type Role = 'student' | 'teacher' | 'parent' | 'admin'

export type LevelId = 'pre-primary' | 'primary' | 'junior' | 'senior'

export type Accent = 'forest' | 'golden' | 'sky' | 'violet' | 'rose' | 'amber' | 'teal' | 'orange'

export interface EducationLevel {
  id: LevelId
  name: string
  shortName: string
  grades: string[]
  ages: string
  description: string
  accent: Accent
}

export interface Grade {
  id: string
  name: string
  longName: string
  levelId: LevelId
  ages: string
}

export interface Lesson {
  id: string
  title: string
  objective: string
  durationMin: number
  summary: string
  keyPoints: string[]
  /** CBC/CBE Specific Learning Outcomes (SLOs) aligned to KICD curriculum designs. */
  specificLearningOutcomes?: string[]
  /** Suggested learner-centred learning experiences (individual, pair, group, community). */
  learningExperiences?: string[]
  /** Formative competency assessment criteria (not exam marks alone). */
  assessmentCriteria?: string[]
  /** Guiding Key Inquiry Question (KIQ) used in CBC lesson delivery. */
  keyInquiryQuestion?: string
  /** Optional KICD curriculum design reference code/note (never invents official text). */
  kicdReference?: string
  example?: { prompt: string; steps: string[] }
  tryIt?: { question: string; answer: string }
}

export interface Topic {
  id: string
  title: string
  lessons: Lesson[]
}

export interface SubStrand {
  id: string
  title: string
  description?: string
  topics: Topic[]
}

export interface Strand {
  id: string
  title: string
  description?: string
  subStrands: SubStrand[]
  isCustom?: boolean
}

export interface LearningArea {
  id: string
  gradeId: string
  levelId: LevelId
  name: string
  description: string
  icon: string
  accent: Accent
  strands: Strand[]
  isCustom?: boolean
}

/* ---------------- Assessments ---------------- */

interface QuestionBase {
  id: string
  prompt: string
  explanation: string
  areaId: string
}

export interface McqQuestion extends QuestionBase {
  type: 'mcq'
  options: string[]
  correctIndex: number
  imageUrl?: string
  imageAlt?: string
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'true_false'
  answer: boolean
}

export interface FillBlankQuestion extends QuestionBase {
  type: 'fill_blank'
  accepted: string[]
}

export interface ShortAnswerQuestion extends QuestionBase {
  type: 'short_answer'
  modelAnswer: string
  keywords: string[]
}

export interface MatchingQuestion extends QuestionBase {
  type: 'matching'
  pairs: { left: string; right: string }[]
}

export interface DragDropQuestion extends QuestionBase {
  type: 'drag_drop'
  bins: { id: string; label: string }[]
  items: { id: string; label: string; binId: string }[]
  /** Optional visual hint: render as sorting into categories. */
}

export type Question =
  | McqQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | ShortAnswerQuestion
  | MatchingQuestion
  | DragDropQuestion

export type QuestionType = Question['type']

export type AnswerValue =
  | { kind: 'choice'; index: number }
  | { kind: 'text'; value: string }
  | { kind: 'matching'; map: Record<string, string> }
  | { kind: 'drag'; map: Record<string, string> }

export interface Quiz {
  id: string
  title: string
  description: string
  areaId: string
  gradeId: string
  levelId: LevelId
  accent: Accent
  icon: string
  difficulty: 'Starter' | 'Growing' | 'Challenging'
  estimatedMin: number
  questions: Question[]
}

export interface QuestionResult {
  questionId: string
  type: QuestionType
  correct: boolean
}

export interface Attempt {
  id: string
  quizId: string
  areaId: string
  correct: number
  total: number
  scorePct: number
  xpEarned: number
  completedAt: string
  isRevision?: boolean
}

export type CompetencyBand = 'Exceeding expectations' | 'Meeting expectations' | 'Approaching expectations' | 'Below expectations'

/* ---------------- Users & progress ---------------- */

export interface UserProfile {
  id: string
  name: string
  email: string
  role: Role
  gradeId?: string
  school?: string
  createdAt: string
  active: boolean
  isSample?: boolean
}

export interface StoredUser extends UserProfile {
  passwordHash: string
  salt: string
}

/** Per-resource learning record for content-library materials. */
export interface ResourceProgressEntry {
  firstViewedAt: string
  lastViewedAt: string
  completedAt?: string
  xpEarned?: number
}

export interface RecentLessonEntry {
  lessonId: string
  areaId: string
  visitedAt: string
}

export interface UserProgress {
  xp: number
  streakCount: number
  bestStreak: number
  lastActiveDate: string | null
  completedLessons: string[]
  bookmarkedLessons: string[]
  recentLessons: RecentLessonEntry[]
  attempts: Attempt[]
  badges: string[]
  careerExplored: string[]
  bookmarkedResources: string[]
  resourceProgress: Record<string, ResourceProgressEntry>
}

export interface BadgeDef {
  id: string
  name: string
  description: string
  emoji: string
}

/* ---------------- Social / school structures ---------------- */

export interface SchoolClass {
  id: string
  name: string
  gradeId: string
  teacherId: string
  studentIds: string[]
  createdAt: string
  isSample?: boolean
}

export interface Assignment {
  id: string
  classId: string
  quizId: string
  title: string
  instructions?: string
  dueDate: string
  createdAt: string
  createdBy: string
}

export interface ParentLink {
  parentId: string
  childId: string
  linkedAt: string
}

export interface Announcement {
  id: string
  title: string
  body: string
  audience: Role | 'all'
  createdAt: string
  createdBy: string
}

export interface AppNotification {
  id: string
  userId: string
  title: string
  body: string
  tone: 'info' | 'success' | 'warning'
  href?: string
  createdAt: string
  read: boolean
}

/* ---------------- Content management, sources & licensing ---------------- */

export type ResourceType =
  | 'Lesson'
  | 'Study guide'
  | 'Revision notes'
  | 'Assessment'
  | 'Worksheet'
  | 'Video'
  | 'Audio'
  | 'Illustration'
  | 'E-book'
  | 'Career guide'
  | 'Curriculum design'

export type LicenseStatus =
  | 'original'
  | 'cc_by'
  | 'cc_by_sa'
  | 'cc_by_nc'
  | 'cc_by_nc_sa'
  | 'cc0'
  | 'public_domain'
  | 'official_public'
  | 'licensed'
  | 'all_rights_reserved'
  | 'unverified'

/** How the platform delivers the content: hosted on Elimu KE or linked to the original source. */
export type DeliveryMode = 'hosted' | 'link_out'

/** Editorial workflow state. `status` on LibraryResource mirrors this for legacy screens. */
export type ReviewStatus = 'draft' | 'ai_draft' | 'in_review' | 'approved' | 'changes_requested' | 'archived'

export type ReviewAction = 'submit' | 'approve' | 'request_changes' | 'archive' | 'restore'

export type SourceKind =
  | 'kicd_designs'
  | 'kenya_education_cloud'
  | 'kicd_oer'
  | 'publisher'
  | 'ai_generated'
  | 'educator_original'
  | 'school_original'

/**
 * Integration states reported honestly in the source registry.
 * - connected: a live technical integration exists in this build.
 * - local: works in this build without external credentials (e.g. local uploads).
 * - link_only: the platform only links to the original source; no content import.
 * - needs_credentials: an API/integration exists in principle but needs server credentials or a provider adapter (not built yet).
 * - needs_agreement: requires a signed licence/partnership before importing content.
 * - planned: not started.
 */
export type IntegrationStatus = 'connected' | 'local' | 'link_only' | 'needs_credentials' | 'needs_agreement' | 'planned'

export interface ContentSource {
  id: string
  name: string
  kind: SourceKind
  organization: string
  description: string
  /** Official page for the source. Empty when there is no single public URL. */
  homepageUrl: string
  integrationStatus: IntegrationStatus
  licenseSummary: string
  termsNotes: string
  /** What administrators are permitted to do with materials from this source. */
  allowedUsage: string
  attributionRequired: boolean
  /** Human-readable requirements before more content can be integrated (credentials, agreements, attribution). */
  requirements: string[]
  isBuiltIn?: boolean
  createdAt: string
  updatedAt: string
}

/* ---------------- Structured lesson content ---------------- */

export interface LessonExample {
  id: string
  prompt: string
  steps: string[]
  answer?: string
}

export interface PracticeQuestion {
  id: string
  prompt: string
  answer: string
  explanation?: string
}

export interface LessonQuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface LessonContent {
  introduction: string
  objectives: string[]
  /** Detailed explanations, also used as the reading sections in the library. */
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[]
  examples: LessonExample[]
  realLifeApplications: string[]
  activities: string[]
  practiceQuestions: PracticeQuestion[]
  quizQuestions: LessonQuizQuestion[]
  summary: string
  keyPoints: string[]
}

export type MediaKind = 'pdf' | 'image' | 'video_upload' | 'audio_upload' | 'video_link' | 'audio_link' | 'link'

export interface ResourceAttachment {
  id: string
  kind: MediaKind
  title: string
  /** Present for uploaded files (stored in IndexedDB, keyed by blobKey). */
  fileName?: string
  mimeType?: string
  sizeBytes?: number
  blobKey?: string
  /** Present for external links/embeds. Only use URLs you are authorised to share or embed. */
  url?: string
  embed?: boolean
  altText?: string
  caption?: string
  addedAt: string
}

/* ---------------- Library, careers, search ---------------- */

export interface LibraryResource {
  id: string
  title: string
  description: string
  type: ResourceType
  levelId: LevelId
  gradeIds: string[]
  areaId?: string
  areaName?: string
  strandId?: string
  strandTitle?: string
  subStrandId?: string
  subStrandTitle?: string
  topicTitle?: string
  accent: Accent
  icon: string
  readMin: number
  /** Reading sections shown in the library (for lessons, usually mirrors lesson.sections). */
  body: { heading: string; paragraphs: string[]; bullets?: string[] }[]
  tags: string[]
  /** Legacy status mirrored from reviewStatus for older screens. */
  status: 'published' | 'pending' | 'rejected'
  submittedBy?: string
  submittedByName?: string
  reviewNote?: string
  createdAt: string
  /* ---- CMS fields ---- */
  objectives: string[]
  lesson?: LessonContent
  sourceId: string
  sourceName: string
  author: string
  sourceUrl?: string
  deliveryMode: DeliveryMode
  licenseStatus: LicenseStatus
  licenseNotes?: string
  /** Publication date (ISO yyyy-mm-dd). When approved, this is the date learners should cite. */
  publicationDate: string
  reviewStatus: ReviewStatus
  reviewedBy?: string
  reviewedByName?: string
  reviewedAt?: string
  attachments: ResourceAttachment[]
  updatedAt: string
  /** ISO timestamp when the resource was submitted for review. */
  submittedAt?: string
  /** Model name recorded when an AI model drafted the content. */
  aiModel?: string
}

/** Loose legacy shape accepted by normalizeResource (seeded resources and older stored databases). */
export type ResourceLike = Partial<LibraryResource> &
  Pick<LibraryResource, 'id' | 'title' | 'description' | 'type' | 'levelId' | 'gradeIds' | 'accent' | 'icon' | 'body' | 'createdAt'>

export interface Career {
  id: string
  title: string
  pathway: 'STEM' | 'Social Sciences' | 'Arts & Sports Science' | 'TVET'
  cluster: string
  summary: string
  interests: string[]
  skills: string[]
  subjects: string[]
  universityCourses: string[]
  institutions: string[]
  tvetOptions: string[]
  nextSteps: string[]
  emoji: string
  accent: Accent
}

/* ---------------- AppDB ---------------- */

export interface AppDB {
  version: number
  users: StoredUser[]
  progress: Record<string, UserProgress>
  classes: SchoolClass[]
  assignments: Assignment[]
  parentLinks: ParentLink[]
  announcements: Announcement[]
  notifications: AppNotification[]
  resources: LibraryResource[]
  /** Source registry: built-in providers plus school-added sources. */
  sources: ContentSource[]
  customAreas: LearningArea[]
  customStrands: (Strand & { areaId: string })[]
  descending: string[]
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  role: Exclude<Role, 'admin'>
  gradeId?: string
  school?: string
}
