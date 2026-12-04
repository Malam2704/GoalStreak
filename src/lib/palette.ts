// Habit colors: muted "ink" tones that sit well on warm paper and on dark.
export const PALETTE = [
  { name: 'Forest', hex: '#2f5d50' },
  { name: 'Oxblood', hex: '#8c2f39' },
  { name: 'Ochre', hex: '#b07d2b' },
  { name: 'Slate', hex: '#3d5a80' },
  { name: 'Plum', hex: '#6b4e71' },
  { name: 'Olive', hex: '#6b7040' },
]

// Habits made before the redesign stored brighter colors. Show them in the
// matching new tone instead of changing anyone's saved data.
const OLD_TO_NEW: Record<string, string> = {
  '#16a34a': '#2f5d50',
  '#059669': '#2f5d50',
  '#e11d48': '#8c2f39',
  '#ea580c': '#b07d2b',
  '#2563eb': '#3d5a80',
  '#0891b2': '#3d5a80',
  '#9333ea': '#6b4e71',
  '#7c3aed': '#6b4e71',
}

export function displayColor(hex: string) {
  return OLD_TO_NEW[hex.toLowerCase()] ?? hex
}
