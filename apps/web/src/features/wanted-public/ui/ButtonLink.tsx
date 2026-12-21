import styles from './ButtonLink.module.css'

interface ButtonLinkProps {
  children: string
  href: string
}

// A link that looks like the primary button. Going to a page is a link, never
// a button; the photo draws this one as a button.
export function ButtonLink({ children, href }: ButtonLinkProps) {
  return (
    <a className={styles.root} href={href}>
      {children}
    </a>
  )
}
