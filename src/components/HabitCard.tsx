import type { CSSProperties } from 'react'
import type { Habit } from '../types'
import { bestStreak, completionRate, currentStreak } from '../lib/streaks'
import { displayColor } from '../lib/palette'
import StreakGrid from './StreakGrid'

interface Props {
  habit: Habit
  index: number
  doneDays: Set<string>
  today: string
  onSetDone: (date: string, done: boolean) => void
  onDelete: () => void
}

const percent = (rate: number) => Math.round(rate * 100)
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

// One habit, laid out like a row in a ledger.
export default function HabitCard({ habit, index, doneDays, today, onSetDone, onDelete }: Props) {
  const doneToday = doneDays.has(today)
  const streak = currentStreak(doneDays, today)
  const week = completionRate(doneDays, today, 7, habit.createdAt)
  const month = completionRate(doneDays, today, 30, habit.createdAt)
  const color = displayColor(habit.color)

  return (
    <article className="habit" style={{ '--habit': color, '--i': index } as CSSProperties}>
      <div className="habit-top">
        <button
          type="button"
          className={`check${doneToday ? ' checked' : ''}`}
          aria-pressed={doneToday}
          aria-label={`${habit.name}: ${doneToday ? 'done today, tap to undo' : 'tap when done'}`}
          onClick={() => onSetDone(today, !doneToday)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </button>

        <div className="habit-title">
          <span className="ordinal">{String(index + 1).padStart(2, '0')}</span>
          <h2>{habit.name}</h2>
          <p className="status">
            {doneToday
              ? 'Kept today.'
              : streak > 0
                ? `Keep the ${streak}-day run going.`
                : 'Not yet today.'}
          </p>
        </div>

        <dl className="stats">
          <div>
            <dt>Streak</dt>
            <dd>{streak}<small>d</small></dd>
          </div>
          <div>
            <dt>7 days</dt>
            <dd>{percent(week)}<small>%</small></dd>
          </div>
          <div>
            <dt>30 days</dt>
            <dd>{percent(month)}<small>%</small></dd>
          </div>
        </dl>
      </div>

      <StreakGrid
        color={color}
        doneDays={doneDays}
        today={today}
        onToggle={(day) => onSetDone(day, !doneDays.has(day))}
      />

      <div className="habit-footer">
        <span>Best run {days(bestStreak(doneDays))} · {days(doneDays.size)} in all</span>
        <button
          type="button"
          className="text-button quiet"
          onClick={() => confirm(`Delete "${habit.name}" and all its history?`) && onDelete()}
        >
          Delete
        </button>
      </div>
    </article>
  )
}
