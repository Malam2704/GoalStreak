import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { CheckIn, Habit, HabitData } from '../types'
import { NOT_INVITED, signInError, supabase } from './supabase'
import {
  addHabitCloud,
  deleteHabitCloud,
  loadCloud,
  loadLocal,
  moveLocalDataToCloud,
  saveLocal,
  setDoneCloud,
} from './storage'
import { todayKey } from './dates'

// The one place the app's state lives. Screens call these functions;
// they update the screen instantly, then save in the background.
export function useHabits() {
  const [user, setUser] = useState<User | null>(null)
  const [authChecked, setAuthChecked] = useState(!supabase)
  const [data, setData] = useState<HabitData | null>(null)
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(undefined)
  const [error, setError] = useState(signInError)

  // 1. Who is signed in? (Supabase remembers you between visits.)
  useEffect(() => {
    if (!supabase) return
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const signedIn = session?.user && !session.user.is_anonymous ? session.user : null
      setUser((current) => (current?.id === signedIn?.id ? current : signedIn))
      setAuthChecked(true)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // 2. Load data from the right place whenever the signed-in user changes.
  const userId = user?.id
  useEffect(() => {
    if (!authChecked) return
    let cancelled = false

    async function load() {
      if (!userId) return loadLocal()
      await moveLocalDataToCloud()
      return loadCloud()
    }

    load()
      .then((loaded) => {
        if (cancelled) return
        setData(loaded)
        setLoadedFor(userId ?? null)
      })
      .catch((e) => {
        if (cancelled) return
        setError(`Couldn't load from Supabase: ${e.message}`)
        setData({ habits: [], checkIns: [] })
        setLoadedFor(userId ?? null)
      })
    return () => { cancelled = true }
  }, [authChecked, userId])

  // Only show data once it belongs to whoever is signed in right now.
  const ready = loadedFor === (userId ?? null)

  // 3. Signed out? Save every change to this browser.
  useEffect(() => {
    if (ready && data && !userId) saveLocal(data)
  }, [ready, data, userId])

  // Signed in? Save the change to Supabase. If it fails, show why and
  // reload so the screen matches what's really in the database.
  function sync(save: () => Promise<void>) {
    if (!userId) return
    save().catch(async (e) => {
      // Row Level Security refuses writes from people not on the invite list.
      setError(/row-level security/i.test(e.message) ? NOT_INVITED : `Didn't save: ${e.message}`)
      const fresh = await loadCloud().catch(() => null)
      if (fresh) setData(fresh)
    })
  }

  function addHabit(name: string, color: string) {
    const habit: Habit = { id: crypto.randomUUID(), name, color, createdAt: todayKey() }
    setData((d) => d && { ...d, habits: [...d.habits, habit] })
    sync(() => addHabitCloud(habit))
  }

  function deleteHabit(habitId: string) {
    setData((d) => d && {
      habits: d.habits.filter((h) => h.id !== habitId),
      checkIns: d.checkIns.filter((c) => c.habitId !== habitId),
    })
    sync(() => deleteHabitCloud(habitId))
  }

  function setDone(habitId: string, date: string, done: boolean) {
    const checkIn: CheckIn = { habitId, date }
    setData((d) => {
      if (!d) return d
      const others = d.checkIns.filter((c) => c.habitId !== habitId || c.date !== date)
      return { ...d, checkIns: done ? [...others, checkIn] : others }
    })
    sync(() => setDoneCloud(checkIn, done))
  }

  return { user, data: ready ? data : null, error, clearError: () => setError(''), addHabit, deleteHabit, setDone }
}
