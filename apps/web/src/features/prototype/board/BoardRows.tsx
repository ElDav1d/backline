import { Clock } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import { texts } from '@/shared/texts/es'
import type { BoardRowShown, BoardShown } from '../model/board-shown'
import { Row } from '../views/Row'
import styles from '../views/prototype-page.module.css'

interface BoardRowsProps {
  board: BoardShown
  onGo: (href: string) => void
}

// What a row says under its piece: where and when, and the venue if it has
// one.
function linesOf(row: BoardRowShown): string[] {
  if (row.venue === null) return [row.where]
  return [row.where, row.venue]
}

// What the list says once it is read: how many there are and each one, or that
// there is none.
export function BoardRows({ board, onGo }: BoardRowsProps) {
  const t = texts.prototype.board
  return (
    <section className={styles.section} aria-labelledby="board-list">
      <h2 id="board-list" className={styles.sectionTitle}>
        {t.list}
      </h2>
      <p className={styles.text} role="status">
        {board.summary}
      </p>
      {!board.none && (
        <ul className={styles.rows} aria-labelledby="board-list">
          {board.rows.map((row) => (
            <Row
              key={row.id}
              title={row.piece}
              href={row.href}
              onGo={onGo}
              lines={linesOf(row)}
              label={
                <StatusLabel
                  level="none"
                  pictogram={<Clock />}
                  word={row.until}
                />
              }
            />
          ))}
        </ul>
      )}
    </section>
  )
}
