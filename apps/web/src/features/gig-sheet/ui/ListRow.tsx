import type { ReactNode } from 'react'
import styles from './ListRow.module.css'

interface ListRowProps {
  title: string
  // Where the row leads to. The whole row is its target. A row without it only
  // informs.
  href?: string
  onGo?: () => void
  datum: string
  // The state of the thing, already painted.
  label: ReactNode
}

// The pictogram of contract-photo/pictograms/chevron.svg.
function Chevron() {
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="m7.5 4 6 6-6 6" />
    </svg>
  )
}

// A row of a list that leads to another page. The list is the `ul` of whoever
// uses it.
export function ListRow({ title, href, onGo, datum, label }: ListRowProps) {
  return (
    <li className={styles.root}>
      <div className={styles.line}>
        {href === undefined ? (
          <span className={styles.plainTitle}>{title}</span>
        ) : (
          <>
            <a
              className={styles.title}
              href={href}
              onClick={
                onGo === undefined
                  ? undefined
                  : (event) => {
                      event.preventDefault()
                      onGo()
                    }
              }
            >
              {title}
            </a>
            <Chevron />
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
