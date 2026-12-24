import { useId } from 'react'
import styles from '../views/deal.module.css'

interface DealAgreedBlockProps {
  title: string
  paragraphs: string[]
}

// One part of what was agreed, under its title.
export function DealAgreedBlock({ title, paragraphs }: DealAgreedBlockProps) {
  const titleId = useId()
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {title}
      </h2>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className={styles.text}>
          {paragraph}
        </p>
      ))}
    </section>
  )
}
