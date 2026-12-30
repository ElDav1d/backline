import { useId, type ReactNode } from 'react'
import styles from './gig-sheet-page.module.css'

interface FormSectionProps {
  title: string
  children: ReactNode
}

// A group of fields under its title.
export function FormSection({ title, children }: FormSectionProps) {
  const titleId = useId()
  return (
    <section role="group" aria-labelledby={titleId} className={styles.section}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  )
}
