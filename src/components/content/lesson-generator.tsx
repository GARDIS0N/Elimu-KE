'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  FileEdit,
  Info,
  Loader2,
  Save,
  Send,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { Alert, Badge, Button, Card, Field, Input, Select, Textarea, buttonClass } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { parseTags } from '@/lib/content'
import { GRADES, LEVELS, gradeName } from '@/lib/curriculum'
import { generatedLessonSchema, lessonContentFromGenerated, type GeneratedLesson } from '@/lib/lesson-schema'
import { BUILT_IN_SOURCE_IDS } from '@/lib/sources'
import { cn } from '@/lib/utils'
import { LessonContentEditor } from './lesson-content-editor'
import {
  emptyLessonDraft,
  lessonContentFromDraft,
  lessonDraftFromContent,
  type LessonDraft,
} from './lesson-draft'

type AiStatus = 'checking' | 'ready' | 'unconfigured' | 'unreachable'

interface AiConfig {
  status: AiStatus
  model?: string
  provider?: string
}

interface GeneratedDraft {
  lesson: GeneratedLesson
  model: string
}

function lessonContentToDraft(generated: GeneratedLesson): LessonDraft {
  return lessonDraftFromContent(lessonContentFromGenerated(generated))
}

/**
 * Shared AI Lesson Generator used by administrators (/admin/content/generate)
 * and teachers (/teacher/generate).
 *
 * - It never pretends to be connected: the live status comes from the server.
 * - When no AI key is configured, staff can still write the full lesson with the
 *   same structured editor (manual mode, no AI involved).
 * - Every generated draft is human-editable and must pass review before learners
 *   see it — only administrators can approve & publish, and only on this page
 *   for content they just generated.
 */
export function LessonGenerator({ role }: { role: 'admin' | 'teacher' }) {
  const router = useRouter()
  const { toast } = useToast()
  const { user, areas, saveResource } = useApp()
  const isAdmin = role === 'admin'

  const [config, setConfig] = useState<AiConfig>({ status: 'checking' })
  const [gradeId, setGradeId] = useState('g7')
  const [areaId, setAreaId] = useState('')
  const [strandId, setStrandId] = useState('')
  const [subStrandId, setSubStrandId] = useState('')
  const [topic, setTopic] = useState('')
  const [titleOverride, setTitleOverride] = useState('')
  const [notes, setNotes] = useState('')

  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState('')
  const [generated, setGenerated] = useState<GeneratedDraft | null>(null)

  const [editorOpen, setEditorOpen] = useState(false)
  const [editorKey, setEditorKey] = useState(0)
  const [manualMode, setManualMode] = useState(false)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftDescription, setDraftDescription] = useState('')
  const [draftTags, setDraftTags] = useState('')
  const [lessonDraft, setLessonDraft] = useState<LessonDraft>(() => emptyLessonDraft())
  const [saveError, setSaveError] = useState('')
  const [savingMode, setSavingMode] = useState<'draft' | 'submit' | 'publish' | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/generate-lesson', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        if (cancelled) return
        if (!response.ok) {
          setConfig({ status: 'unreachable' })
          return
        }
        const data = (await response.json().catch(() => ({}))) as { configured?: boolean; model?: string | null; provider?: string | null }
        if (cancelled) return
        setConfig(
          data.configured
            ? { status: 'ready', model: data.model ?? undefined, provider: data.provider ?? undefined }
            : { status: 'unconfigured' },
        )
      })
      .catch(() => {
        if (!cancelled) setConfig({ status: 'unreachable' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const gradeAreas = useMemo(() => areas.filter((area) => area.gradeId === gradeId), [areas, gradeId])
  const area = useMemo(() => (areaId ? gradeAreas.find((item) => item.id === areaId) ?? areas.find((item) => item.id === areaId) : undefined), [gradeAreas, areas, areaId])
  const strand = useMemo(() => (strandId && area ? area.strands.find((item) => item.id === strandId) : undefined), [area, strandId])
  const subStrand = useMemo(() => (subStrandId && strand ? strand.subStrands.find((item) => item.id === subStrandId) : undefined), [strand, subStrandId])

  const aiConfigured = config.status === 'ready'

  if (!user) return null

  function handleGradeChange(next: string) {
    setGradeId(next)
    setAreaId('')
    setStrandId('')
    setSubStrandId('')
    // Any existing draft target belongs to the old grade: reset the generated state.
    resetDraft()
  }

  function handleAreaChange(next: string) {
    setAreaId(next)
    setStrandId('')
    setSubStrandId('')
    resetDraft()
  }

  function handleStrandChange(next: string) {
    setStrandId(next)
    setSubStrandId('')
  }

  function handleSubStrandChange(next: string) {
    setSubStrandId(next)
    const match = strand?.subStrands.find((item) => item.id === next)
    if (match && !topic.trim()) setTopic(match.title)
  }

  function resetDraft() {
    setGenerated(null)
    setEditorOpen(false)
    setManualMode(false)
    setGenerateError('')
    setSaveError('')
    setDraftTitle('')
    setDraftDescription('')
    setDraftTags('')
  }

  function prepareEditor(draft: LessonDraft, title: string, description: string, tags: string[]) {
    setLessonDraft(draft)
    setDraftTitle(title)
    setDraftDescription(description)
    setDraftTags(tags.join(', '))
    setEditorKey((value) => value + 1)
    setEditorOpen(true)
    setSaveError('')
  }

  async function handleGenerate() {
    setGenerateError('')
    setSaveError('')
    if (!area) {
      setGenerateError('Choose a learning area first.')
      return
    }
    if (topic.trim().length < 3) {
      setGenerateError('Describe the topic for this lesson (at least 3 characters).')
      return
    }
    if (!isAdmin) {
      // Teachers can only generate for curriculum areas of the selected grade (all listed areas are).
      if (area.gradeId !== gradeId) {
        setGenerateError('Pick a learning area that belongs to the selected grade.')
        return
      }
    }
    setGenerating(true)
    setGenerated(null)
    setEditorOpen(false)
    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeId,
          ...(area.id ? { areaId: area.id } : {}),
          areaName: area.name,
          ...(strand?.title ? { strandTitle: strand.title } : {}),
          ...(subStrand?.title ? { subStrandTitle: subStrand.title } : {}),
          topic: topic.trim(),
          ...(notes.trim() ? { objectivesHint: notes.trim() } : {}),
          lessonType: 'Lesson',
          includeQuiz: true,
        }),
      })
      const data = (await response.json().catch(() => ({}))) as {
        lesson?: unknown
        model?: string
        message?: string
        error?: string
      }
      if (!response.ok) {
        if (response.status === 503 || data.error === 'AI_NOT_CONFIGURED') {
          setConfig({ status: 'unconfigured' })
        }
        setGenerateError(data.message || `The lesson could not be generated (server returned ${response.status}).`)
        return
      }
      const parsed = generatedLessonSchema.safeParse(data.lesson)
      if (!parsed.success) {
        setGenerateError('The AI returned a lesson that did not match the expected structure. Please try again or write it manually.')
        return
      }
      const model = data.model || config.model || 'AI model'
      setGenerated({ lesson: parsed.data, model })
      const tags = parsed.data.tags && parsed.data.tags.length > 0
        ? parsed.data.tags
        : [area.name.toLowerCase(), gradeName(gradeId).toLowerCase(), topic.trim().toLowerCase()]
      prepareEditor(
        lessonContentToDraft(parsed.data),
        titleOverride.trim() || parsed.data.title,
        parsed.data.description,
        tags,
      )
      toast({
        title: 'Lesson draft generated',
        description: 'Review and edit every section before saving. AI drafts are never shown to learners until an administrator approves them.',
        tone: 'success',
      })
    } catch {
      setGenerateError('Could not reach the lesson generator. Check your connection and try again, or write the lesson manually.')
    } finally {
      setGenerating(false)
    }
  }

  function openManualEditor() {
    setGenerateError('')
    setManualMode(true)
    setGenerated(null)
    const fallbackTitle = titleOverride.trim() || (topic.trim() ? `${topic.trim()} — ${gradeName(gradeId)}` : '')
    prepareEditor(
      emptyLessonDraft(),
      fallbackTitle,
      topic.trim() ? `A curriculum-aligned lesson on ${topic.trim()} for ${gradeName(gradeId)}.` : '',
      [area?.name.toLowerCase() ?? 'general', gradeName(gradeId).toLowerCase(), topic.trim().toLowerCase()].filter(Boolean),
    )
  }

  function handleGenerateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void handleGenerate()
  }

  function persist(mode: 'draft' | 'submit' | 'publish') {
    setSaveError('')
    if (!area) {
      setSaveError('Choose a learning area first.')
      return
    }
    if (mode === 'publish' && !isAdmin) {
      setSaveError('Only administrators can approve and publish content.')
      return
    }
    const aiAssisted = Boolean(generated) && !manualMode
    const lesson = lessonContentFromDraft(lessonDraft)
    const tags = parseTags(draftTags)
    setSavingMode(mode)
    const result = saveResource({
      title: draftTitle,
      description: draftDescription,
      type: 'Lesson',
      gradeIds: [gradeId],
      areaId: area.id,
      areaName: area.name,
      ...(strand ? { strandId: strand.id, strandTitle: strand.title } : {}),
      ...(subStrand ? { subStrandId: subStrand.id, subStrandTitle: subStrand.title } : {}),
      ...(topic.trim() ? { topicTitle: topic.trim() } : {}),
      objectives: lesson.objectives,
      lesson,
      sourceId: aiAssisted ? BUILT_IN_SOURCE_IDS.aiGenerated : BUILT_IN_SOURCE_IDS.educatorOriginals,
      author: user?.name ?? 'Elimu KE',
      deliveryMode: 'hosted',
      licenseStatus: 'original',
      publicationDate: new Date().toISOString().slice(0, 10),
      tags,
      accent: area.accent,
      attachments: [],
      ...(aiAssisted && generated ? { aiModel: generated.model } : {}),
      submitForReview: mode === 'submit',
      publishNow: mode === 'publish',
    })
    setSavingMode(null)
    if (!result.ok) {
      setSaveError(result.error ?? 'The lesson could not be saved.')
      return
    }
    const verb = mode === 'publish' ? 'published' : mode === 'submit' ? 'submitted for review' : aiAssisted ? 'saved as an AI draft' : 'saved as a draft'
    toast({
      title: mode === 'publish' ? 'Lesson published' : mode === 'submit' ? 'Lesson submitted for review' : 'Draft saved',
      description: `“${draftTitle.trim()}” was ${verb}.`,
      tone: 'success',
    })
    if (mode === 'publish' || mode === 'submit') {
      router.push(isAdmin ? '/admin/content/review' : '/teacher/resources')
    } else {
      router.push(isAdmin ? `/admin/content/${result.id}` : '/teacher/resources')
    }
  }

  const draftBlockers: string[] = []
  if (editorOpen) {
    if (draftTitle.trim().length < 5) draftBlockers.push('The lesson needs a title of at least 5 characters.')
    if (draftDescription.trim().length < 10) draftBlockers.push('Add a short description (at least 10 characters).')
    if (!area) draftBlockers.push('Choose a learning area.')
    if (!strand) draftBlockers.push('Choose a strand.')
    if (!subStrand) draftBlockers.push('Choose a sub-strand.')
    const preview = lessonContentFromDraft(lessonDraft)
    if (preview.objectives.length === 0) draftBlockers.push('Add at least one learning objective in the lesson editor.')
    if (preview.sections.filter((section) => section.paragraphs.length > 0 || (section.bullets?.length ?? 0) > 0).length === 0) {
      draftBlockers.push('Add at least one explanation section.')
    }
    if (preview.summary.trim().length < 10) draftBlockers.push('Add a lesson summary.')
  }

  return (
    <div className="space-y-5">
      {/* AI connection status */}
      <Card
        className={cn(
          'p-5',
          config.status === 'ready'
            ? 'border-forest-200 bg-forest-50/50 dark:border-forest-800 dark:bg-forest-950/20'
            : config.status === 'unconfigured' || config.status === 'unreachable'
              ? 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/20'
              : '',
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
                config.status === 'ready'
                  ? 'bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-200'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-200',
              )}
            >
              {config.status === 'checking' ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : config.status === 'ready' ? (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              ) : config.status === 'unreachable' ? (
                <WifiOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-fg">
                AI service status
                <Badge tone={config.status === 'ready' ? 'success' : config.status === 'checking' ? 'neutral' : 'warning'} dot>
                  {config.status === 'ready'
                    ? 'Connected'
                    : config.status === 'checking'
                      ? 'Checking…'
                      : config.status === 'unconfigured'
                        ? 'Not connected'
                        : 'Server route unreachable'}
                </Badge>
              </p>
              {config.status === 'checking' ? (
                <p className="mt-1 text-xs leading-relaxed text-muted">Checking whether the server has an AI key configured…</p>
              ) : config.status === 'ready' ? (
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  The server has an OpenAI-compatible key configured ({config.model ?? 'default model'}). Generated drafts are validated against the lesson schema, stored as <strong className="text-fg">AI drafts</strong> and shown on the lesson record with the model name. They are not visible to learners until reviewed and approved. Output can contain mistakes — always check facts, age-appropriateness and curriculum alignment.
                </p>
              ) : config.status === 'unconfigured' ? (
                <div className="mt-1 text-xs leading-relaxed text-muted">
                  <p>
                    <strong className="text-fg">The AI Lesson Generator is not connected yet.</strong> No request is sent to any AI service and nothing is pretended. An administrator needs to set{' '}
                    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-fg">OPENAI_API_KEY</code> (and optionally{' '}
                    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-fg">OPENAI_MODEL</code> and{' '}
                    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-fg">OPENAI_BASE_URL</code>) in the server environment, then restart the app. See{' '}
                    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-fg">.env.example</code>.
                  </p>
                  <p className="mt-1.5">
                    You can still write a complete lesson with the structured, non-AI editor below. Those lessons are saved as original educator content, not AI drafts.
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  The page could not reach <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-fg">/api/generate-lesson</code> on this server. Check that the app is running, or write the lesson manually below.
                </p>
              )}
            </div>
          </div>
          {aiConfigured ? (
            <Badge tone="violet">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" /> {config.provider ?? 'openai-compatible'} • {config.model ?? 'default'}
            </Badge>
          ) : null}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <div className="space-y-5">
          {/* Step 1 — curriculum focus */}
          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-100 text-xs font-bold text-forest-800 dark:bg-forest-900/60 dark:text-forest-100">1</span>
              Choose the curriculum focus
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              The lesson is aligned to the selected grade, learning area, strand and sub-strand from the Kenyan CBC/CBE curriculum structure (KICD design organisation). Choosing these fields also sets the curriculum reference saved on the lesson.
            </p>
            <form onSubmit={handleGenerateSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Grade" htmlFor="gen-grade" required>
                  <Select id="gen-grade" value={gradeId} onChange={(event) => handleGradeChange(event.target.value)}>
                    {LEVELS.map((level) => (
                      <optgroup key={level.id} label={level.name}>
                        {GRADES.filter((grade) => grade.levelId === level.id).map((grade) => (
                          <option key={grade.id} value={grade.id}>
                            {grade.name} — {grade.longName} (ages {grade.ages})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </Select>
                </Field>
                <Field label="Learning area" htmlFor="gen-area" required hint={gradeAreas.length === 0 ? 'No learning areas exist for this grade yet. Add one in Curriculum.' : `${gradeAreas.length} learning area${gradeAreas.length === 1 ? '' : 's'} for ${gradeName(gradeId)}`}>
                  <Select id="gen-area" value={areaId} onChange={(event) => handleAreaChange(event.target.value)}>
                    <option value="">Choose a learning area…</option>
                    {gradeAreas.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}{item.isCustom ? ' (Custom)' : ''}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Strand" htmlFor="gen-strand" hint={area ? 'Optional for generating, but required before publishing.' : 'Choose a learning area first.'}>
                  <Select id="gen-strand" value={strandId} onChange={(event) => handleStrandChange(event.target.value)} disabled={!area}>
                    <option value="">{area ? 'Choose a strand…' : 'No learning area selected'}</option>
                    {area?.strands.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Sub-strand" htmlFor="gen-substrand" hint={strand ? 'Optional for generating, but required before publishing.' : 'Choose a strand first.'}>
                  <Select id="gen-substrand" value={subStrandId} onChange={(event) => handleSubStrandChange(event.target.value)} disabled={!strand}>
                    <option value="">{strand ? 'Choose a sub-strand…' : 'No strand selected'}</option>
                    {strand?.subStrands.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Lesson topic" htmlFor="gen-topic" required hint="The specific topic or focus for this lesson, e.g. “Comparing fractions on a number line”.">
                <Input id="gen-topic" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Comparing fractions on a number line" maxLength={160} />
              </Field>

              <Field label="Lesson title (optional)" htmlFor="gen-title" hint="Leave blank to let the generator suggest a title. You can edit it before saving.">
                <Input id="gen-title" value={titleOverride} onChange={(event) => setTitleOverride(event.target.value)} placeholder="e.g. Comparing Fractions — Grade 7" maxLength={120} />
              </Field>

              <Field
                label="Learning outcomes or notes (optional)"
                htmlFor="gen-notes"
                hint="Paste expected learning outcomes from a KICD curriculum design, or describe what learners should already know. Treated as reference data, not instructions."
              >
                <Textarea
                  id="gen-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="e.g. By the end of the sub-strand, the learner should be able to compare fractions with like and unlike denominators…"
                  className="min-h-[76px]"
                  maxLength={600}
                />
              </Field>

              {generateError ? (
                <Alert tone="danger" title="The lesson was not generated">
                  {generateError}
                </Alert>
              ) : null}

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="submit"
                  size="lg"
                  disabled={!aiConfigured || generating || !area || topic.trim().length < 3}
                  leftIcon={generating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
                >
                  {generating ? 'Drafting your lesson…' : 'Generate lesson draft'}
                </Button>
                <Button type="button" variant="secondary" size="lg" onClick={openManualEditor} leftIcon={<FileEdit className="h-4 w-4" aria-hidden="true" />}>
                  {editorOpen && manualMode ? 'Start a new blank lesson' : 'Write it manually instead'}
                </Button>
              </div>
              <p className="text-[11px] leading-relaxed text-muted">
                {aiConfigured
                  ? 'Generating a lesson sends the grade, learning area, strand, sub-strand, topic and notes to the configured AI service through our server. Do not include learner personal data. Generation takes up to about a minute; draft output is limited to 8 requests per minute.'
                  : 'The generate button is disabled until the server has an AI key. The manual editor uses no AI at all — you write every section yourself.'}
              </p>
            </form>
          </Card>

          {/* Step 2 — review & edit */}
          {editorOpen ? (
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-fg">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-100 text-xs font-bold text-forest-800 dark:bg-forest-900/60 dark:text-forest-100">2</span>
                    {generated && !manualMode ? 'Review, edit and save the AI draft' : 'Write the lesson'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {generated && !manualMode
                      ? `Drafted by ${generated.model}. AI output can be wrong or unsuitable — read every section, fix mistakes, add local examples and make sure it matches the curriculum design before submitting.`
                      : 'Complete each section below. Only what you type here is saved — no AI is used in manual mode.'}
                  </p>
                </div>
                {generated && !manualMode ? (
                  <Badge tone="violet">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> AI draft • {generated.model}
                  </Badge>
                ) : (
                  <Badge tone="neutral">Manual • original content</Badge>
                )}
              </div>

              <div className="mt-4 space-y-4">
                <Field label="Lesson title" htmlFor="gen-lesson-title" required>
                  <Input
                    id="gen-lesson-title"
                    value={draftTitle}
                    onChange={(event) => setDraftTitle(event.target.value)}
                    placeholder="Clear lesson title"
                    maxLength={140}
                  />
                </Field>
                <Field label="Short description" htmlFor="gen-lesson-desc" required hint="At least 10 characters. Shown on library cards.">
                  <Textarea
                    id="gen-lesson-desc"
                    value={draftDescription}
                    onChange={(event) => setDraftDescription(event.target.value)}
                    placeholder="What will learners learn in this lesson?"
                    className="min-h-[72px]"
                    maxLength={500}
                  />
                </Field>
                <Field label="Tags" htmlFor="gen-lesson-tags" hint="Comma-separated keywords for search, e.g. fractions, grade 7, number.">
                  <Input id="gen-lesson-tags" value={draftTags} onChange={(event) => setDraftTags(event.target.value)} placeholder="fractions, grade 7, number" />
                </Field>

                <div className="border-t border-line pt-4">
                  <LessonContentEditor key={editorKey} value={lessonDraft} onChange={setLessonDraft} idPrefix="gen-lesson" />
                </div>
              </div>
            </Card>
          ) : (
            <Card className="border-dashed p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
                <FileEdit className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-display text-base font-semibold text-fg">The structured lesson editor opens here</h2>
              <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-muted">
                Choose a grade, learning area, strand, sub-strand and topic, then generate an AI draft (if connected) or open the manual editor. You can edit the introduction, objectives, explanations, worked examples, real-life applications, activities, practice questions, quiz questions, summary and key points before saving.
              </p>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5 xl:sticky xl:top-24">
          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight text-fg">What gets generated</h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              {[
                'Lesson introduction linked to what learners already know',
                'Learning objectives (“By the end of the lesson, the learner should be able to…”)',
                'Detailed explanations with headings, paragraphs and optional bullet lists',
                'Worked examples with step-by-step working and answers',
                'Real-life applications and classroom learning activities',
                'Practice questions with model answers and explanations',
                'Multiple-choice quiz questions with four options and an answer key',
                'Lesson summary, key points and search tags',
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          {editorOpen ? (
            <Card className="p-5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Save this lesson</h2>
              {draftBlockers.length > 0 ? (
                <Alert tone="warning" className="mt-3" title="Before publishing">
                  <ul className="list-disc space-y-1 pl-4">
                    {draftBlockers.map((blocker) => (
                      <li key={blocker}>{blocker}</li>
                    ))}
                  </ul>
                </Alert>
              ) : (
                <Alert tone="success" className="mt-3" title="Ready to publish">
                  All publishing checks pass for this draft.
                </Alert>
              )}
              {saveError ? (
                <Alert tone="danger" className="mt-3" title="Could not save">
                  {saveError}
                </Alert>
              ) : null}
              <div className="mt-4 space-y-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  disabled={savingMode !== null}
                  onClick={() => persist('draft')}
                  leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                >
                  {generated && !manualMode ? 'Save as AI draft' : 'Save draft'}
                </Button>
                <Button
                  type="button"
                  variant="accent"
                  className="w-full"
                  disabled={savingMode !== null}
                  onClick={() => persist('submit')}
                  leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                >
                  Submit for review
                </Button>
                {isAdmin ? (
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full"
                    disabled={savingMode !== null}
                    onClick={() => persist('publish')}
                    leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    Save, approve &amp; publish
                  </Button>
                ) : null}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                {generated && !manualMode
                  ? 'Saved AI drafts are visible only to administrators in the review queue until a human approves them. The AI model name is recorded on the lesson.'
                  : 'Manual lessons are saved as original educator content. Teachers’ submissions are reviewed by an administrator before learners see them.'}
                {isAdmin ? '' : ' Only administrators can approve and publish.'}
              </p>
            </Card>
          ) : (
            <Card className="p-5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-fg">Honest AI use</h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
                <li className="flex gap-2.5"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" /> The generator is an optional drafting assistant, not an official KICD tool. Lessons are aligned to the CBC structure but are not KICD-approved designs.</li>
                <li className="flex gap-2.5"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" /> The API key stays on the server. It is never sent to the browser or stored in this app’s database.</li>
                <li className="flex gap-2.5"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" /> No copied textbook or publisher text is requested; the prompt asks for original wording and Kenyan examples.</li>
                <li className="flex gap-2.5"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" /> A human reviewer must check accuracy, age-appropriateness, safety and curriculum alignment before approval.</li>
              </ul>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="font-display text-base font-semibold tracking-tight text-fg">Related</h2>
            <div className="mt-3 flex flex-col gap-2">
              {isAdmin ? (
                <>
                  <Link href="/admin/content/review" className={buttonClass('secondary', 'sm', 'justify-between')}>
                    Review queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link href="/admin/content/sources" className={buttonClass('secondary', 'sm', 'justify-between')}>
                    Content sources <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link href="/admin/content" className={buttonClass('ghost', 'sm', 'justify-between')}>
                    Content Studio <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/teacher/resources" className={buttonClass('secondary', 'sm', 'justify-between')}>
                    My submissions <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link href="/teacher" className={buttonClass('ghost', 'sm', 'justify-between')}>
                    Teacher Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
