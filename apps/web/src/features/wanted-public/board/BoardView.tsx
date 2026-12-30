import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { ListRow } from 'ui/list-row'
import { PageHeader } from 'ui/page-header'
import type { BoardShown } from '../model/board-page'
import styles from './board.module.css'

interface BoardViewProps {
  // The board of a city while something is wanted there, or `null`.
  board: BoardShown | null
  titleRef: Ref<HTMLHeadingElement>
}

// The page that anyone reads to know what is wanted in a city. It has no
// contract photo yet: it is provisional until #549.
export function BoardView({ board, titleRef }: BoardViewProps) {
  const t = texts.board
  const header = <PageHeader href="/" label={texts.brand.toGigs} />
  if (board === null) {
    return (
      <div className={styles.screen}>
        {header}
        <main className={styles.body}>
          <h1 className={styles.emptyTitle} ref={titleRef} tabIndex={-1}>
            {t.nothingWanted}
          </h1>
          <p className={styles.text}>{t.whenPublished}</p>
        </main>
      </div>
    )
  }
  return (
    <div className={styles.screen}>
      {header}
      <main className={styles.body}>
        <h1
          id="board-title"
          className={styles.title}
          ref={titleRef}
          tabIndex={-1}
        >
          <span className={styles.label}>{t.wantedIn}</span>{' '}
          <span className={styles.city}>{board.city}</span>
        </h1>
        <p className={styles.text}>{t.whatToDo}</p>
        <ul className={styles.rows} aria-labelledby="board-title">
          {board.rows.map((row) => (
            <ListRow
              key={row.id}
              title={row.piece}
              href={row.href}
              datum={row.dayAndVenue}
            />
          ))}
        </ul>
      </main>
    </div>
  )
}
