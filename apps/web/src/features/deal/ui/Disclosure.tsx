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
// hint is outside the `<summary>`, so that the name of the control is its
// title alone; the box around both is what is seen as the control.
export function Disclosure({ title, hint, children }: DisclosureProps) {
  const titleId = useId()
  return (
    <div className={styles.root}>
      <details className={styles.details} aria-labelledby={titleId}>
        <summary className={styles.summary}>
          <span id={titleId} className={styles.title}>
            {title}
          </span>
          <span className={styles.chevron}>
            <Chevron />
          </span>
        </summary>
        <div className={styles.content}>{children}</div>
      </details>
      <p className={styles.hint}>{hint}</p>
    </div>
  )
}
