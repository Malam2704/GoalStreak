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

  const dateLine = fromKey(today).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <main className="page">
      <header className="masthead">
        <div>
          <p className="eyebrow">{dateLine}</p>
          <h1>Goal<em>Streak</em></h1>
        </div>

        {!supabase ? (
          <span className="eyebrow">This device only</span>
        ) : user ? (
          <button type="button" className="text-button quiet" onClick={() => void signOut()} title={user.email}>
            Sign out
          </button>
        ) : (
          <button type="button" className="ink-button" onClick={() => signInWithGoogle().catch((e) => alert(e.message))}>
            Sign in to sync
          </button>
        )}
      </header>

      {error && (
        <div className="notice" role="alert">
          <span>{error}</span>
          <button type="button" className="text-button" onClick={clearError}>Dismiss</button>
        </div>
      )}

      {!data ? (
        <p className="empty">Loading…</p>
      ) : (
        <>
          {habits.length > 0 && (
            <section className="summary" aria-label="Today's progress">
              <p className="summary-line">
                {doneCount === habits.length
                  ? <>Every habit kept today.</>
                  : <><span className="figure">{doneCount}</span> of <span className="figure">{habits.length}</span> kept today.</>}
                {' '}
                <span className="summary-aside">
                  <span className="figure">{Math.round(weekRate * 100)}%</span> over the last seven days.
                </span>
              </p>
              <div className="rule-progress" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={habits.length}>
                <span style={{ width: `${(doneCount / habits.length) * 100}%` }} />
              </div>
            </section>
          )}

          {habits.length === 0 && (
            <p className="empty">Nothing tracked yet. Add a habit below, then tap its circle each day you do it.</p>
          )}

          <div className="habits">
            {habits.map((habit, i) => (
              <HabitCard
                key={habit.id}
                index={i}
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
            <p className="empty small">
              Saved on this device. Sign in to see it on your phone and computer.
            </p>
          )}
        </>
      )}
    </main>
  )
}
