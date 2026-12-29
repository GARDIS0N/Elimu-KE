import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './config'

/** Creates a server-side Supabase client bound to Next.js request cookies, or null if unconfigured. */
export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  const config = getSupabaseConfig()
  if (!config) return null

  const cookieStore = await cookies()
  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Called from a Server Component where setting cookies is not allowed.
        }
      },
    },
  })
}
