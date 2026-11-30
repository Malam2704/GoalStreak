import type { Habit } from '../types'
import { bestStreak, completionRate, currentStreak } from '../lib/streaks'
import StreakGrid from './StreakGrid'

interface Props {
  habit: Habit
  doneDays: Set<string>
  today: string
  onSetDone: (date: string, done: boolean) => void
  onDelete: () => void
}

const percent = (rate: number) => `${Math.round(rate * 100)}%`

export default function HabitCard({ habit, doneDays, today, onSetDone, onDelete }: Props) {
  const doneToday = doneDays.has(today)
  const streak = currentStreak(doneDays, today)
  const week = completionRate(doneDays, today, 7, habit.createdAt)
  const month = completionRate(doneDays, today, 30, habit.createdAt)

  return (
    <article className="habit" style={{ '--habit': habit.color } as React.CSSProperties}>
      <div className="habit-top">
        <button
          type="button"
          className={`check${doneToday ? ' checked' : ''}`}
          aria-pressed={doneToday}
          aria-label={`${habit.name}: ${doneToday ? 'done today, tap to undo' : 'tap when done'}`}
          onClick={() => onSetDone(today, !doneToday)}
        >
          {doneToday ? '✓' : ''}
        </button>

        <div className="habit-title">
          <h2>{habit.name}</h2>
          <p className={doneToday ? 'status done' : 'status'}>
            {doneToday ? 'Done today' : streak > 0 ? `Do it today to keep your ${streak}-day streak` : 'Not done yet today'}
          </p>
        </div>

        <dl className="stats">
          <div>
            <dt>Streak</dt>
            <dd>{streak > 0 && '🔥 '}{streak}</dd>
          </div>
          <div>
            <dt>7 days</dt>
            <dd>{percent(week)}</dd>
          </div>
          <div>
            <dt>30 days</dt>
            <dd>{percent(month)}</dd>
          </div>
        </dl>
      </div>

      <StreakGrid
        color={habit.color}
        doneDays={doneDays}
        today={today}
        onToggle={(day) => onSetDone(day, !doneDays.has(day))}
      />

      <div className="habit-footer">
        <span>Best streak {bestStreak(doneDays)} · {doneDays.size} days total</span>
        <button
          type="button"
          className="link danger"
          onClick={() => confirm(`Delete "${habit.name}" and all its history?`) && onDelete()}
        >
          Delete
        </button>
      </div>
    </article>
  )
}
