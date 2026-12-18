import type { ReactNode } from 'react'
import './StatusLabel.css'

interface StatusLabelProps {
  // What is solved is in the colour of calm; what is pending, in the one of
  // tension, with a bordered box.
  level: 'solved' | 'pending'
  pictogram: ReactNode
  word: string
}

export function StatusLabel({ level, pictogram, word }: StatusLabelProps) {
  return (
    <span className={`status-label status-label--${level}`}>
      <span className="status-label__pictogram" aria-hidden="true">
        {pictogram}
      </span>
      <span>{word}</span>
    </span>
  )
}
