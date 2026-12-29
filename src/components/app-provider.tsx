'use client'

/*
 * Elimu KE application state (client-side, local-first demo mode).
 *
 * Data is stored in the browser (localStorage) so every feature works without a
 * backend. Passwords are hashed with PBKDF2-SHA256 (Web Crypto) before storage.
 * NOTE: Local-only authentication is for demonstration and offline use. Before
 * production rollout, replace this provider with server-side auth (e.g. Supabase
 * Auth + Row Level Security) as described in docs/ARCHITECTURE.md.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Accent,
  Announcement,
  AnswerValue,
  AppDB,
  AppNotification,
  Assignment,
  Attempt,
  ContentSource,
  IntegrationStatus,
  LearningArea,
  LevelId,
  LibraryResource,
  ParentLink,
  RegisterInput,
  ResourceAttachment,
  ResourceLike,
  ResourceType,
  ReviewAction,
  ReviewStatus,
  Role,
  SchoolClass,
  SourceKind,
  StoredUser,
  Strand,
  UserProfile,
  UserProgress,
} from '@/lib/types'
import {
  determineEarnedBadges,
  generateId,
  levelFromXp,
  scoreQuiz,
  toDateKey,
  touchStreak,
  xpForAttempt,
} from '@/lib/engine'
import {
  RESOURCE_COMPLETE_XP,
  REVIEW_ACTION_META,
  REVIEW_STATUS_META,
  bodyFromLesson,
  canApplyReviewAction,
  canEditResource,
  defaultAccentForType,
  iconForType,
  isAiDrafted,
  isLicenseStatus,
  isPubliclyVisible,
  isResourceType,
  isUploadKind,
  isValidHttpUrl,
  lessonHasContent,
  normalizeDb,
  normalizeLessonContent,
  normalizeResource,
  publishBlockReason,
  readMinFor,
  saveBlockReason,
  type ResourceSaveInput,
} from '@/lib/content'
import { BUILT_IN_SOURCE_IDS, INTEGRATION_STATUSES, SOURCE_KIND_META, builtInSources } from '@/lib/sources'
import { deleteMediaBlobs } from '@/lib/media-store'
import { BASE_RESOURCES } from '@/lib/library'
import { QUIZZES, getQuizById } from '@/lib/quizzes'
import { BADGES, BADGE_MAP, ROLE_HOME } from '@/lib/badges'
import { BASE_AREAS, areaKey, flattenArea, getGrade, gradeName, gradeNumber, levelOfGrade, mergeAreas } from '@/lib/curriculum'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import {
  isLocalDemoEmail,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  syncAttemptToSupabase,
  syncProfileToSupabase,
  syncProgressToSupabase,
} from '@/lib/supabase/sync'

/* ------------------------------ Constants & helpers ------------------------------ */

const DB_KEY = 'elimu.db.v1'
const SESSION_KEY = 'elimu.session.v1'
const THEME_KEY = 'elimu.theme'
const DB_VERSION = 1

export const DEMO_PASSWORD = 'Demo1234!'

export const DEMO_ACCOUNTS: { role: Role; email: string; name: string; blurb: string }[] = [
  { role: 'student', email: 'student@demo.elimu.ke', name: 'Brian Wanjiku', blurb: 'Grade 7 learner' },
  { role: 'teacher', email: 'teacher@demo.elimu.ke', name: 'Grace Njeri', blurb: 'Grade 7 class teacher' },
  { role: 'parent', email: 'parent@demo.elimu.ke', name: 'Peter Wanjiku', blurb: 'Parent of Brian' },
  { role: 'admin', email: 'admin@demo.elimu.ke', name: 'Edwin Kariuki', blurb: 'Platform administrator' },
]

export type ThemeMode = 'light' | 'dark' | 'system'

export interface AuthResult {
  ok: boolean
  error?: string
  user?: UserProfile
}

export interface ActionResult {
  ok: boolean
  error?: string
  id?: string
}

/** Input for creating or updating a school-added content source in the registry. */
export interface SourceInput {
  id?: string
  name: string
  kind: SourceKind
  organization: string
  description: string
  homepageUrl?: string
  integrationStatus: IntegrationStatus
  licenseSummary: string
  termsNotes: string
  allowedUsage: string
  attributionRequired?: boolean
  requirements?: string[]
}

export function emptyProgress(): UserProgress {
  return {
    xp: 0,
    streakCount: 0,
    bestStreak: 0,
    lastActiveDate: null,
    completedLessons: [],
    bookmarkedLessons: [],
    recentLessons: [],
    attempts: [],
    badges: [],
    careerExplored: [],
    bookmarkedResources: [],
    resourceProgress: {},
  }
}

function normalizeProgress(value: Partial<UserProgress> | undefined): UserProgress {
  return {
    ...emptyProgress(),
    ...(value ?? {}),
    bookmarkedLessons: Array.isArray(value?.bookmarkedLessons) ? [...value.bookmarkedLessons] : [],
    recentLessons: Array.isArray(value?.recentLessons) ? [...value.recentLessons] : [],
    resourceProgress: { ...(value?.resourceProgress ?? {}) },
  }
}

function toProfile(user: StoredUser): UserProfile {
  const { passwordHash: _hash, salt: _salt, ...profile } = user
  void _hash
  void _salt
  return profile
}

function bufToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i] ?? 0)
  return btoa(binary)
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64)
  const buffer = new ArrayBuffer(binary.length)
  const view = new Uint8Array(buffer)
  for (let i = 0; i < binary.length; i += 1) view[i] = binary.charCodeAt(i)
  return view
}

function randomSalt(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return bufToBase64(bytes.buffer)
}

async function hashPassword(password: string, saltB64: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const salt = base64ToBytes(saltB64)
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 120_000, hash: 'SHA-256' },
    key,
    256,
  )
  return bufToBase64(bits)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString()
}

function emptyDb(): AppDB {
  return {
    version: DB_VERSION,
    users: [],
    progress: {},
    classes: [],
    assignments: [],
    parentLinks: [],
    announcements: [],
    notifications: [],
    resources: [],
    sources: builtInSources(),
    customAreas: [],
    customStrands: [],
    descending: [],
  }
}

/* ------------------------------ Seed data ------------------------------ */

function lessonIdsForGrade(gradeId: string, preferredKeys: string[], count: number): string[] {
  const ids: string[] = []
  const matching = BASE_AREAS.filter((area) => area.gradeId === gradeId && preferredKeys.includes(areaKey(area)))
  for (const area of matching) {
    for (const flat of flattenArea(area)) {
      ids.push(flat.lesson.id)
      if (ids.length >= count) return ids
    }
  }
  return ids
}

function sampleAttempt(quizId: string, correctCount: number, daysAgo: number): Attempt {
  const quiz = getQuizById(quizId)
  if (!quiz) throw new Error(`Unknown quiz ${quizId}`)
  const total = quiz.questions.length
  const correct = Math.max(0, Math.min(correctCount, total))
  return {
    id: generateId('att-'),
    quizId,
    areaId: quiz.areaId,
    correct,
    total,
    scorePct: Math.round((correct / total) * 100),
    xpEarned: xpForAttempt(correct, total),
    completedAt: isoDaysAgo(daysAgo),
  }
}

interface SampleSpec {
  name: string
  lessonCount: number
  attempts: [quizId: string, correct: number, daysAgo: number][]
  badges: string[]
  lastActiveDaysAgo: number
  streak: number
}

async function createSeedDb(): Promise<AppDB> {
  const now = new Date().toISOString()
  const db = emptyDb()

  const makeUser = async (
    name: string,
    email: string,
    role: Role,
    extra: Partial<StoredUser> = {},
    password?: string,
  ): Promise<StoredUser> => {
    const salt = randomSalt()
    const passwordHash = password ? await hashPassword(password, salt) : '!sample-account'
    return {
      id: generateId('usr-'),
      name,
      email,
      role,
      active: true,
      createdAt: now,
      salt,
      passwordHash,
      ...extra,
    }
  }

  const student = await makeUser('Brian Wanjiku', 'student@demo.elimu.ke', 'student', {
    gradeId: 'g7',
    school: 'Uhuru Junior School',
  })
  const teacher = await makeUser('Grace Njeri', 'teacher@demo.elimu.ke', 'teacher', {
    school: 'Uhuru Junior School',
  })
  const parent = await makeUser('Peter Wanjiku', 'parent@demo.elimu.ke', 'parent', {
    school: 'Uhuru Junior School',
  })
  const admin = await makeUser('Edwin Kariuki', 'admin@demo.elimu.ke', 'admin', {
    school: 'Elimu KE',
  })
  db.users.push(student, teacher, parent, admin)

  const samples: SampleSpec[] = [
    {
      name: 'Faith Chebet',
      lessonCount: 9,
      attempts: [
        ['g7-math-algebra', 9, 1],
        ['g7-intscience-cells', 6, 2],
        ['g7-pretech-safety', 5, 3],
      ],
      badges: ['first-steps', 'quiz-explorer', 'sharp-mind', 'perfect-score', 'on-a-roll'],
      lastActiveDaysAgo: 1,
      streak: 4,
    },
    {
      name: 'Aisha Hassan',
      lessonCount: 6,
      attempts: [
        ['g7-math-algebra', 7, 1],
        ['g7-intscience-cells', 5, 2],
        ['g7-pretech-safety', 6, 4],
      ],
      badges: ['first-steps', 'quiz-explorer', 'sharp-mind', 'on-a-roll'],
      lastActiveDaysAgo: 1,
      streak: 3,
    },
    {
      name: 'Mercy Wambui',
      lessonCount: 5,
      attempts: [
        ['g7-intscience-cells', 6, 1],
        ['g7-math-algebra', 6, 3],
        ['g7-pretech-safety', 4, 5],
      ],
      badges: ['first-steps', 'quiz-explorer', 'sharp-mind'],
      lastActiveDaysAgo: 1,
      streak: 2,
    },
    {
      name: 'Kevin Mutua',
      lessonCount: 3,
      attempts: [
        ['g7-math-algebra', 4, 2],
        ['g7-intscience-cells', 4, 4],
      ],
      badges: ['first-steps', 'quiz-explorer'],
      lastActiveDaysAgo: 2,
      streak: 2,
    },
    {
      name: 'Daniel Ochieng',
      lessonCount: 1,
      attempts: [['g7-intscience-cells', 2, 3]],
      badges: ['first-steps', 'quiz-explorer'],
      lastActiveDaysAgo: 3,
      streak: 1,
    },
  ]

  const preferredKeys = ['math', 'intscience', 'pretech', 'english']
  const sampleIds: string[] = []
  for (const spec of samples) {
    const sample = await makeUser(spec.name, `${spec.name.toLowerCase().replace(/\s+/g, '.')}@sample.elimu.ke`, 'student', {
      gradeId: 'g7',
      school: 'Uhuru Junior School',
      isSample: true,
    })
    db.users.push(sample)
    sampleIds.push(sample.id)
    const completedLessons = lessonIdsForGrade('g7', preferredKeys, spec.lessonCount)
    const attempts = spec.attempts.map(([quizId, correct, daysAgo]) => sampleAttempt(quizId, correct, daysAgo))
    const xp = completedLessons.length * 20 + attempts.reduce((sum, attempt) => sum + attempt.xpEarned, 0) + spec.streak * 5
    db.progress[sample.id] = {
      ...emptyProgress(),
      xp,
      streakCount: spec.streak,
      bestStreak: spec.streak + 1,
      lastActiveDate: toDateKey(new Date(Date.now() - spec.lastActiveDaysAgo * 86_400_000)),
      completedLessons,
      attempts,
      badges: spec.badges,
      careerExplored: spec.lessonCount > 5 ? ['software-engineer', 'electrician', 'chef'] : [],
    }
  }

  // Demo learner starts with a little history so dashboards are meaningful.
  const studentLessons = ['g7-math-s1-ss0-t0', 'g7-english-s1-ss0-t0']
  const studentAttempts = [sampleAttempt('g7-math-algebra', 6, 1)]
  db.progress[student.id] = {
    ...emptyProgress(),
    xp: studentLessons.length * 20 + studentAttempts.reduce((sum, a) => sum + a.xpEarned, 0),
    streakCount: 1,
    bestStreak: 2,
    lastActiveDate: toDateKey(new Date(Date.now() - 86_400_000)),
    completedLessons: studentLessons,
    attempts: studentAttempts,
    badges: ['first-steps', 'quiz-explorer'],
    careerExplored: [],
  }
  for (const u of [teacher, parent, admin]) db.progress[u.id] = emptyProgress()

  db.classes.push({
    id: 'class-demo-g7',
    name: 'Grade 7 East (Sample Class)',
    gradeId: 'g7',
    teacherId: teacher.id,
    studentIds: [student.id, ...sampleIds],
    createdAt: now,
    isSample: true,
  })

  db.assignments.push({
    id: 'assign-demo-1',
    classId: 'class-demo-g7',
    quizId: 'g7-intscience-cells',
    title: 'Cells and Ecosystems quiz',
    instructions: 'Revise the Cells and Ecosystems study guide in the Digital Library, then attempt the quiz before the due date.',
    dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString(),
    createdAt: now,
    createdBy: teacher.id,
  })

  db.parentLinks.push({ parentId: parent.id, childId: student.id, linkedAt: now })

  db.announcements.push({
    id: generateId('ann-'),
    title: 'Welcome to Elimu KE',
    body: 'Explore your learning areas, take a quiz, and visit the Revision Centre to strengthen weak areas. Teachers can share resources from the Teacher Studio for approval.',
    audience: 'all',
    createdAt: now,
    createdBy: admin.id,
  })

  db.resources.push(...BASE_RESOURCES.map((resource) => ({ ...resource })))

  const welcome: { userId: string; title: string; body: string; href: string; tone: AppNotification['tone'] }[] = [
    { userId: student.id, title: 'Karibu, Brian!', body: 'Continue your Grade 7 learning in the Learning Hub and try a quiz to earn XP.', href: '/student/dashboard', tone: 'info' },
    { userId: teacher.id, title: 'Your sample class is ready', body: 'View the Grade 7 East class, check performance and share resources for approval.', href: '/teacher', tone: 'info' },
    { userId: parent.id, title: 'Track Brian\'s progress', body: 'Open your parent dashboard to see quiz results, activity and areas to support at home.', href: '/parent', tone: 'info' },
    { userId: admin.id, title: 'Platform setup checklist', body: 'Review integrations, add official curriculum content and manage users and announcements.', href: '/admin', tone: 'info' },
  ]
  for (const item of welcome) {
    db.notifications.push({
      id: generateId('ntf-'),
      userId: item.userId,
      title: item.title,
      body: item.body,
      tone: item.tone,
      href: item.href,
      createdAt: now,
      read: false,
    })
  }

  return db
}

function notification(
  userId: string,
  title: string,
  body: string,
  tone: AppNotification['tone'] = 'info',
  href?: string,
): AppNotification {
  return { id: generateId('ntf-'), userId, title, body, tone, ...(href ? { href } : {}), createdAt: new Date().toISOString(), read: false }
}

function badgeNotifications(userId: string, badgeIds: string[]): AppNotification[] {
  return badgeIds.map((badgeId) => {
    const badge = BADGE_MAP[badgeId]
    return notification(
      userId,
      'New badge earned!',
      badge ? `${badge.emoji} ${badge.name}: ${badge.description}` : 'You earned a new badge.',
      'success',
      '/achievements',
    )
  })
}

/* ------------------------------ Context ------------------------------ */

interface AppContextValue {
  ready: boolean
  db: AppDB
  user: UserProfile | null
  areas: LearningArea[]
  progress: UserProgress
  progressFor: (userId: string) => UserProgress
  getUser: (userId: string) => UserProfile | undefined
  theme: ThemeMode
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  // auth
  login: (email: string, password: string) => Promise<AuthResult>
  register: (input: RegisterInput) => Promise<AuthResult>
  demoLogin: (role: Role) => Promise<AuthResult>
  logout: () => void
  updateProfile: (patch: { name?: string; school?: string; gradeId?: string }) => AuthResult
  // learning
  completeLesson: (lessonId: string, areaId: string) => { xpEarned: number; newBadges: string[]; alreadyDone: boolean }
  toggleLessonBookmark: (lessonId: string) => void
  recordLessonVisit: (lessonId: string, areaId: string) => void
  recordAttempt: (input: { quizId: string; answers: Record<string, AnswerValue | undefined>; isRevision?: boolean }) => { attempt: Attempt; newBadges: string[] } | null
  toggleBookmark: (resourceId: string) => void
  markResourceViewed: (resourceId: string) => void
  completeResource: (resourceId: string) => { xpEarned: number; alreadyDone: boolean }
  exploreCareer: (careerId: string) => void
  // notifications
  notifications: AppNotification[]
  unreadCount: number
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  // teacher / admin shared
  myClasses: SchoolClass[]
  createClass: (name: string, gradeId: string) => ActionResult
  removeClass: (classId: string) => void
  addStudentToClass: (classId: string, email: string) => ActionResult
  removeStudentFromClass: (classId: string, studentId: string) => void
  createAssignment: (input: { classId: string; quizId: string; title: string; instructions?: string; dueDate: string }) => ActionResult
  deleteAssignment: (assignmentId: string) => void
  submitResource: (input: {
    title: string
    description: string
    type: ResourceType
    gradeIds: string[]
    areaId?: string
    accent: Accent
    content: string
  }) => ActionResult
  reviewResource: (resourceId: string, decision: 'published' | 'rejected', note?: string) => ActionResult
  // content management (admin CMS + teacher generator)
  saveResource: (input: ResourceSaveInput) => ActionResult
  reviewContent: (resourceId: string, action: ReviewAction, note?: string) => ActionResult
  deleteContent: (resourceId: string) => ActionResult
  saveSource: (input: SourceInput) => ActionResult
  deleteSource: (sourceId: string) => ActionResult
  // parent
  linkedChildren: UserProfile[]
  linkChild: (email: string) => ActionResult
  unlinkChild: (childId: string) => void
  // admin
  createAnnouncement: (input: { title: string; body: string; audience: Role | 'all' }) => ActionResult
  deleteAnnouncement: (id: string) => void
  setUserRole: (userId: string, role: Role) => ActionResult
  setUserActive: (userId: string, active: boolean) => ActionResult
  addCustomArea: (input: {
    gradeId: string
    name: string
    description: string
    strandTitle: string
    topicTitle: string
    objective: string
    summary: string
    keyPoints: string[]
  }) => ActionResult
  addCustomStrand: (input: {
    areaId: string
    title: string
    description: string
    topicTitle: string
    objective: string
    summary: string
    keyPoints: string[]
  }) => ActionResult
  removeCustomArea: (areaId: string) => void
  removeCustomStrand: (strandId: string) => void
  resetDemoData: () => Promise<void>
}

const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

/* ------------------------------ Provider ------------------------------ */

export function AppProvider({ children }: { children: ReactNode }) {
  const dbRef = useRef<AppDB>(emptyDb())
  const sessionRef = useRef<string | null>(null)
  const [db, setDb] = useState<AppDB>(emptyDb())
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [theme, setThemeState] = useState<ThemeMode>('system')
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')

  const commit = useCallback((updater: (current: AppDB) => AppDB) => {
    const next = updater(dbRef.current)
    dbRef.current = next
    setDb(next)
  }, [])

  const setSession = useCallback((id: string | null) => {
    sessionRef.current = id
    setSessionId(id)
    try {
      if (id) localStorage.setItem(SESSION_KEY, id)
      else localStorage.removeItem(SESSION_KEY)
    } catch {
      /* storage unavailable */
    }
  }, [])

  // Load database + session on mount.
  useEffect(() => {
    let cancelled = false
    async function init() {
      let loaded: AppDB | null = null
      try {
        const raw = localStorage.getItem(DB_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as AppDB
          if (parsed && parsed.version === DB_VERSION && Array.isArray(parsed.users)) {
            const base = { ...emptyDb(), ...parsed }
            loaded = normalizeDb({
              ...base,
              progress: Object.fromEntries(
                Object.entries(base.progress ?? {}).map(([userId, value]) => [userId, normalizeProgress(value)]),
              ),
            })
          }
        }
      } catch {
        loaded = null
      }
      if (!loaded) {
        loaded = await createSeedDb()
        try {
          localStorage.setItem(DB_KEY, JSON.stringify(loaded))
        } catch {
          /* ignore */
        }
      }
      if (cancelled) return
      dbRef.current = loaded
      setDb(loaded)
      let savedSession: string | null = null
      try {
        savedSession = localStorage.getItem(SESSION_KEY)
      } catch {
        savedSession = null
      }
      if (savedSession && loaded.users.some((u) => u.id === savedSession && u.active)) {
        sessionRef.current = savedSession
        setSessionId(savedSession)
      }
      try {
        const savedTheme = localStorage.getItem(THEME_KEY)
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') setThemeState(savedTheme)
      } catch {
        /* ignore */
      }
      setReady(true)
    }
    void init()
    return () => {
      cancelled = true
    }
  }, [])

  // Persist database changes.
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
      /* storage full or unavailable */
    }
  }, [db, ready])

  // Theme handling.
  const applyTheme = useCallback((mode: ThemeMode) => {
    const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    const dark = mode === 'dark' || (mode === 'system' && prefersDark)
    document.documentElement.classList.toggle('dark', dark)
    setResolvedTheme(dark ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    if (!ready) return
    applyTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* ignore */
    }
    if (theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme, ready, applyTheme])

  const setTheme = useCallback((mode: ThemeMode) => setThemeState(mode), [])
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const currentlyDark = prev === 'dark' || (prev === 'system' && prefersDark)
      return currentlyDark ? 'light' : 'dark'
    })
  }, [])

  const areas = useMemo(() => mergeAreas(db.customAreas, db.customStrands), [db.customAreas, db.customStrands])

  const sessionUser = useMemo(
    () => (sessionId ? db.users.find((u) => u.id === sessionId && u.active) : undefined),
    [db.users, sessionId],
  )
  const user = useMemo(() => (sessionUser ? toProfile(sessionUser) : null), [sessionUser])

  const progressFor = useCallback(
    (userId: string): UserProgress => normalizeProgress(db.progress[userId]),
    [db.progress],
  )
  const getUser = useCallback(
    (userId: string): UserProfile | undefined => {
      const found = db.users.find((u) => u.id === userId)
      return found ? toProfile(found) : undefined
    },
    [db.users],
  )

  const progress = useMemo(() => (user ? progressFor(user.id) : emptyProgress()), [user, progressFor])

  /* ---------- Auth ---------- */

  const login = useCallback(async (emailInput: string, password: string): Promise<AuthResult> => {
    const email = emailInput.trim().toLowerCase()
    if (!email || !password) return { ok: false, error: 'Enter your email and password.' }

    // Real non-demo accounts authenticate with Supabase when configured.
    if (isSupabaseConfigured() && !isLocalDemoEmail(email)) {
      const cloud = await signInWithSupabase(email, password)
      if (cloud.ok && cloud.user) {
        const cloudUser = cloud.user
        const stored: StoredUser = {
          ...cloudUser,
          passwordHash: '!supabase-auth',
          salt: '',
        }
        commit((current) => {
          const exists = current.users.some((u) => u.id === stored.id || u.email.toLowerCase() === email)
          const users = exists
            ? current.users.map((u) => (u.id === stored.id || u.email.toLowerCase() === email ? { ...u, ...stored } : u))
            : [...current.users, stored]
          const mergedProgress = normalizeProgress({
            ...current.progress[stored.id],
            ...(cloud.progress ?? {}),
          })
          return {
            ...current,
            users,
            progress: { ...current.progress, [stored.id]: mergedProgress },
          }
        })
        setSession(stored.id)
        return { ok: true, user: cloudUser }
      }
      // Fall through to local check only if the user exists locally (e.g., created offline earlier).
      const localFound = dbRef.current.users.find((u) => u.email.toLowerCase() === email && !u.passwordHash.startsWith('!'))
      if (!localFound) {
        return { ok: false, error: cloud.error ?? 'Incorrect email or password.' }
      }
    }

    const found = dbRef.current.users.find((u) => u.email.toLowerCase() === email)
    if (!found || found.passwordHash.startsWith('!')) {
      return { ok: false, error: 'No account found with that email and password.' }
    }
    if (!found.active) return { ok: false, error: 'This account has been deactivated. Contact your administrator.' }
    const hashed = await hashPassword(password, found.salt)
    if (hashed !== found.passwordHash) return { ok: false, error: 'Incorrect email or password.' }
    setSession(found.id)
    return { ok: true, user: toProfile(found) }
  }, [commit, setSession])

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    const name = input.name.trim()
    const email = input.email.trim().toLowerCase()
    if (name.length < 2) return { ok: false, error: 'Please enter your full name.' }
    if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please enter a valid email address.' }
    if (input.password.length < 8) return { ok: false, error: 'Password must be at least 8 characters long.' }
    if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
      return { ok: false, error: 'Password must include at least one letter and one number.' }
    }
    if (input.role === 'student' && !getGrade(input.gradeId)) {
      return { ok: false, error: 'Please select the learner\'s grade.' }
    }

    if (isSupabaseConfigured() && !isLocalDemoEmail(email)) {
      const cloud = await signUpWithSupabase(input)
      if (!cloud.ok || !cloud.user) {
        return { ok: false, error: cloud.error ?? 'Could not create your account.' }
      }
      if (cloud.needsEmailVerification) {
        return {
          ok: false,
          error: 'Account created in Supabase! Please check your email inbox to confirm your address, then log in.',
        }
      }
      const cloudUser = cloud.user
      const newUser: StoredUser = { ...cloudUser, passwordHash: '!supabase-auth', salt: '' }
      commit((current) => ({
        ...current,
        users: [...current.users.filter((u) => u.id !== newUser.id && u.email.toLowerCase() !== email), newUser],
        progress: { ...current.progress, [newUser.id]: emptyProgress() },
        notifications: [
          ...current.notifications,
          notification(
            newUser.id,
            `Karibu, ${name.split(' ')[0]}!`,
            'Your account is synced with Supabase cloud storage.',
            'success',
            ROLE_HOME[newUser.role],
          ),
        ],
      }))
      setSession(newUser.id)
      return { ok: true, user: cloudUser }
    }

    if (dbRef.current.users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists. Try logging in.' }
    }
    const salt = randomSalt()
    const passwordHash = await hashPassword(input.password, salt)
    const newUser: StoredUser = {
      id: generateId('usr-'),
      name,
      email,
      role: input.role,
      ...(input.gradeId ? { gradeId: input.gradeId } : {}),
      ...(input.school?.trim() ? { school: input.school.trim() } : {}),
      active: true,
      createdAt: new Date().toISOString(),
      salt,
      passwordHash,
    }
    commit((current) => {
      const welcomeText =
        newUser.role === 'student'
          ? 'Head to the Learning Hub to start your first lesson.'
          : newUser.role === 'teacher'
            ? 'Create a class, share resources for approval and assign quizzes.'
            : 'Link your child from the Parent Dashboard to follow their progress.'
      return {
        ...current,
        users: [...current.users, newUser],
        progress: { ...current.progress, [newUser.id]: emptyProgress() },
        notifications: [
          ...current.notifications,
          notification(newUser.id, `Karibu, ${name.split(' ')[0]}!`, welcomeText, 'success', ROLE_HOME[newUser.role]),
        ],
      }
    })
    setSession(newUser.id)
    return { ok: true, user: toProfile(newUser) }
  }, [commit, setSession])

  const demoLogin = useCallback(async (role: Role): Promise<AuthResult> => {
    const email = `${role}@demo.elimu.ke`
    const found = dbRef.current.users.find((u) => u.email === email && u.active)
    if (!found) return { ok: false, error: 'Demo account is unavailable. Reset demo data from the login page.' }
    setSession(found.id)
    return { ok: true, user: toProfile(found) }
  }, [setSession])

  const logout = useCallback(() => {
    setSession(null)
    void signOutFromSupabase()
  }, [setSession])

  const updateProfile = useCallback((patch: { name?: string; school?: string; gradeId?: string }): AuthResult => {
    const uid = sessionRef.current
    if (!uid) return { ok: false, error: 'You must be logged in.' }
    commit((current) => ({
      ...current,
      users: current.users.map((u) => {
        if (u.id !== uid) return u
        const nextName = patch.name !== undefined ? patch.name.trim() : u.name
        if (nextName.length < 2) return u
        return {
          ...u,
          name: nextName,
          school: patch.school !== undefined ? patch.school.trim() : u.school,
          gradeId: patch.gradeId && getGrade(patch.gradeId) ? patch.gradeId : u.gradeId,
        }
      }),
    }))
    void syncProfileToSupabase(uid, patch)
    return { ok: true }
  }, [commit])

  /* ---------- Learning progress ---------- */

  const completeLesson = useCallback((lessonId: string, areaId: string) => {
    const uid = sessionRef.current
    if (!uid) return { xpEarned: 0, newBadges: [] as string[], alreadyDone: false }
    const current = dbRef.current
    const previous = normalizeProgress(current.progress[uid])
    if (previous.completedLessons.includes(lessonId)) {
      return { xpEarned: 0, newBadges: [] as string[], alreadyDone: true }
    }
    let updated: UserProgress = touchStreak({
      ...previous,
      completedLessons: [...previous.completedLessons, lessonId],
      xp: previous.xp + 20,
    })
    const earned = determineEarnedBadges(updated, { kind: 'lesson', newlyCompletedLessonArea: areaId })
    updated = { ...updated, badges: [...updated.badges, ...earned] }
    commit((dbNow) => ({
      ...dbNow,
      progress: { ...dbNow.progress, [uid]: updated },
      notifications: [...dbNow.notifications, ...badgeNotifications(uid, earned)],
    }))
    void syncProgressToSupabase(uid, updated)
    return { xpEarned: 20, newBadges: earned, alreadyDone: false }
  }, [commit])

  const recordAttempt = useCallback((input: { quizId: string; answers: Record<string, AnswerValue | undefined>; isRevision?: boolean }) => {
    const uid = sessionRef.current
    const quiz = getQuizById(input.quizId)
    if (!uid || !quiz) return null
    const scored = scoreQuiz(quiz, input.answers)
    const attempt: Attempt = {
      id: generateId('att-'),
      quizId: quiz.id,
      areaId: quiz.areaId,
      correct: scored.correct,
      total: scored.total,
      scorePct: scored.scorePct,
      xpEarned: xpForAttempt(scored.correct, scored.total),
      completedAt: new Date().toISOString(),
      ...(input.isRevision ? { isRevision: true } : {}),
    }
    const current = dbRef.current
    const previous = normalizeProgress(current.progress[uid])
    const streakTouched = touchStreak(previous)
    let updated: UserProgress = {
      ...streakTouched,
      attempts: [attempt, ...streakTouched.attempts],
      xp: streakTouched.xp + attempt.xpEarned,
    }
    const earned = determineEarnedBadges(updated, { kind: 'quiz', quizScorePct: scored.scorePct })
    updated = { ...updated, badges: [...updated.badges, ...earned] }
    commit((dbNow) => ({
      ...dbNow,
      progress: { ...dbNow.progress, [uid]: updated },
      notifications: [...dbNow.notifications, ...badgeNotifications(uid, earned)],
    }))
    void syncAttemptToSupabase(uid, attempt)
    void syncProgressToSupabase(uid, updated)
    return { attempt, newBadges: earned }
  }, [commit])

  const toggleBookmark = useCallback((resourceId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    commit((current) => {
      const previous = normalizeProgress(current.progress[uid])
      const has = previous.bookmarkedResources.includes(resourceId)
      const bookmarkedResources = has
        ? previous.bookmarkedResources.filter((id) => id !== resourceId)
        : [...previous.bookmarkedResources, resourceId]
      return {
        ...current,
        progress: { ...current.progress, [uid]: { ...previous, bookmarkedResources } },
      }
    })
  }, [commit])

  /** Records that a learner opened an approved library resource (throttled to one write per 5 minutes). */
  const markResourceViewed = useCallback((resourceId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    const current = dbRef.current
    const resource = current.resources.find((r) => r.id === resourceId)
    if (!resource || !isPubliclyVisible(resource)) return
    const previous = normalizeProgress(current.progress[uid])
    const entry = previous.resourceProgress[resourceId]
    const now = new Date()
    if (entry && now.getTime() - new Date(entry.lastViewedAt).getTime() < 5 * 60_000) return
    const iso = now.toISOString()
    const nextEntry = {
      firstViewedAt: entry?.firstViewedAt ?? iso,
      lastViewedAt: iso,
      ...(entry?.completedAt ? { completedAt: entry.completedAt, xpEarned: entry.xpEarned } : {}),
    }
    commit((dbNow) => {
      const latest = normalizeProgress(dbNow.progress[uid])
      return {
        ...dbNow,
        progress: {
          ...dbNow.progress,
          [uid]: { ...latest, resourceProgress: { ...latest.resourceProgress, [resourceId]: nextEntry } },
        },
      }
    })
  }, [commit])

  const completeResource = useCallback((resourceId: string) => {
    const uid = sessionRef.current
    if (!uid) return { xpEarned: 0, alreadyDone: false }
    const current = dbRef.current
    const resource = current.resources.find((r) => r.id === resourceId)
    if (!resource || !isPubliclyVisible(resource)) return { xpEarned: 0, alreadyDone: false }
    const previous = normalizeProgress(current.progress[uid])
    const entry = previous.resourceProgress[resourceId]
    if (entry?.completedAt) return { xpEarned: 0, alreadyDone: true }
    const now = new Date().toISOString()
    const updated = touchStreak({
      ...previous,
      xp: previous.xp + RESOURCE_COMPLETE_XP,
      resourceProgress: {
        ...previous.resourceProgress,
        [resourceId]: {
          firstViewedAt: entry?.firstViewedAt ?? now,
          lastViewedAt: now,
          completedAt: now,
          xpEarned: RESOURCE_COMPLETE_XP,
        },
      },
    })
    commit((dbNow) => ({
      ...dbNow,
      progress: { ...dbNow.progress, [uid]: updated },
      notifications: [
        ...dbNow.notifications,
        notification(uid, 'Material completed', `You finished “${resource.title}” and earned ${RESOURCE_COMPLETE_XP} XP.`, 'success', '/library'),
      ],
    }))
    return { xpEarned: RESOURCE_COMPLETE_XP, alreadyDone: false }
  }, [commit])

  const toggleLessonBookmark = useCallback((lessonId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    commit((current) => {
      const previous = normalizeProgress(current.progress[uid])
      const exists = previous.bookmarkedLessons.includes(lessonId)
      const bookmarkedLessons = exists
        ? previous.bookmarkedLessons.filter((id) => id !== lessonId)
        : [lessonId, ...previous.bookmarkedLessons]
      return { ...current, progress: { ...current.progress, [uid]: { ...previous, bookmarkedLessons } } }
    })
  }, [commit])

  const recordLessonVisit = useCallback((lessonId: string, areaId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    commit((current) => {
      const previous = normalizeProgress(current.progress[uid])
      const now = new Date().toISOString()
      const filtered = previous.recentLessons.filter((entry) => entry.lessonId !== lessonId)
      const recentLessons = [{ lessonId, areaId, visitedAt: now }, ...filtered].slice(0, 12)
      return { ...current, progress: { ...current.progress, [uid]: { ...previous, recentLessons } } }
    })
  }, [commit])

  const exploreCareer = useCallback((careerId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    const current = dbRef.current
    const previous = normalizeProgress(current.progress[uid])
    if (previous.careerExplored.includes(careerId)) return
    let updated: UserProgress = {
      ...previous,
      careerExplored: [...previous.careerExplored, careerId],
      xp: previous.xp + 5,
    }
    const earned = determineEarnedBadges(updated, { kind: 'career' })
    updated = { ...updated, badges: [...updated.badges, ...earned] }
    commit((dbNow) => ({
      ...dbNow,
      progress: { ...dbNow.progress, [uid]: updated },
      notifications: [...dbNow.notifications, ...badgeNotifications(uid, earned)],
    }))
  }, [commit])

  /* ---------- Notifications ---------- */

  const notifications = useMemo(
    () =>
      user
        ? db.notifications
            .filter((item) => item.userId === user.id)
            .slice()
            .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        : [],
    [db.notifications, user],
  )
  const unreadCount = useMemo(() => notifications.filter((item) => !item.read).length, [notifications])

  const markNotificationRead = useCallback((id: string) => {
    commit((current) => ({
      ...current,
      notifications: current.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
    }))
  }, [commit])

  const markAllNotificationsRead = useCallback(() => {
    const uid = sessionRef.current
    if (!uid) return
    commit((current) => ({
      ...current,
      notifications: current.notifications.map((item) => (item.userId === uid ? { ...item, read: true } : item)),
    }))
  }, [commit])

  /* ---------- Teacher ---------- */

  const myClasses = useMemo(() => {
    if (!user) return []
    if (user.role === 'admin') return db.classes
    if (user.role === 'teacher') return db.classes.filter((c) => c.teacherId === user.id)
    return []
  }, [db.classes, user])

  const canManageClasses = useCallback((current: AppDB, classId: string): SchoolClass | undefined => {
    const uid = sessionRef.current
    const actor = current.users.find((u) => u.id === uid)
    const cls = current.classes.find((c) => c.id === classId)
    if (!actor || !cls) return undefined
    if (actor.role === 'admin' || (actor.role === 'teacher' && cls.teacherId === actor.id)) return cls
    return undefined
  }, [])

  const createClass = useCallback((name: string, gradeId: string): ActionResult => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || (actor.role !== 'teacher' && actor.role !== 'admin')) return { ok: false, error: 'Only teachers can create classes.' }
    if (name.trim().length < 2) return { ok: false, error: 'Enter a class name.' }
    if (!getGrade(gradeId)) return { ok: false, error: 'Select a grade for the class.' }
    const id = generateId('cls-')
    const cls: SchoolClass = {
      id,
      name: name.trim(),
      gradeId,
      teacherId: actor.id,
      studentIds: [],
      createdAt: new Date().toISOString(),
    }
    commit((current) => ({ ...current, classes: [...current.classes, cls] }))
    return { ok: true, id }
  }, [commit])

  const removeClass = useCallback((classId: string) => {
    commit((current) => {
      if (!canManageClasses(current, classId)) return current
      return {
        ...current,
        classes: current.classes.filter((c) => c.id !== classId),
        assignments: current.assignments.filter((a) => a.classId !== classId),
      }
    })
  }, [commit, canManageClasses])

  const addStudentToClass = useCallback((classId: string, emailInput: string): ActionResult => {
    const email = emailInput.trim().toLowerCase()
    const current = dbRef.current
    if (!canManageClasses(current, classId)) return { ok: false, error: 'You can only manage your own classes.' }
    const student = current.users.find((u) => u.email.toLowerCase() === email && u.role === 'student')
    if (!student) return { ok: false, error: 'No learner account found with that email. Ask the learner to register first.' }
    const cls = current.classes.find((c) => c.id === classId)
    if (!cls) return { ok: false, error: 'Class not found.' }
    if (cls.studentIds.includes(student.id)) return { ok: false, error: 'That learner is already in this class.' }
    commit((dbNow) => ({
      ...dbNow,
      classes: dbNow.classes.map((c) => (c.id === classId ? { ...c, studentIds: [...c.studentIds, student.id] } : c)),
      notifications: [
        ...dbNow.notifications,
        notification(student.id, `You were added to ${cls.name}`, 'Your teacher added you to the class. Check assignments on your dashboard.', 'info', '/student/dashboard'),
      ],
    }))
    return { ok: true }
  }, [commit, canManageClasses])

  const removeStudentFromClass = useCallback((classId: string, studentId: string) => {
    commit((current) => {
      if (!canManageClasses(current, classId)) return current
      return {
        ...current,
        classes: current.classes.map((c) =>
          c.id === classId ? { ...c, studentIds: c.studentIds.filter((id) => id !== studentId) } : c,
        ),
      }
    })
  }, [commit, canManageClasses])

  const createAssignment = useCallback((input: { classId: string; quizId: string; title: string; instructions?: string; dueDate: string }): ActionResult => {
    const uid = sessionRef.current
    const current = dbRef.current
    const cls = canManageClasses(current, input.classId)
    if (!uid || !cls) return { ok: false, error: 'Choose one of your classes.' }
    const quiz = getQuizById(input.quizId)
    if (!quiz) return { ok: false, error: 'Choose a valid quiz.' }
    if (input.title.trim().length < 2) return { ok: false, error: 'Enter an assignment title.' }
    const due = new Date(input.dueDate)
    if (Number.isNaN(due.getTime())) return { ok: false, error: 'Enter a valid due date.' }
    const assignment: Assignment = {
      id: generateId('asg-'),
      classId: cls.id,
      quizId: quiz.id,
      title: input.title.trim(),
      ...(input.instructions?.trim() ? { instructions: input.instructions.trim() } : {}),
      dueDate: due.toISOString(),
      createdAt: new Date().toISOString(),
      createdBy: uid,
    }
    const dueLabel = due.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
    const notes = cls.studentIds.map((studentId) =>
      notification(studentId, `New assignment: ${assignment.title}`, `${quiz.title} • Due ${dueLabel}`, 'info', `/quizzes/${quiz.id}`),
    )
    commit((dbNow) => ({
      ...dbNow,
      assignments: [...dbNow.assignments, assignment],
      notifications: [...dbNow.notifications, ...notes],
    }))
    return { ok: true, id: assignment.id }
  }, [commit, canManageClasses])

  const deleteAssignment = useCallback((assignmentId: string) => {
    commit((current) => {
      const assignment = current.assignments.find((a) => a.id === assignmentId)
      if (!assignment || !canManageClasses(current, assignment.classId)) return current
      return { ...current, assignments: current.assignments.filter((a) => a.id !== assignmentId) }
    })
  }, [commit, canManageClasses])

  /* ---------- Content management (admin CMS + teacher submissions) ---------- */

  const saveResource: AppContextValue['saveResource'] = useCallback((input) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor) return { ok: false, error: 'You must be logged in to manage content.' }
    const isAdmin = actor.role === 'admin'
    const isTeacher = actor.role === 'teacher'
    if (!isAdmin && !isTeacher) return { ok: false, error: 'Only administrators and teachers can manage content.' }

    const existing = input.id ? current.resources.find((r) => r.id === input.id) : undefined
    if (input.id && !existing) return { ok: false, error: 'Resource not found.' }
    if (existing && !canEditResource(existing, actor)) {
      return {
        ok: false,
        error:
          existing.submittedBy === actor.id
            ? 'This resource is already approved, in review or archived. Ask an administrator to make changes.'
            : 'You can only edit resources you created.',
      }
    }
    if (input.publishNow && !isAdmin) return { ok: false, error: 'Only administrators can approve and publish content.' }

    const source = current.sources.find((s) => s.id === input.sourceId) ?? builtInSources().find((s) => s.id === input.sourceId)
    if (!source) return { ok: false, error: 'Choose a valid content source (or add it under Content sources).' }
    if (source.kind === 'ai_generated' && !input.aiModel) {
      return { ok: false, error: 'AI-generated resources must come from the AI Lesson Generator so the model is recorded.' }
    }

    const areas = mergeAreas(current.customAreas, current.customStrands)
    const area = input.areaId ? areas.find((item) => item.id === input.areaId) : undefined
    if (input.areaId && !area) return { ok: false, error: 'The selected learning area was not found. Pick another learning area.' }
    if (area && !input.gradeIds.includes(area.gradeId)) {
      return {
        ok: false,
        error: `${area.name} belongs to ${gradeName(area.gradeId)}. Include that grade or choose another learning area.`,
      }
    }
    const strand = area && input.strandId ? area.strands.find((item) => item.id === input.strandId) : undefined
    if (input.strandId && !area) return { ok: false, error: 'Choose a learning area before choosing a strand.' }
    if (input.strandId && area && !strand) return { ok: false, error: 'The selected strand was not found in that learning area. Pick it again.' }
    const subStrand = strand && input.subStrandId ? strand.subStrands.find((item) => item.id === input.subStrandId) : undefined
    if (input.subStrandId && !strand) return { ok: false, error: 'Choose a strand before choosing a sub-strand.' }
    if (input.subStrandId && strand && !subStrand) return { ok: false, error: 'The selected sub-strand was not found in that strand. Pick it again.' }

    const gradeIds = Array.from(new Set(input.gradeIds))
    const deliveryMode = input.deliveryMode === 'link_out' ? 'link_out' : 'hosted'
    const lessonInput = input.lesson ? normalizeLessonContent(input.lesson) : undefined
    const lesson = deliveryMode === 'hosted' && lessonInput && lessonHasContent(lessonInput) ? lessonInput : undefined
    const body =
      deliveryMode === 'link_out' ? [] : input.body && input.body.length > 0 ? input.body : lesson ? bodyFromLesson(lesson) : []
    let attachments: ResourceAttachment[] = (input.attachments ?? []).map((attachment) => ({
      ...attachment,
      title: attachment.title.trim() || attachment.fileName || 'Attachment',
      ...(attachment.url ? { url: attachment.url.trim() } : {}),
    }))
    if (deliveryMode === 'link_out') {
      attachments = attachments.filter((attachment) => !isUploadKind(attachment.kind) && !attachment.blobKey)
    }
    const objectives = (input.objectives && input.objectives.length > 0 ? input.objectives : (lesson?.objectives ?? []))
      .map((item) => item.trim())
      .filter(Boolean)
    const now = new Date().toISOString()
    const licenseStatus = isLicenseStatus(input.licenseStatus) ? input.licenseStatus : 'original'
    const type: ResourceType = isResourceType(input.type) ? input.type : 'Study guide'
    const readMin = readMinFor({ title: input.title.trim(), description: input.description.trim(), body, lesson })

    const draftInput: ResourceLike = {
      id: existing?.id ?? generateId('res-'),
      title: input.title.trim(),
      description: input.description.trim(),
      type,
      levelId: levelOfGrade(gradeIds[0] ?? existing?.gradeIds[0] ?? 'g7'),
      gradeIds,
      ...(area ? { areaId: area.id, areaName: area.name } : input.areaName?.trim() ? { areaName: input.areaName.trim() } : {}),
      ...(strand
        ? { strandId: strand.id, strandTitle: strand.title }
        : !input.strandId && input.strandTitle?.trim()
          ? { strandTitle: input.strandTitle.trim() }
          : {}),
      ...(subStrand
        ? { subStrandId: subStrand.id, subStrandTitle: subStrand.title }
        : !input.subStrandId && input.subStrandTitle?.trim()
          ? { subStrandTitle: input.subStrandTitle.trim() }
          : {}),
      ...(input.topicTitle?.trim() ? { topicTitle: input.topicTitle.trim() } : {}),
      objectives,
      ...(lesson ? { lesson } : {}),
      body,
      icon: existing?.icon || iconForType(type),
      accent: input.accent ?? existing?.accent ?? defaultAccentForType(type),
      readMin,
      tags: input.tags ?? existing?.tags ?? [],
      submittedBy: existing?.submittedBy ?? actor.id,
      submittedByName: existing?.submittedByName ?? actor.name,
      createdAt: existing?.createdAt ?? now,
      sourceId: source.id,
      sourceName: source.name,
      author: input.author?.trim() || existing?.author || actor.name,
      ...(input.sourceUrl?.trim() ? { sourceUrl: input.sourceUrl.trim() } : {}),
      deliveryMode,
      licenseStatus,
      ...(input.licenseNotes?.trim() ? { licenseNotes: input.licenseNotes.trim() } : {}),
      publicationDate: /^\d{4}-\d{2}-\d{2}$/.test(input.publicationDate ?? '')
        ? (input.publicationDate as string)
        : (existing?.publicationDate ?? now.slice(0, 10)),
      attachments,
      updatedAt: now,
      ...(existing?.submittedAt ? { submittedAt: existing.submittedAt } : {}),
      ...(existing?.reviewedBy ? { reviewedBy: existing.reviewedBy } : {}),
      ...(existing?.reviewedByName ? { reviewedByName: existing.reviewedByName } : {}),
      ...(existing?.reviewedAt ? { reviewedAt: existing.reviewedAt } : {}),
      ...(existing?.reviewNote ? { reviewNote: existing.reviewNote } : {}),
      ...(input.aiModel?.trim() || existing?.aiModel ? { aiModel: input.aiModel?.trim() || existing?.aiModel } : {}),
    }
    const candidate = normalizeResource({ ...draftInput, reviewStatus: 'draft' })

    const block = saveBlockReason({
      title: candidate.title,
      description: candidate.description,
      type: candidate.type,
      gradeIds: candidate.gradeIds,
      deliveryMode: candidate.deliveryMode,
      licenseStatus: candidate.licenseStatus,
      licenseNotes: candidate.licenseNotes,
      sourceUrl: candidate.sourceUrl,
      attachments: candidate.attachments,
      body: candidate.body,
      lesson: candidate.lesson,
    })
    if (block) return { ok: false, error: block }

    let nextStatus: ReviewStatus = existing?.reviewStatus ?? (isAiDrafted(candidate) ? 'ai_draft' : 'draft')
    let reviewNote = existing?.reviewNote
    let reviewedBy = existing?.reviewedBy
    let reviewedByName = existing?.reviewedByName
    let reviewedAt = existing?.reviewedAt
    let submittedAt = existing?.submittedAt

    if (input.submitForReview) {
      if (!canApplyReviewAction(nextStatus, 'submit')) {
        return { ok: false, error: `${REVIEW_STATUS_META[nextStatus].label} resources cannot be submitted for review again.` }
      }
      const ready = publishBlockReason(candidate)
      if (ready) return { ok: false, error: ready }
      nextStatus = 'in_review'
      submittedAt = now
      reviewNote = undefined
    }
    if (input.publishNow) {
      if (!canApplyReviewAction(nextStatus, 'approve')) {
        return { ok: false, error: `${REVIEW_STATUS_META[nextStatus].label} resources cannot be approved directly. Restore or submit it first.` }
      }
      const ready = publishBlockReason(candidate)
      if (ready) return { ok: false, error: ready }
      nextStatus = 'approved'
      reviewedBy = actor.id
      reviewedByName = actor.name
      reviewedAt = now
      reviewNote = undefined
    } else if (nextStatus === 'approved') {
      const ready = publishBlockReason(candidate)
      if (ready) return { ok: false, error: ready }
    }

    const finalResource = normalizeResource({
      ...draftInput,
      reviewStatus: nextStatus,
      reviewNote,
      reviewedBy,
      reviewedByName,
      reviewedAt,
      submittedAt,
    })
    const removedBlobKeys = (existing?.attachments ?? [])
      .filter((old) => old.blobKey && !finalResource.attachments.some((next) => next.blobKey === old.blobKey))
      .map((old) => old.blobKey as string)

    const notes: AppNotification[] = []
    if (input.submitForReview) {
      for (const admin of current.users.filter((u) => u.role === 'admin' && u.active && u.id !== actor.id)) {
        notes.push(
          notification(admin.id, 'Content awaiting review', `${actor.name} submitted “${finalResource.title}” for review.`, 'warning', '/admin/content/review'),
        )
      }
    }

    commit((dbNow) => ({
      ...dbNow,
      resources: existing
        ? dbNow.resources.map((r) => (r.id === finalResource.id ? finalResource : r))
        : [finalResource, ...dbNow.resources],
      notifications: [...dbNow.notifications, ...notes],
    }))
    if (removedBlobKeys.length > 0) void deleteMediaBlobs(removedBlobKeys)
    return { ok: true, id: finalResource.id }
  }, [commit])

  const submitResource: AppContextValue['submitResource'] = useCallback((input) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'teacher') return { ok: false, error: 'Only teachers can submit resources for approval.' }
    if (input.type === 'Lesson') {
      return { ok: false, error: 'Use the AI Lesson Generator to draft a full lesson, or share a study guide, revision notes or worksheet here.' }
    }
    const paragraphs = input.content
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
    if (paragraphs.length === 0) return { ok: false, error: 'Write the resource content.' }
    const area = input.areaId
      ? mergeAreas(current.customAreas, current.customStrands).find((item) => item.id === input.areaId)
      : undefined
    return saveResource({
      title: input.title,
      description: input.description,
      type: input.type,
      gradeIds: input.gradeIds,
      ...(input.areaId ? { areaId: input.areaId } : {}),
      ...(area ? { areaName: area.name } : {}),
      body: [{ heading: input.title.trim(), paragraphs }],
      sourceId: BUILT_IN_SOURCE_IDS.educatorOriginals,
      author: actor.name,
      deliveryMode: 'hosted',
      licenseStatus: 'original',
      publicationDate: new Date().toISOString().slice(0, 10),
      tags: Array.from(new Set([input.type.toLowerCase(), area?.name?.toLowerCase() ?? 'general'])),
      accent: input.accent,
      attachments: [],
      submitForReview: true,
    })
  }, [saveResource])

  const reviewContent: AppContextValue['reviewContent'] = useCallback((resourceId, action, note) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor) return { ok: false, error: 'You must be logged in to review content.' }
    const isAdmin = actor.role === 'admin'
    const resource = current.resources.find((r) => r.id === resourceId)
    if (!resource) return { ok: false, error: 'Resource not found.' }
    if (!isAdmin) {
      if (action !== 'submit') return { ok: false, error: 'Only administrators can review, approve, archive or restore content.' }
      if (resource.submittedBy !== actor.id) return { ok: false, error: 'You can only submit your own resources for review.' }
    }
    if (!canApplyReviewAction(resource.reviewStatus, action)) {
      return {
        ok: false,
        error: `“${REVIEW_ACTION_META[action].label}” is not available for a resource that is ${REVIEW_STATUS_META[resource.reviewStatus].label.toLowerCase()}.`,
      }
    }
    const cleanNote = (note ?? '').trim()
    if (action === 'request_changes' && cleanNote.length < 3) {
      return { ok: false, error: 'Add a reviewer note telling the author what to change.' }
    }
    if (action === 'submit' || action === 'approve') {
      const ready = publishBlockReason(resource)
      if (ready) return { ok: false, error: ready }
    }
    const now = new Date().toISOString()
    const targets: Record<ReviewAction, ReviewStatus> = {
      submit: 'in_review',
      approve: 'approved',
      request_changes: 'changes_requested',
      archive: 'archived',
      restore: 'draft',
    }
    const nextStatus = targets[action]
    const updated = normalizeResource({
      ...resource,
      reviewStatus: nextStatus,
      reviewNote: action === 'request_changes' ? cleanNote : action === 'archive' && cleanNote ? `Archived: ${cleanNote}` : undefined,
      ...(action === 'submit' ? { submittedAt: now } : {}),
      ...(action === 'approve' || action === 'request_changes' ? { reviewedBy: actor.id, reviewedByName: actor.name, reviewedAt: now } : {}),
      ...(action === 'restore'
        ? { reviewedBy: undefined, reviewedByName: undefined, reviewedAt: undefined, reviewNote: undefined, submittedAt: undefined }
        : {}),
      updatedAt: now,
    })

    const notes: AppNotification[] = []
    if (action === 'submit') {
      for (const admin of current.users.filter((u) => u.role === 'admin' && u.active && u.id !== actor.id)) {
        notes.push(
          notification(admin.id, 'Content awaiting review', `${actor.name} submitted “${updated.title}” for review.`, 'warning', '/admin/content/review'),
        )
      }
    }
    if ((action === 'approve' || action === 'request_changes' || action === 'archive') && resource.submittedBy && resource.submittedBy !== actor.id) {
      const title = action === 'approve' ? 'Resource approved' : action === 'request_changes' ? 'Resource needs changes' : 'Resource archived'
      const body =
        action === 'approve'
          ? `“${updated.title}” is now published in the Digital Library.`
          : action === 'request_changes'
            ? `“${updated.title}” was sent back for changes.${cleanNote ? ` Reviewer note: ${cleanNote}` : ''}`
            : `“${updated.title}” has been archived and is no longer visible to learners.`
      notes.push(
        notification(
          resource.submittedBy,
          title,
          body,
          action === 'approve' ? 'success' : action === 'request_changes' ? 'warning' : 'info',
          action === 'approve' ? `/library/${updated.id}` : '/teacher/resources',
        ),
      )
    }

    commit((dbNow) => ({
      ...dbNow,
      resources: dbNow.resources.map((r) => (r.id === updated.id ? updated : r)),
      notifications: [...dbNow.notifications, ...notes],
    }))
    return { ok: true, id: updated.id }
  }, [commit])

  /** Legacy signature used by the Curriculum review tab: 'published' approves, 'rejected' requests changes. */
  const reviewResource: AppContextValue['reviewResource'] = useCallback(
    (resourceId, decision, note) => reviewContent(resourceId, decision === 'published' ? 'approve' : 'request_changes', note),
    [reviewContent],
  )

  const deleteContent: AppContextValue['deleteContent'] = useCallback((resourceId) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can delete content.' }
    const resource = current.resources.find((r) => r.id === resourceId)
    if (!resource) return { ok: false, error: 'Resource not found.' }
    const blobKeys = resource.attachments.map((attachment) => attachment.blobKey).filter((key): key is string => Boolean(key))
    commit((dbNow) => ({ ...dbNow, resources: dbNow.resources.filter((r) => r.id !== resourceId) }))
    if (blobKeys.length > 0) void deleteMediaBlobs(blobKeys)
    return { ok: true }
  }, [commit])

  const saveSource: AppContextValue['saveSource'] = useCallback((input) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can manage content sources.' }
    const existing = input.id ? (current.sources.find((s) => s.id === input.id) ?? builtInSources().find((s) => s.id === input.id)) : undefined
    if (input.id && !existing) return { ok: false, error: 'Source not found.' }
    if (existing?.isBuiltIn) {
      return { ok: false, error: 'Built-in sources describe how the platform connects to official providers and cannot be edited. Add a custom source instead.' }
    }
    const name = input.name.trim()
    if (name.length < 3) return { ok: false, error: 'Give the source a name (at least 3 characters).' }
    if (name.length > 90) return { ok: false, error: 'Keep the source name under 90 characters.' }
    if (!SOURCE_KIND_META[input.kind]) return { ok: false, error: 'Choose a valid source type.' }
    if (input.kind === 'ai_generated') return { ok: false, error: 'AI-generated content uses the built-in AI Lesson Generator source.' }
    if (!INTEGRATION_STATUSES.includes(input.integrationStatus)) return { ok: false, error: 'Choose a valid integration status.' }
    if (input.integrationStatus === 'connected') {
      return {
        ok: false,
        error: '“Connected” is reserved for live technical integrations built into the platform. No external content provider adapter is connected in this build — use “Link-out only”, “Needs credentials”, “Needs agreement” or “Planned”.',
      }
    }
    const organization = input.organization.trim()
    if (organization.length < 2) return { ok: false, error: 'Add the organisation or publisher name.' }
    const description = input.description.trim()
    if (description.length < 10) return { ok: false, error: 'Describe the source in at least 10 characters.' }
    const homepageUrl = (input.homepageUrl ?? '').trim()
    if (homepageUrl && !isValidHttpUrl(homepageUrl)) return { ok: false, error: 'The website URL must start with http:// or https://.' }
    const licenseSummary = input.licenseSummary.trim()
    if (licenseSummary.length < 10) return { ok: false, error: 'Summarise the licence in at least 10 characters.' }
    const termsNotes = input.termsNotes.trim()
    if (termsNotes.length < 5) return { ok: false, error: 'Add terms notes describing what may and may not be done with this content.' }
    const allowedUsage = input.allowedUsage.trim()
    if (allowedUsage.length < 5) return { ok: false, error: 'Describe what staff may do with materials from this source.' }
    if (current.sources.some((source) => source.id !== input.id && source.name.toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: 'A source with that name already exists.' }
    }
    const now = new Date().toISOString()
    const requirements = (input.requirements ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 10)
    const source: ContentSource = {
      id: existing?.id ?? generateId('src-'),
      name,
      kind: input.kind,
      organization,
      description,
      homepageUrl,
      integrationStatus: input.integrationStatus,
      licenseSummary,
      termsNotes,
      allowedUsage,
      attributionRequired: Boolean(input.attributionRequired),
      requirements,
      isBuiltIn: false,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    commit((dbNow) => ({
      ...dbNow,
      sources: existing ? dbNow.sources.map((s) => (s.id === source.id ? source : s)) : [...dbNow.sources, source],
    }))
    return { ok: true, id: source.id }
  }, [commit])

  const deleteSource: AppContextValue['deleteSource'] = useCallback((sourceId) => {
    const uid = sessionRef.current
    const current = dbRef.current
    const actor = current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can manage content sources.' }
    const source = current.sources.find((s) => s.id === sourceId)
    if (!source) return { ok: false, error: 'Source not found.' }
    if (source.isBuiltIn) return { ok: false, error: 'Built-in sources cannot be deleted.' }
    const used = current.resources.filter((resource) => resource.sourceId === sourceId).length
    if (used > 0) {
      return { ok: false, error: `This source is used by ${used} resource${used === 1 ? '' : 's'}. Reassign or delete those resources first.` }
    }
    commit((dbNow) => ({ ...dbNow, sources: dbNow.sources.filter((s) => s.id !== sourceId) }))
    return { ok: true }
  }, [commit])

  /* ---------- Parent ---------- */

  const linkedChildren = useMemo(() => {
    if (!user || user.role !== 'parent') return []
    return db.parentLinks
      .filter((link) => link.parentId === user.id)
      .map((link) => db.users.find((u) => u.id === link.childId))
      .filter((u): u is StoredUser => Boolean(u))
      .map(toProfile)
  }, [db.parentLinks, db.users, user])

  const linkChild = useCallback((emailInput: string): ActionResult => {
    const uid = sessionRef.current
    const email = emailInput.trim().toLowerCase()
    const current = dbRef.current
    if (!current.users.some((u) => u.id === uid && u.role === 'parent')) return { ok: false, error: 'Only parent accounts can link children.' }
    const child = current.users.find((u) => u.email.toLowerCase() === email && u.role === 'student')
    if (!child) return { ok: false, error: 'No learner account found with that email. Ask your child to register as a learner first.' }
    if (current.parentLinks.some((l) => l.parentId === uid && l.childId === child.id)) {
      return { ok: false, error: 'You are already linked to this learner.' }
    }
    const link: ParentLink = { parentId: uid as string, childId: child.id, linkedAt: new Date().toISOString() }
    commit((dbNow) => ({
      ...dbNow,
      parentLinks: [...dbNow.parentLinks, link],
      notifications: [
        ...dbNow.notifications,
        notification(child.id, 'A parent/guardian linked to your account', 'A parent or guardian can now view your learning progress. If this was not expected, tell your teacher.', 'info', '/student/dashboard'),
      ],
    }))
    return { ok: true }
  }, [commit])

  const unlinkChild = useCallback((childId: string) => {
    const uid = sessionRef.current
    if (!uid) return
    commit((current) => ({
      ...current,
      parentLinks: current.parentLinks.filter((l) => !(l.parentId === uid && l.childId === childId)),
    }))
  }, [commit])

  /* ---------- Admin ---------- */

  const createAnnouncement = useCallback((input: { title: string; body: string; audience: Role | 'all' }): ActionResult => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can post announcements.' }
    if (input.title.trim().length < 3) return { ok: false, error: 'Enter an announcement title.' }
    if (input.body.trim().length < 10) return { ok: false, error: 'Write the announcement message.' }
    const announcement: Announcement = {
      id: generateId('ann-'),
      title: input.title.trim(),
      body: input.body.trim(),
      audience: input.audience,
      createdAt: new Date().toISOString(),
      createdBy: actor.id,
    }
    const recipients = dbRef.current.users.filter(
      (u) => u.active && (input.audience === 'all' || u.role === input.audience),
    )
    const notes = recipients.map((recipient) =>
      notification(recipient.id, `Announcement: ${announcement.title}`, announcement.body, 'info', '/notifications'),
    )
    commit((current) => ({
      ...current,
      announcements: [announcement, ...current.announcements],
      notifications: [...current.notifications, ...notes],
    }))
    return { ok: true, id: announcement.id }
  }, [commit])

  const deleteAnnouncement = useCallback((id: string) => {
    commit((current) => ({ ...current, announcements: current.announcements.filter((a) => a.id !== id) }))
  }, [commit])

  const setUserRole = useCallback((userId: string, role: Role): ActionResult => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can change roles.' }
    if (userId === uid) return { ok: false, error: 'You cannot change your own role.' }
    const target = dbRef.current.users.find((u) => u.id === userId)
    if (!target) return { ok: false, error: 'User not found.' }
    if (target.isSample) return { ok: false, error: 'Sample cohort accounts cannot be modified.' }
    const adminCount = dbRef.current.users.filter((u) => u.role === 'admin' && u.active).length
    if (target.role === 'admin' && role !== 'admin' && adminCount <= 1) return { ok: false, error: 'At least one administrator is required.' }
    commit((current) => ({
      ...current,
      users: current.users.map((u) => (u.id === userId ? { ...u, role, ...(role === 'student' && !u.gradeId ? { gradeId: 'g7' } : {}) } : u)),
    }))
    return { ok: true }
  }, [commit])

  const setUserActive = useCallback((userId: string, active: boolean): ActionResult => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can manage accounts.' }
    if (userId === uid) return { ok: false, error: 'You cannot deactivate your own account.' }
    const target = dbRef.current.users.find((u) => u.id === userId)
    if (!target) return { ok: false, error: 'User not found.' }
    if (target.isSample) return { ok: false, error: 'Sample cohort accounts cannot be modified.' }
    commit((current) => ({ ...current, users: current.users.map((u) => (u.id === userId ? { ...u, active } : u)) }))
    return { ok: true }
  }, [commit])

  const addCustomArea: AppContextValue['addCustomArea'] = useCallback((input) => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can add curriculum content.' }
    const grade = getGrade(input.gradeId)
    if (!grade) return { ok: false, error: 'Select a valid grade.' }
    const name = input.name.trim()
    if (name.length < 3) return { ok: false, error: 'Enter a learning area name (at least 3 characters).' }
    if (input.strandTitle.trim().length < 2) return { ok: false, error: 'Enter a strand title.' }
    if (input.topicTitle.trim().length < 2) return { ok: false, error: 'Enter a topic title.' }
    if (input.summary.trim().length < 20) return { ok: false, error: 'Write lesson notes of at least 20 characters.' }
    const existing = mergeAreas(dbRef.current.customAreas, dbRef.current.customStrands).some(
      (a) => a.gradeId === input.gradeId && a.name.toLowerCase() === name.toLowerCase(),
    )
    if (existing) return { ok: false, error: `${name} already exists in ${grade.name}.` }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const areaId = `custom-${input.gradeId}-${slug}`
    const strandId = `${areaId}-s0`
    const subId = `${strandId}-ss0`
    const topicId = `${subId}-t0`
    const objective = input.objective.trim() || `By the end of the lesson, the learner should be able to describe ${input.topicTitle.trim()}.`
    const strand: Strand = {
      id: strandId,
      title: input.strandTitle.trim(),
      description: input.description.trim() || `Learning experiences for ${input.strandTitle.trim()}.`,
      isCustom: true,
      subStrands: [
        {
          id: subId,
          title: 'Core concepts',
          topics: [
            {
              id: topicId,
              title: input.topicTitle.trim(),
              lessons: [
                {
                  id: topicId,
                  title: input.topicTitle.trim(),
                  objective,
                  summary: input.summary.trim(),
                  keyPoints: input.keyPoints.length > 0 ? input.keyPoints : [input.topicTitle.trim()],
                  durationMin: 15,
                },
              ],
            },
          ],
        },
      ],
    }
    const area: LearningArea = {
      id: areaId,
      gradeId: input.gradeId,
      levelId: levelOfGrade(input.gradeId),
      name,
      description: input.description.trim() || `Custom learning area added by ${actor.name}.`,
      icon: 'Sparkles',
      accent: 'golden',
      strands: [strand],
      isCustom: true,
    }
    commit((current) => ({ ...current, customAreas: [...current.customAreas, area] }))
    return { ok: true, id: areaId }
  }, [commit])

  const addCustomStrand: AppContextValue['addCustomStrand'] = useCallback((input) => {
    const uid = sessionRef.current
    const actor = dbRef.current.users.find((u) => u.id === uid)
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Only administrators can add curriculum content.' }
    const merged = mergeAreas(dbRef.current.customAreas, dbRef.current.customStrands)
    const area = merged.find((a) => a.id === input.areaId)
    if (!area) return { ok: false, error: 'Select a learning area.' }
    if (input.title.trim().length < 2) return { ok: false, error: 'Enter a strand title.' }
    if (input.topicTitle.trim().length < 2) return { ok: false, error: 'Enter a topic title.' }
    if (input.summary.trim().length < 20) return { ok: false, error: 'Write lesson notes of at least 20 characters.' }
    const strandId = generateId('custom-strand-')
    const subId = `${strandId}-ss0`
    const topicId = `${subId}-t0`
    const strand: Strand & { areaId: string } = {
      id: strandId,
      areaId: input.areaId,
      title: input.title.trim(),
      description: input.description.trim() || `Strand added by ${actor.name}.`,
      isCustom: true,
      subStrands: [
        {
          id: subId,
          title: 'Core concepts',
          topics: [
            {
              id: topicId,
              title: input.topicTitle.trim(),
              lessons: [
                {
                  id: topicId,
                  title: input.topicTitle.trim(),
                  objective: input.objective.trim() || `By the end of the lesson, the learner should be able to describe ${input.topicTitle.trim()}.`,
                  summary: input.summary.trim(),
                  keyPoints: input.keyPoints.length > 0 ? input.keyPoints : [input.topicTitle.trim()],
                  durationMin: 15,
                },
              ],
            },
          ],
        },
      ],
    }
    commit((current) => ({ ...current, customStrands: [...current.customStrands, strand] }))
    return { ok: true, id: strandId }
  }, [commit])

  const removeCustomArea = useCallback((areaId: string) => {
    commit((current) => ({
      ...current,
      customAreas: current.customAreas.filter((a) => a.id !== areaId),
      customStrands: current.customStrands.filter((s) => s.areaId !== areaId),
    }))
  }, [commit])

  const removeCustomStrand = useCallback((strandId: string) => {
    commit((current) => ({
      ...current,
      customStrands: current.customStrands.filter((s) => s.id !== strandId),
      customAreas: current.customAreas.map((area) =>
        area.id === strandId
          ? { ...area, strands: area.strands.filter((s) => s.id !== strandId) }
          : area,
      ),
    }))
  }, [commit])

  const resetDemoData = useCallback(async () => {
    const fresh = await createSeedDb()
    dbRef.current = fresh
    setDb(fresh)
    setSession(null)
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(fresh))
    } catch {
      /* ignore */
    }
  }, [setSession])

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      db,
      user,
      areas,
      progress,
      progressFor,
      getUser,
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      login,
      register,
      demoLogin,
      logout,
      updateProfile,
      completeLesson,
      toggleLessonBookmark,
      recordLessonVisit,
      recordAttempt,
      toggleBookmark,
      markResourceViewed,
      completeResource,
      exploreCareer,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      myClasses,
      createClass,
      removeClass,
      addStudentToClass,
      removeStudentFromClass,
      createAssignment,
      deleteAssignment,
      submitResource,
      reviewResource,
      saveResource,
      reviewContent,
      deleteContent,
      saveSource,
      deleteSource,
      linkedChildren,
      linkChild,
      unlinkChild,
      createAnnouncement,
      deleteAnnouncement,
      setUserRole,
      setUserActive,
      addCustomArea,
      addCustomStrand,
      removeCustomArea,
      removeCustomStrand,
      resetDemoData,
    }),
    [
      ready, db, user, areas, progress, progressFor, getUser, theme, resolvedTheme, setTheme, toggleTheme,
      login, register, demoLogin, logout, updateProfile, completeLesson, toggleLessonBookmark, recordLessonVisit, recordAttempt, toggleBookmark,
      markResourceViewed, completeResource, exploreCareer, notifications, unreadCount, markNotificationRead,
      markAllNotificationsRead, myClasses, createClass, removeClass, addStudentToClass, removeStudentFromClass,
      createAssignment, deleteAssignment, submitResource, reviewResource, saveResource, reviewContent,
      deleteContent, saveSource, deleteSource, linkedChildren, linkChild, unlinkChild, createAnnouncement,
      deleteAnnouncement, setUserRole, setUserActive, addCustomArea, addCustomStrand, removeCustomArea,
      removeCustomStrand, resetDemoData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

/** Level info re-export convenience for components. */
export { levelFromXp, gradeNumber, BADGES, QUIZZES, toDateKey }
