import { NextResponse } from 'next/server'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Live health check for the Supabase connection (no secrets exposed).
 * Runs a lightweight read against public.grades to confirm Postgres + Data API reachability.
 */
export async function GET() {
  const config = getSupabaseConfig()
  if (!config) {
    return NextResponse.json(
      { configured: false, connected: false, projectHost: null },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  let projectHost: string | null = null
  try {
    projectHost = new URL(config.url).host
  } catch {
    projectHost = null
  }

  try {
    const supabase = await getSupabaseServerClient()
    if (!supabase) {
      return NextResponse.json(
        { configured: false, connected: false, projectHost },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const [{ count: gradeCount, error: gradeErr }, { count: sourceCount, error: sourceErr }] = await Promise.all([
      supabase.from('grades').select('id', { count: 'exact', head: true }),
      supabase.from('content_sources').select('id', { count: 'exact', head: true }),
    ])

    if (gradeErr || sourceErr) {
      return NextResponse.json(
        {
          configured: true,
          connected: false,
          projectHost,
          error: (gradeErr ?? sourceErr)?.message ?? 'Database query failed',
        },
        { status: 502, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    return NextResponse.json(
      {
        configured: true,
        connected: true,
        projectHost,
        gradeCount: gradeCount ?? 0,
        sourceCount: sourceCount ?? 0,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    return NextResponse.json(
      {
        configured: true,
        connected: false,
        projectHost,
        error: error instanceof Error ? error.message : 'Unable to reach Supabase',
      },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
