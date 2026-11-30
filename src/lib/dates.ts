// Dates are stored as plain "YYYY-MM-DD" strings in your local time zone,
// so "today" means today where you are, not in UTC.

export function toKey(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayKey() {
  return toKey(new Date())
}

export function addDays(key: string, days: number) {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return toKey(date)
}

export function formatDay(key: string) {
  return fromKey(key).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
