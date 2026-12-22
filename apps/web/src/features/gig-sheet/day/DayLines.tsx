import styles from '../views/gig-sheet-page.module.css'

interface DayLinesProps {
  lines: string[]
  // What is said when there are no lines.
  empty?: string | null
}

// What a datum of the day says in several lines, one under another.
export function DayLines({ lines, empty }: DayLinesProps) {
  if (lines.length === 0) return empty
  return lines.map((line, position) => (
    <span key={position} className={styles.line}>
      {line}
    </span>
  ))
}
