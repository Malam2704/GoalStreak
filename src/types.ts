// A habit you want to keep a streak for, e.g. "Brush teeth".
export interface Habit {
  id: string
  name: string
  color: string // hex color, e.g. "#16a34a"
  createdAt: string // "YYYY-MM-DD"
}

// One row = "I did this habit on this day". No row = not done.
export interface CheckIn {
  habitId: string
  date: string // "YYYY-MM-DD"
}

export interface HabitData {
  habits: Habit[]
  checkIns: CheckIn[]
}
