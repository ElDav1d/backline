import { Logo } from './Logo'
import styles from './PageHeader.module.css'

interface PageHeaderProps {
  href: string
  label: string
}

export function PageHeader({ href, label }: PageHeaderProps) {
  return (
    <header className={styles.root}>
      <a className={styles.brand} href={href} aria-label={label}>
        <Logo />
      </a>
    </header>
  )
}
