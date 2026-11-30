import { useEffect, useState } from 'react'
import { todayKey } from './dates'

// "Today" as a YYYY-MM-DD string that rolls over at midnight, and when you
// come back to the tab (phones keep tabs open for days).
export function useToday() {
  const [today, setToday] = useState(todayKey)

  useEffect(() => {
    const refresh = () => setToday(todayKey())
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
