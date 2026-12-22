import type { LoadedRowShown } from '../model/load-list-shown'
import { ListRow } from '../ui/ListRow'
import styles from '../views/gig-sheet-page.module.css'
import { LoadListRowLabel } from './LoadListRowLabel'

interface LoadListRowsProps {
  id: string
  title: string
  rows: LoadedRowShown[]
  // What is said when there are no rows.
  empty?: string
  label: 'carry' | 'dontCarry'
}

// One of the two lists of the load list: a title and its rows, or what is said
// when it has none.
export function LoadListRows({
  id,
  title,
  rows,
  empty,
  label,
}: LoadListRowsProps) {
  const hasRows = rows.length > 0
  return (
    <div className={styles.section}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      {!hasRows && <p className={styles.text}>{empty}</p>}
      {hasRows && (
        <ul className={styles.rows} aria-labelledby={id}>
          {rows.map((row) => (
            <ListRow
              key={row.id}
              title={row.name}
              datum={row.datum}
              label={<LoadListRowLabel label={label} />}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
