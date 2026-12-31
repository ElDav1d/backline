import type { MouseEvent, ReactNode } from 'react'
import { Chevron } from 'ui/pictograms'
import styles from './prototype-page.module.css'

interface RowProps {
  title: string
  href: string
  onGo: (href: string) => void
  // What it says under its title, a line each.
  lines: readonly string[]
  // Its state, already painted, at the end of the last line.
  label?: ReactNode
}

// A row of a list that leads to another page. The list is the `ul` of whoever
// uses it.
export function Row({ title, href, onGo, lines, label }: RowProps) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onGo(href)
  }
  return (
    <li className={styles.row}>
      <div className={styles.rowLine}>
        <a className={styles.rowTitle} href={href} onClick={follow}>
          {title}
        </a>
        <span className={styles.rowChevron}>
          <Chevron />
        </span>
      </div>
      {lines.map((line) => (
        <p key={line} className={styles.rowDatum}>
          {line}
        </p>
      ))}
      {label}
    </li>
  )
}
