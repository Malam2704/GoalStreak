import { createClient } from '@supabase/supabase-js'

// These come from .env.local (on your computer) or Vercel's environment
// variables (when deployed). See README.md.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY

// GoalStreak is invite-only (see the allowed_emails table). If Google sign-in
// was refused, Supabase sends you back with ?error_description=... in the URL.
// Read it once, then tidy the address bar.
function readSignInError() {
  const params = new URLSearchParams(window.location.search + '&' + window.location.hash.slice(1))
  const detail = params.get('error_description')
  if (!detail) return ''
  window.history.replaceState(null, '', window.location.pathname)
  return /database error|invite-only/i.test(detail)
    ? "That email isn't on the GoalStreak invite list. Ask whoever shared the app to add you."
    : `Sign-in didn't work: ${detail}`
}
export const signInError = readSignInError()

export const NOT_INVITED = "Your email isn't on the GoalStreak invite list, so nothing can be saved."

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
