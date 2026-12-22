import type { MouseEvent } from 'react'
import styles from './Link.module.css'

interface LinkProps {
  children: string
  href: string
  onGo?: () => void
  // The id of the label of the thing it leads from, so that several links with
  // the same verb tell themselves apart.
  describedBy?: string
}

// A link on its own line. It is a native link: it leads to another page, to
// the phone or to the map.
export function Link({ children, href, onGo, describedBy }: LinkProps) {
  const followWith = () => {
    if (onGo === undefined) return undefined
    return (event: MouseEvent) => {
      event.preventDefault()
      onGo()
    }
  }
  return (
    <a
      className={styles.root}
      href={href}
      aria-describedby={describedBy}
      onClick={followWith()}
    >
      {children}
    </a>
  )
}
