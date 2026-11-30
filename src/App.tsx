import { useMemo } from 'react'
import AddHabit from './components/AddHabit'
import HabitCard from './components/HabitCard'
import { supabase, signInWithGoogle, signOut } from './lib/supabase'
import { useHabits } from './lib/useHabits'
import { useToday } from './lib/useToday'
import { fromKey } from './lib/dates'
import { completionRate } from './lib/streaks'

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
  const weekRate = habits.length === 0 ? 0 : habits.reduce(
    (sum, h) => sum + completionRate(doneDaysByHabit.get(h.id) ?? new Set(), today, 7, h.createdAt),
    0,
  ) / habits.length

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>GoalStreak</h1>
          <p className="muted">
            {fromKey(today).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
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
          {habits.length > 0 && (
            <section className="today" aria-label="Today's progress">
              <div>
                <p className="label">Today</p>
                <p className="today-count">
                  {doneCount} <span>of {habits.length} done</span>
                </p>
              </div>
              <div className="today-side">
                <p className="label">Last 7 days</p>
                <p className="today-count small-count">{Math.round(weekRate * 100)}%</p>
              </div>
              <div className="bar" role="progressbar" aria-valuenow={doneCount} aria-valuemax={habits.length}>
                <span style={{ width: `${(doneCount / habits.length) * 100}%` }} />
              </div>
            </section>
          )}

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

          <h2 className="section-title">Add a habit</h2>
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
