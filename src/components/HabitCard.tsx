import { useState } from 'react'
import type { Habit } from '../types'
import { bestStreak, currentStreak } from '../lib/streaks'
import StreakGrid from './StreakGrid'

interface Props {
  habit: Habit
  doneDays: Set<string>
  today: string
  onSetDone: (date: string, done: boolean) => void
  onDelete: () => void
}

export default function HabitCard({ habit, doneDays, today, onSetDone, onDelete }: Props) {
  const [showGrid, setShowGrid] = useState(true)
  const doneToday = doneDays.has(today)
  const streak = currentStreak(doneDays, today)

  return (
    <article className="habit" style={{ '--habit': habit.color } as React.CSSProperties}>
      <div className="habit-row">
        <button
          type="button"
          className={`check${doneToday ? ' checked' : ''}`}
          aria-pressed={doneToday}
          aria-label={`${habit.name}: ${doneToday ? 'done today, tap to undo' : 'tap when done'}`}
          onClick={() => onSetDone(today, !doneToday)}
        >
          {doneToday ? '✓' : ''}
        </button>

        <button type="button" className="habit-name" onClick={() => setShowGrid((s) => !s)}>
          <span>{habit.name}</span>
          <small>{doneToday ? 'Done today' : streak > 0 ? 'Keep it going' : 'Not yet today'}</small>
        </button>

        <div className={`streak${streak > 0 ? ' on' : ''}`} title="Current streak">
          <span>{streak > 0 ? '🔥' : '·'}</span>
          {streak}
        </div>
      </div>

      {showGrid && (
        <div className="habit-details">
          <StreakGrid
            color={habit.color}
            doneDays={doneDays}
            today={today}
            onToggle={(day) => onSetDone(day, !doneDays.has(day))}
          />
          <div className="habit-footer">
            <span>Best {bestStreak(doneDays)} · Total {doneDays.size} days · Tap a square to fix a past day</span>
            <button
              type="button"
              className="link danger"
              onClick={() => confirm(`Delete "${habit.name}" and all its history?`) && onDelete()}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </article>
  )
}
