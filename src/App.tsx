import { useMemo } from 'react'
import AddHabit from './components/AddHabit'
import HabitCard from './components/HabitCard'
import { supabase, signInWithGoogle, signOut } from './lib/supabase'
import { useHabits } from './lib/useHabits'
import { useToday } from './lib/useToday'
import { fromKey } from './lib/dates'

export default function App() {
  const { user, data, error, clearError, addHabit, deleteHabit, setDone } = useHabits()
  const today = useToday()

  // habitId -> set of days it was done, for fast lookups.
  const doneDaysByHabit = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const c of data?.checkIns ?? []) {
      if (!map.has(c.habitId)) map.set(c.habitId, new Set())
      map.get(c.habitId)!.add(c.date)
    }
    return map
  }, [data])

  const habits = data?.habits ?? []
  const doneCount = habits.filter((h) => doneDaysByHabit.get(h.id)?.has(today)).length

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>GoalStreak</h1>
          <p className="muted">
            {fromKey(today).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {habits.length > 0 && ` · ${doneCount}/${habits.length} done`}
          </p>
        </div>

        {!supabase ? (
          <span className="pill">This device only</span>
        ) : user ? (
          <button type="button" className="link" onClick={() => void signOut()} title={user.email}>
            Sign out
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => signInWithGoogle().catch((e) => alert(e.message))}>
            Sign in to sync
          </button>
        )}
      </header>

      {error && (
        <div className="error" role="alert">
          {error}
          <button type="button" className="link" onClick={clearError}>Dismiss</button>
        </div>
      )}

      {!data ? (
        <p className="muted center">Loading…</p>
      ) : (
        <>
          {habits.length === 0 && (
            <p className="muted center">Add a habit below. Then just tap the circle each day you do it.</p>
          )}

          <div className="habits">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                today={today}
                doneDays={doneDaysByHabit.get(habit.id) ?? new Set()}
                onSetDone={(date, done) => setDone(habit.id, date, done)}
                onDelete={() => deleteHabit(habit.id)}
              />
            ))}
          </div>

          <AddHabit existing={habits.map((h) => h.name)} onAdd={addHabit} />

          {supabase && !user && habits.length > 0 && (
            <p className="muted center small">
              Saved on this device. Sign in to see it on your phone and computer.
            </p>
          )}
        </>
      )}
    </main>
  )
}
