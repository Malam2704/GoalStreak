import { addDays } from './dates'

// Current streak: consecutive days done, ending today.
// If today isn't done yet the streak is still alive, so we count from yesterday.
export function currentStreak(doneDays: Set<string>, today: string) {
  let day = doneDays.has(today) ? today : addDays(today, -1)
  let count = 0
  while (doneDays.has(day)) {
    count++
    day = addDays(day, -1)
  }
  return count
}

// Longest run of consecutive days ever.
export function bestStreak(doneDays: Set<string>) {
  let best = 0
  let run = 0
  let previous = ''
  for (const day of [...doneDays].sort()) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1
    best = Math.max(best, run)
    previous = day
  }
  return best
}

// Share of days done in the last `days` days (including today), from 0 to 1.
// A habit you started 3 days ago is only judged on those 3 days.
export function completionRate(doneDays: Set<string>, today: string, days: number, startedOn: string) {
  const earliestDone = [...doneDays].sort()[0] ?? startedOn
  const start = [startedOn, earliestDone].sort()[0]
  let total = 0
  let done = 0
  for (let i = 0; i < days; i++) {
    const day = addDays(today, -i)
    if (day < start) break
    total++
    if (doneDays.has(day)) done++
  }
  return total === 0 ? 0 : done / total
}
