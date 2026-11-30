import { createClient } from '@supabase/supabase-js'

// These come from .env.local (on your computer) or Vercel's environment
// variables (when deployed). See README.md.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY

// If they're missing, the app still works but only saves to this browser.
export const supabase = url && key ? createClient(url, key) : null

export async function signInWithGoogle() {
  if (!supabase) return
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  })
  if (error) throw error
}

export async function signOut() {
  await supabase?.auth.signOut()
}
