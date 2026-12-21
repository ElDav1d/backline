import type { ReactNode, Ref } from 'react'
import styles from './ClosedNotice.module.css'

interface ClosedNoticeProps {
  pictogram: ReactNode
  children: string
  titleRef?: Ref<HTMLHeadingElement>
}

// What a closed wanted says, and all it says: its sentence is the `h1` of the
// page.
export function ClosedNotice({
  pictogram,
  children,
  titleRef,
}: ClosedNoticeProps) {
  return (
    <div className={styles.root}>
      <span className={styles.pictogram} aria-hidden="true">
        {pictogram}
      </span>
      {/* `tabIndex={-1}` lets the screen move the focus here from code. */}
      <h1 className={styles.text} ref={titleRef} tabIndex={-1}>
        {children}
      </h1>
    </div>
  )
}
