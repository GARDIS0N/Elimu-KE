import { NextResponse } from 'next/server'
import { z } from 'zod'

/*
 * Server-side proxy for the AI Study Buddy.
 *
 * The API key never reaches the browser. The route returns 503 AI_NOT_CONFIGURED
 * when no provider key is set so the UI can show an honest, non-AI fallback.
 * Works with any OpenAI-compatible chat completions endpoint.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_MESSAGES = 12
const MAX_CHARS = 1800

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(MAX_CHARS),
      }),
    )
    .min(1)
    .max(MAX_MESSAGES),
  gradeName: z.string().trim().max(40).optional(),
})

const RATE_WINDOW_MS = 60_000
const RATE_MAX = 20
const rateBuckets = new Map<string, { count: number; resetAt: number }>()

function rateLimited(key: string): boolean {
  const now = Date.now()
  const bucket = rateBuckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    if (rateBuckets.size > 2000) {
      for (const [k, v] of rateBuckets) if (v.resetAt <= now) rateBuckets.delete(k)
    }
    return false
  }
  bucket.count += 1
  return bucket.count > RATE_MAX
}

function systemPrompt(gradeName?: string): string {
  const grade = gradeName ? `The learner is in ${gradeName} in Kenya's CBC/CBE system.` : 'The learner is in Kenya\'s CBC/CBE system.'
  return [
    'You are Elimu Buddy, a friendly, patient study helper on Elimu KE, a Kenyan CBC/CBE learning platform for school learners.',
    grade,
    'Explain ideas step by step in simple language suitable for the learner\'s grade, using Kenyan examples (shillings, local foods, places, wildlife) where helpful.',
    'Guide the learner to the answer with hints and questions instead of simply giving away homework answers.',
    'For maths and science, show your working clearly and use short paragraphs or bullet points.',
    'Child safety rules: be kind, encouraging and age-appropriate. Never discuss violence, self-harm, sexual content, drugs, gambling or other adult topics; if asked, gently redirect to a trusted teacher or parent/guardian.',
    'Never ask for personal information (full name, home address, phone number, school name, passwords).',
    'If you are unsure, say so honestly and suggest asking a teacher or checking a trusted textbook.',
    'Keep replies under 220 words unless the learner asks for a worked example.',
  ].join(' ')
}

/** Reports whether the server has an AI provider key configured (no secrets exposed). */
export async function GET() {
  const configured = Boolean(process.env.OPENAI_API_KEY?.trim())
  return NextResponse.json(
    { configured, provider: configured ? 'openai-compatible' : null },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'BAD_REQUEST', message: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'BAD_REQUEST', message: 'Please check your message and try again (messages must be under 1800 characters).' },
      { status: 400 },
    )
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'AI_NOT_CONFIGURED',
        message:
          'The AI Study Buddy is not connected yet. An administrator needs to set OPENAI_API_KEY on the server. You can still use the Revision Centre, quizzes and study tips on this page.',
      },
      { status: 503 },
    )
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local'
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', message: 'You are sending messages very quickly. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    )
  }

  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '')
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'

  const messages = [
    { role: 'system' as const, content: systemPrompt(parsed.data.gradeName) },
    ...parsed.data.messages.map((message) => ({ role: message.role, content: message.content })),
  ]

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 35_000)
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        max_tokens: 600,
        store: false,
      }),
      signal: controller.signal,
      cache: 'no-store',
    }).finally(() => clearTimeout(timeout))

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '')
      console.error('[ai-assistant] upstream error', upstream.status, detail.slice(0, 300))
      const friendly =
        upstream.status === 401 || upstream.status === 403
          ? 'The AI service rejected the server key. Ask an administrator to check the OPENAI_API_KEY setting.'
          : upstream.status === 429
            ? 'The AI service is busy right now. Please try again in a moment.'
            : 'The AI service is unavailable right now. Please try again later.'
      return NextResponse.json({ error: 'AI_UPSTREAM_ERROR', message: friendly }, { status: 502 })
    }

    const data = (await upstream.json()) as {
      choices?: { message?: { content?: string | null } }[]
    }
    const reply = data.choices?.[0]?.message?.content?.trim()
    if (!reply) {
      return NextResponse.json(
        { error: 'AI_EMPTY_RESPONSE', message: 'The AI returned an empty reply. Please try asking in a different way.' },
        { status: 502 },
      )
    }
    return NextResponse.json({ reply, model })
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError'
    console.error('[ai-assistant] request failed', aborted ? 'timeout' : error instanceof Error ? error.message : 'unknown')
    return NextResponse.json(
      {
        error: aborted ? 'AI_TIMEOUT' : 'AI_UNAVAILABLE',
        message: aborted
          ? 'The AI service took too long to respond. Please try again.'
          : 'Could not reach the AI service. Check your internet connection or try again later.',
      },
      { status: 504 },
    )
  }
}
