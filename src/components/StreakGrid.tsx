import { useLayoutEffect, useRef } from 'react'
import { addDays, formatDay, fromKey } from '../lib/dates'

interface Props {
  color: string
  doneDays: Set<string>
  today: string
  onToggle: (date: string) => void
}

const WEEKS = 52

// GitHub-style grid: one column per week, Sunday at the top.
// Tap any past square to fill it in (or clear it).
export default function StreakGrid({ color, doneDays, today, onToggle }: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  // Start scrolled to the newest week (matters on narrow phone screens).
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  const firstSunday = addDays(today, -fromKey(today).getDay() - (WEEKS - 1) * 7)
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(firstSunday, i))

  return (
    <div className="grid-scroll" ref={scroller}>
      <div className="grid" style={{ '--habit': color } as React.CSSProperties}>
        {days.map((day) =>
          day > today ? (
            <span key={day} className="cell future" />
          ) : (
            <button
              key={day}
              type="button"
              className={`cell${doneDays.has(day) ? ' done' : ''}${day === today ? ' is-today' : ''}`}
              title={`${formatDay(day)}: ${doneDays.has(day) ? 'done' : 'not done'}`}
              aria-label={`${formatDay(day)}, ${doneDays.has(day) ? 'done' : 'not done'}`}
              aria-pressed={doneDays.has(day)}
              onClick={() => onToggle(day)}
            />
          ),
        )}
      </div>
    </div>
  )
}
