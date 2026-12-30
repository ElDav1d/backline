import type { MouseEvent, ReactNode } from 'react'
import { Chevron } from '../pictograms/Pictograms'
import styles from './ListRow.module.css'

interface ListRowProps {
  title: string
  // Where the row leads to. The whole row is its target. A row without it only
  // informs.
  href?: string
  onGo?: () => void
  datum: string
  // The state of the thing, already painted. A row that leads to another page
  // may have none.
  label?: ReactNode
}

// A row of a list that leads to another page. The list is the `ul` of whoever
// uses it.
export function ListRow({ title, href, onGo, datum, label }: ListRowProps) {
  const followWith = () => {
    if (onGo === undefined) return undefined
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      onGo()
    }
  }
  const isLink = href !== undefined
  return (
    <li className={styles.root}>
      <div className={styles.line}>
        {!isLink && <span className={styles.plainTitle}>{title}</span>}
        {isLink && (
          <>
            <a className={styles.title} href={href} onClick={followWith()}>
              {title}
            </a>
            <span className={styles.chevron}>
              <Chevron />
            </span>
          </>
        )}
      </div>
      <div className={styles.line}>
        <span className={styles.datum}>{datum}</span>
        {label}
      </div>
    </li>
  )
}
