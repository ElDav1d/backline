import { useId, type ReactNode } from 'react'
import { Chevron } from 'ui/pictograms'
import styles from './Disclosure.module.css'

interface DisclosureProps {
  title: string
  // What is inside, said while it is closed.
  hint: string
  children: ReactNode
}

// A block of text that is not needed at first sight, shown inside the same
// page: contract-photo/disclosure/disclosure.md. It is the browser's own
// `<details>`, which a screen reader announces as collapsed or expanded. The
// name of the control is its title alone.
export function Disclosure({ title, hint, children }: DisclosureProps) {
  const titleId = useId()
  return (
    <details className={styles.root} aria-labelledby={titleId}>
      <summary className={styles.summary} aria-labelledby={titleId}>
        <span className={styles.heading}>
          <span id={titleId} className={styles.title}>
            {title}
          </span>
          <span className={styles.chevron}>
            <Chevron />
          </span>
        </span>
        <span className={styles.hint}>{hint}</span>
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  )
}
