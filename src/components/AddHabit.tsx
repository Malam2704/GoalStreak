import { useState, type FormEvent } from 'react'
import { PALETTE } from '../lib/palette'

const IDEAS = ['Brush teeth', 'Drink milk', 'Greek yogurt', 'Hit protein goal', '10k steps', 'Workout']

interface Props {
  existing: string[]
  onAdd: (name: string, color: string) => void
}

export default function AddHabit({ existing, onAdd }: Props) {
  const [name, setName] = useState('')
  const [color, setColor] = useState<string | null>(null)
  const nextColor = PALETTE[existing.length % PALETTE.length].hex
  const chosen = color ?? nextColor
  const ideas = IDEAS.filter((idea) => !existing.includes(idea))

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim(), chosen)
    setName('')
    setColor(null)
  }

  return (
    <section className="add" aria-labelledby="add-title">
      <h2 id="add-title" className="eyebrow">New habit</h2>

      <form onSubmit={submit} className="add-form">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Read ten pages"
          aria-label="New habit name"
          maxLength={60}
        />
        <button type="submit" className="ink-button" disabled={!name.trim()}>Add</button>
      </form>

      <div className="colors" role="radiogroup" aria-label="Color">
        {PALETTE.map((c) => (
          <button
            key={c.hex}
            type="button"
            role="radio"
            aria-checked={chosen === c.hex}
            aria-label={c.name}
            title={c.name}
            className="swatch"
            style={{ background: c.hex }}
            onClick={() => setColor(c.hex)}
          />
        ))}
      </div>

      {ideas.length > 0 && (
        <p className="ideas">
          <span>Or start with</span>
          {ideas.map((idea, i) => (
            <button
              key={idea}
              type="button"
              className="text-button"
              onClick={() => onAdd(idea, PALETTE[(existing.length + i) % PALETTE.length].hex)}
            >
              {idea}
            </button>
          ))}
        </p>
      )}
    </section>
  )
}
