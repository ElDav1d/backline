import type { ReactNode } from 'react'
import styles from './StatusLabel.module.css'

interface StatusLabelProps {
  // What is solved is in the colour of calm; what is pending, in the one of
  // tension, with a bordered box; what has nothing to do yet has neither.
  level: 'none' | 'solved' | 'pending'
  pictogram: ReactNode
  word: string
}

export function StatusLabel({ level, pictogram, word }: StatusLabelProps) {
  return (
    <span className={styles.root} data-level={level}>
      <span className={styles.pictogram} aria-hidden="true">
        {pictogram}
      </span>
      <span>{word}</span>
    </span>
  )
}
