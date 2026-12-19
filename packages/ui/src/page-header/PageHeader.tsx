import styles from './PageHeader.module.css'

interface PageHeaderProps {
  href: string
  name: string
  label: string
}

export function PageHeader({ href, name, label }: PageHeaderProps) {
  return (
    <header className={styles.root}>
      <a className={styles.brand} href={href} aria-label={label}>
        <span className={styles.symbol} aria-hidden="true" />
        <span className={styles.name}>{name}</span>
      </a>
    </header>
  )
}
