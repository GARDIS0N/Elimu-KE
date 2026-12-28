'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  BookOpenCheck,
  BrainCircuit,
  ClipboardCheck,
  Info,
  Lightbulb,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from 'lucide-react'
import { useApp } from '@/components/app-provider'
import { PageHeader } from '@/components/page-header'
import { Alert, Badge, Button, Card, Select, buttonClass } from '@/components/ui'
import { findArea, gradeName } from '@/lib/curriculum'
import { formatPercent, getWeakAreas } from '@/lib/engine'
import { quizzesForArea } from '@/lib/quizzes'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const MAX_CHARS = 1800

const SUGGESTIONS = [
  'Explain fractions using a Kenyan example, step by step.',
  'Give me a hint — not the answer — for solving 2x + 3 = 11.',
  'How do green plants make food? Explain it simply.',
  'What is a food chain? Give an example from Kenya.',
  'How can I prepare well for my next maths test?',
  'Help me understand what a fraction is with a story about sharing ugali.',
]

type AiStatus = 'checking' | 'ready' | 'unconfigured' | 'unreachable'
type TutorMode = 'explain' | 'worked_example' | 'revision_notes' | 'practice_questions' | 'weak_areas'

const TUTOR_MODES: { id: TutorMode; label: string; promptPrefix: string }[] = [
  { id: 'explain', label: 'Explain concept', promptPrefix: 'Explain this clearly step by step: ' },
  { id: 'worked_example', label: 'Worked example', promptPrefix: 'Walk me through a worked example of ' },
  { id: 'revision_notes', label: 'Revision notes', promptPrefix: 'Create short CBC revision notes on ' },
  { id: 'practice_questions', label: 'Practice questions', promptPrefix: 'Give me 3 practice questions with hints on ' },
  { id: 'weak_areas', label: 'Weak-area coach', promptPrefix: 'Help me improve in my weak learning area: ' },
]

export default function AiAssistantPage() {
  const { user, areas, progress } = useApp()
  const [status, setStatus] = useState<AiStatus>('checking')
  const [statusMessage, setStatusMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [selectedAreaId, setSelectedAreaId] = useState('')
  const [selectedStrandId, setSelectedStrandId] = useState('')
  const [mode, setMode] = useState<TutorMode>('explain')
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const gradeId = user?.gradeId ?? 'g7'
  const grade = user?.gradeId ? gradeName(user.gradeId) : undefined
  const learnerName = user?.name.split(' ')[0] ?? 'there'

  const gradeAreas = useMemo(() => areas.filter((area) => area.gradeId === gradeId), [areas, gradeId])
  const selectedArea = gradeAreas.find((area) => area.id === selectedAreaId)
  const selectedStrand = selectedArea?.strands.find((strand) => strand.id === selectedStrandId)
  const weakAreas = useMemo(() => {
    return getWeakAreas(progress.attempts)
      .slice(0, 3)
      .map((stat) => ({
        stat,
        area: findArea(areas, stat.areaId),
        quiz: quizzesForArea(stat.areaId)[0],
      }))
  }, [areas, progress.attempts])

  useEffect(() => {
    let cancelled = false
    fetch('/api/ai-assistant', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as { configured?: boolean }
        if (cancelled) return
        if (response.ok && data.configured) setStatus('ready')
        else {
          setStatus('unconfigured')
          setStatusMessage(
            'The AI Study Buddy is not connected in this environment. An administrator needs to set OPENAI_API_KEY on the server. Until then, use the free non-AI study tools on this page.',
          )
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('unreachable')
          setStatusMessage('Could not check whether the AI service is available. This may be because you are offline.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  function autoGrow() {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    if (trimmed.length > MAX_CHARS) {
      setError(`Your message is too long. Please keep it under ${MAX_CHARS} characters.`)
      return
    }
    setError('')
    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: trimmed }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    setSending(true)

    const outgoing = nextMessages
      .filter((message) => message.content.trim().length > 0)
      .slice(-12)
      .map((message) => ({ role: message.role, content: message.content }))

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: outgoing,
          ...(grade ? { gradeName: grade } : {}),
          ...(selectedArea ? { areaName: selectedArea.name } : {}),
          ...(selectedStrand ? { strandTitle: selectedStrand.title } : {}),
          mode,
          ...(weakAreas.length > 0
            ? { weakAreas: weakAreas.map((w) => w.area?.name ?? w.stat.areaId) }
            : {}),
        }),
      })
      const data = (await response.json().catch(() => ({}))) as {
        reply?: string
        error?: string
        message?: string
      }
      if (response.status === 503 && data.error === 'AI_NOT_CONFIGURED') {
        setStatus('unconfigured')
        setStatusMessage(data.message ?? 'The AI Study Buddy is not connected yet.')
        setMessages(messages)
        setInput(trimmed)
        return
      }
      if (!response.ok || !data.reply) {
        setError(data.message ?? 'The AI service could not answer right now. Please try again.')
        setMessages(messages)
        setInput(trimmed)
        return
      }
      setMessages((current) => [
        ...current,
        { id: `a-${Date.now()}`, role: 'assistant', content: data.reply as string },
      ])
    } catch {
      setError('Could not reach the server. Check your internet connection and try again.')
      setMessages(messages)
      setInput(trimmed)
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  const disabled = status !== 'ready' || sending

  return (
    <div>
      <PageHeader
        eyebrow="AI Study Buddy"
        title={`Karibu, ${learnerName}! What are you learning today?`}
        description={
          grade
            ? `Explanations are adapted to ${grade}. The buddy gives hints and step-by-step guidance rather than simply handing over homework answers.`
            : 'A child-safe study helper for learners. It explains ideas step by step and gives hints before answers.'
        }
        crumbs={[{ label: 'AI Study Buddy' }]}
        actions={
          <Badge tone={status === 'ready' ? 'success' : status === 'checking' ? 'neutral' : 'warning'} dot className="!px-3 !py-1.5 !text-xs">
            {status === 'ready' ? 'Connected' : status === 'checking' ? 'Checking service…' : status === 'unconfigured' ? 'Not configured' : 'Offline / unavailable'}
          </Badge>
        }
      />

      {status === 'unconfigured' || status === 'unreachable' ? (
        <Alert
          tone={status === 'unreachable' ? 'warning' : 'info'}
          title={status === 'unreachable' ? 'AI service status unknown — you may be offline' : 'The AI Study Buddy is not connected in this build'}
          icon={<Info className="h-5 w-5" aria-hidden="true" />}
          className="mb-5"
        >
          <p>{statusMessage}</p>
          <p className="mt-2">
            Everything below still works without AI: try the Revision Centre, quizzes with instant explanations, the Digital Library and the study coach tips.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/revision-centre" className={buttonClass('primary', 'sm')}>
              <Target className="h-4 w-4" aria-hidden="true" /> Revision Centre
            </Link>
            <Link href="/quizzes" className={buttonClass('secondary', 'sm')}>
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Practise a quiz
            </Link>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
        {/* Chat */}
        <Card className="flex min-h-[540px] flex-col overflow-hidden">
          {/* Curriculum context & tutor mode bar */}
          <div className="border-b border-line bg-surface-2/40 px-4 py-3 sm:px-6">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="ai-area" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted">
                  CBC Learning Area ({grade ?? 'Grade 7'})
                </label>
                <Select
                  id="ai-area"
                  value={selectedAreaId}
                  onChange={(event) => {
                    setSelectedAreaId(event.target.value)
                    setSelectedStrandId('')
                  }}
                >
                  <option value="">General (all learning areas)</option>
                  {gradeAreas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="ai-strand" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted">
                  Strand (optional)
                </label>
                <Select
                  id="ai-strand"
                  value={selectedStrandId}
                  disabled={!selectedArea}
                  onChange={(event) => setSelectedStrandId(event.target.value)}
                >
                  <option value="">All strands</option>
                  {(selectedArea?.strands ?? []).map((strand) => (
                    <option key={strand.id} value={strand.id}>
                      {strand.title}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Tutor mode">
              {TUTOR_MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    mode === item.id
                      ? 'border-forest-600 bg-forest-700 text-white dark:border-forest-400 dark:bg-forest-500 dark:text-forest-950'
                      : 'border-line bg-surface text-muted hover:border-forest-300 hover:text-fg'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
            {messages.length === 0 ? (
              <div className="mx-auto max-w-md py-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
                  <BrainCircuit className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-fg">
                  {status === 'ready' ? 'Ask me anything about your schoolwork' : 'Your AI chat will appear here'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {status === 'ready'
                    ? 'I can explain ideas, show worked examples, quiz you with hints and help you plan revision. I will not give you personal advice or discuss unsafe topics.'
                    : 'Once the server is connected to an AI provider, your conversation will appear here. You can still use the study coach on the right.'}
                </p>
                {status === 'ready' ? (
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.slice(0, 4).map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void sendMessage(suggestion)}
                        className="rounded-full border border-line bg-surface px-3 py-1.5 text-left text-xs font-semibold text-fg transition-colors hover:border-forest-300 hover:bg-forest-50 dark:hover:bg-forest-900/40"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.role === 'assistant' ? (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-white dark:bg-forest-500 dark:text-forest-950">
                      <Bot className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  ) : null}
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                      message.role === 'user'
                        ? 'rounded-tr-sm bg-forest-700 text-white dark:bg-forest-500 dark:text-forest-950'
                        : 'rounded-tl-sm border border-line bg-surface-2/70 text-fg'
                    }`}
                  >
                    {message.content}
                  </div>
                  {message.role === 'user' ? (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-golden-400 text-charcoal-900">
                      <User className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
              ))
            )}
            {sending ? (
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-white dark:bg-forest-500 dark:text-forest-950">
                  <Bot className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-surface-2/70 px-4 py-3.5">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-forest-500 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-forest-500 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-forest-500" />
                  <span className="ml-2 text-xs font-semibold text-muted">Elimu Buddy is thinking…</span>
                </div>
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="border-t border-line px-4 py-3 sm:px-6">
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-900/40 dark:text-rose-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{error}</span>
                <button type="button" onClick={() => setError('')} className="text-xs font-bold underline">Dismiss</button>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="border-t border-line bg-surface-2/40 px-4 py-4 sm:px-6">
            {(messages.length > 0 || status === 'ready') && messages.length > 0 ? (
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => {
                    setMessages([])
                    setError('')
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-fg"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Start a new conversation
                </button>
              </div>
            ) : null}
            <div className="flex items-end gap-2">
              <label htmlFor="ai-input" className="sr-only">Your question</label>
              <textarea
                id="ai-input"
                ref={inputRef}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value)
                  autoGrow()
                }}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                rows={1}
                maxLength={MAX_CHARS}
                placeholder={
                  status === 'ready'
                    ? 'Type your question… (Shift + Enter for a new line)'
                    : status === 'checking'
                      ? 'Checking whether the AI service is available…'
                      : 'AI chat is unavailable until a server key is configured'
                }
                className="min-h-[44px] flex-1 resize-none rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-fg placeholder:text-muted/70 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <Button type="submit" size="icon" loading={sending} disabled={disabled || input.trim().length === 0} aria-label="Send message" className="!h-11 !w-11 shrink-0 !rounded-2xl">
                {!sending ? <Send className="h-4.5 w-4.5" aria-hidden="true" /> : null}
              </Button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
              <span>AI responses can be wrong. Always check with your teacher or textbook.</span>
              <span className="shrink-0 tabular-nums">{input.length}/{MAX_CHARS}</span>
            </div>
          </form>
        </Card>

        {/* Side: safety + weak-area recommendations + non-AI tools */}
        <aside className="space-y-4">
          {weakAreas.length > 0 ? (
            <Card className="border-amber-200 bg-amber-50/60 p-5 dark:border-amber-800/60 dark:bg-amber-950/20">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">Personalized focus</p>
              <h2 className="mt-1 font-display text-base font-semibold text-fg">Recommended revision areas</h2>
              <p className="mt-1 text-xs text-muted">Based on your recent quiz accuracy, focus on these learning areas next:</p>
              <ul className="mt-3 space-y-2">
                {weakAreas.map(({ stat, area, quiz }) => (
                  <li key={stat.areaId} className="rounded-xl border border-line bg-surface p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-fg">{area?.name ?? stat.areaId}</span>
                      <Badge tone="warning">{formatPercent(stat.accuracy)}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {status === 'ready' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('weak_areas')
                            if (area) setSelectedAreaId(area.id)
                            void sendMessage(`Help me revise ${area?.name ?? stat.areaId}. I recently scored ${formatPercent(stat.accuracy)} — explain the key concepts simply and give me 2 practice questions.`)
                          }}
                          className={buttonClass('primary', 'sm', '!text-[11px]')}
                        >
                          Coach me with AI
                        </button>
                      ) : null}
                      {quiz ? (
                        <Link href={`/quizzes/${quiz.id}?revision=1`} className={buttonClass('secondary', 'sm', '!text-[11px]')}>
                          Revision quiz <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <ShieldCheck className="h-5 w-5 text-forest-600 dark:text-forest-300" aria-hidden="true" /> Staying safe with AI
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted">
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Never share your full name, school, home address, phone number or passwords.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> If something feels confusing or scary, stop and tell a trusted teacher or parent.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Use AI to understand and practise — not to copy homework.</li>
              <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" aria-hidden="true" /> Messages are sent to the school&apos;s AI provider to generate a reply. Do not type anything private.</li>
            </ul>
          </Card>

          <Card className="border-forest-200 bg-forest-50/60 p-5 dark:border-forest-800 dark:bg-forest-900/30">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-700 dark:text-forest-300">No AI needed — study coach</p>
            <h2 className="mt-1 font-display text-lg font-semibold text-fg">Better ways to get unstuck</h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-fg/85">
              <li className="flex gap-2.5">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-golden-600 dark:text-golden-300" aria-hidden="true" />
                <span><strong>Re-read the worked example</strong> in the lesson. Try the “Try it yourself” question before looking at the answer.</span>
              </li>
              <li className="flex gap-2.5">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
                <span><strong>Check the Revision Centre.</strong> It shows which learning areas need practice and links straight to lessons and quizzes.</span>
              </li>
              <li className="flex gap-2.5">
                <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600 dark:text-forest-300" aria-hidden="true" />
                <span><strong>Read a library guide</strong> such as the fractions, photosynthesis or algebra study guides, then take the matching quiz.</span>
              </li>
            </ul>
            <div className="mt-4 grid gap-2">
              <Link href="/revision-centre" className={buttonClass('primary', 'sm')}>
                <Target className="h-4 w-4" aria-hidden="true" /> Open Revision Centre
              </Link>
              <Link href="/library" className={buttonClass('secondary', 'sm')}>
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" /> Browse the Digital Library
              </Link>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <Sparkles className="h-4.5 w-4.5 text-golden-600 dark:text-golden-300" aria-hidden="true" /> Try asking about…
            </h2>
            <div className="mt-3 flex flex-col gap-1.5">
              {SUGGESTIONS.slice(2).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setInput(suggestion)
                    inputRef.current?.focus()
                  }}
                  className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs font-semibold text-fg transition-colors hover:border-forest-300 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
