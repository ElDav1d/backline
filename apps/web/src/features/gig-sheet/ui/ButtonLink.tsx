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
  return (
    <a
      className={styles.root}
      data-variant={primary ? 'primary' : 'secondary'}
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
      {children}
    </a>
  )
}
