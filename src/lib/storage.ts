// All reading and writing of your data lives in this one file.
//
// Signed in   -> Supabase tables `habits` and `check_ins` (synced on every device)
// Signed out  -> this browser's localStorage (only on this device)

import type { CheckIn, Habit, HabitData } from '../types'
import { supabase } from './supabase'

// ---------- This device only (localStorage) ----------

const HABITS_KEY = 'goalstreak:v3:habits'
const CHECK_INS_KEY = 'goalstreak:v3:checkins'

function read<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]')
  } catch {
    return []
  }
}

export function loadLocal(): HabitData {
  return {
    habits: read<Habit>(HABITS_KEY),
    // Older versions stored extra fields; keep only what we use.
    checkIns: read<CheckIn>(CHECK_INS_KEY).map(({ habitId, date }) => ({ habitId, date })),
  }
}

export function saveLocal(data: HabitData) {
  localStorage.setItem(HABITS_KEY, JSON.stringify(data.habits))
  localStorage.setItem(CHECK_INS_KEY, JSON.stringify(data.checkIns))
}

function clearLocal() {
  localStorage.removeItem(HABITS_KEY)
  localStorage.removeItem(CHECK_INS_KEY)
}

// ---------- Your account (Supabase) ----------

function db() {
  if (!supabase) throw new Error('Supabase is not set up.')
  return supabase
}

export async function loadCloud(): Promise<HabitData> {
  const [habits, checkIns] = await Promise.all([
    db().from('habits').select('id, name, color, created_at').order('created_at'),
    db().from('check_ins').select('habit_id, date'),
  ])
  if (habits.error) throw habits.error
  if (checkIns.error) throw checkIns.error

  return {
    habits: habits.data.map((row) => ({
      id: row.id,
      name: row.name,
      color: row.color,
      createdAt: row.created_at,
    })),
    checkIns: checkIns.data.map((row) => ({ habitId: row.habit_id, date: row.date })),
  }
}

// Row Level Security fills in user_id from your login, so we never send it.
export async function addHabitCloud(habit: Habit) {
  const { error } = await db().from('habits').insert({
    id: habit.id,
    name: habit.name,
    color: habit.color,
    created_at: habit.createdAt,
  })
  if (error) throw error
}

export async function deleteHabitCloud(habitId: string) {
  // Its check-ins are deleted automatically (on delete cascade).
  const { error } = await db().from('habits').delete().eq('id', habitId)
  if (error) throw error
}

export async function setDoneCloud(checkIn: CheckIn, done: boolean) {
  const { error } = done
    ? await db().from('check_ins').upsert({ habit_id: checkIn.habitId, date: checkIn.date })
    : await db().from('check_ins').delete().eq('habit_id', checkIn.habitId).eq('date', checkIn.date)
  if (error) throw error
}

// The first time you sign in, anything you tracked while signed out is
// copied into your account, then removed from this browser.
export async function moveLocalDataToCloud() {
  const local = loadLocal()
  if (local.habits.length === 0) return

  const habits = await db().from('habits').upsert(
    local.habits.map((h) => ({ id: h.id, name: h.name, color: h.color, created_at: h.createdAt })),
  )
  if (habits.error) throw habits.error

  const known = new Set(local.habits.map((h) => h.id))
  const rows = local.checkIns
    .filter((c) => known.has(c.habitId))
    .map((c) => ({ habit_id: c.habitId, date: c.date }))
  if (rows.length > 0) {
    const checkIns = await db().from('check_ins').upsert(rows)
    if (checkIns.error) throw checkIns.error
  }

  clearLocal()
}
