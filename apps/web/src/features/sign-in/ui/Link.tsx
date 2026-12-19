import styles from './Link.module.css'

interface LinkProps {
  href: string
  children: string
}

export function Link({ href, children }: LinkProps) {
  return (
    <a className={styles.root} href={href}>
      {children}
    </a>
  )
}
