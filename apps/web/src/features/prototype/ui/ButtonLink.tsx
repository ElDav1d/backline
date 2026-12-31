import type { MouseEvent } from 'react'
import styles from './ButtonLink.module.css'

interface ButtonLinkProps {
  children: string
  href: string
  // The main action looks like the primary button; the default, like the
  // secondary one.
  primary?: boolean
  // A link that cannot be followed yet, and says why: whoever uses it points
  // its reason to it with `describedBy`.
  disabled?: boolean
  describedBy?: string
  onGo?: () => void
}

// A link that looks like the secondary button. Going to a page is a link, never
// a button; the photo draws this one as a button.
export function ButtonLink({
  children,
  href,
  primary = false,
  disabled = false,
  describedBy,
  onGo,
}: ButtonLinkProps) {
  if (disabled) {
    return (
      <a
        className={styles.root}
        data-variant="disabled"
        role="link"
        aria-disabled="true"
        aria-describedby={describedBy}
      >
        {children}
      </a>
    )
  }
  const variant = primary ? 'primary' : 'secondary'
  const followWith = () => {
    if (onGo === undefined) return undefined
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      onGo()
    }
  }
  return (
    <a
      className={styles.root}
      data-variant={variant}
      href={href}
      onClick={followWith()}
    >
      {children}
    </a>
  )
}
