import { useState, type FormEvent } from 'react'

const COLORS = ['#16a34a', '#2563eb', '#9333ea', '#e11d48', '#ea580c', '#0891b2']
const IDEAS = ['Brush teeth', 'Drink milk', 'Greek yogurt', 'Hit protein goal', '10k steps', 'Workout']

interface Props {
  existing: string[]
  onAdd: (name: string, color: string) => void
}

export default function AddHabit({ existing, onAdd }: Props) {
  const [name, setName] = useState('')
  const nextColor = COLORS[existing.length % COLORS.length]
  const [color, setColor] = useState<string | null>(null)
  const ideas = IDEAS.filter((idea) => !existing.includes(idea))

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim(), color ?? nextColor)
    setName('')
    setColor(null)
  }

  return (
    <section className="add">
      <form onSubmit={submit} className="add-form">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit, e.g. Read 10 pages"
          aria-label="New habit name"
          maxLength={60}
        />
        <button type="submit" className="primary" disabled={!name.trim()}>Add</button>
      </form>

      <div className="colors" role="radiogroup" aria-label="Color">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={(color ?? nextColor) === c}
            aria-label={c}
            className="swatch"
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>

      {ideas.length > 0 && (
        <div className="ideas">
          <span>Quick add:</span>
          {ideas.map((idea, i) => (
            <button
              key={idea}
              type="button"
              className="chip"
              onClick={() => onAdd(idea, COLORS[(existing.length + i) % COLORS.length])}
            >
              + {idea}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
