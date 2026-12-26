import { useId, type ReactNode } from 'react'
import styles from './privacy.module.css'

interface PrivacySectionProps {
  title: string
  children: ReactNode
}

export function PrivacySection({ title, children }: PrivacySectionProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={styles.section}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  )
}
