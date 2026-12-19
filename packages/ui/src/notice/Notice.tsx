import type { ReactNode } from 'react'
import styles from './Notice.module.css'

type Kind = 'info' | 'tension' | 'error'

interface NoticeProps {
  kind: Kind
  pictogram?: ReactNode
  children?: string
}

// The cross of the error notice: the notice puts it, it does not come from
// outside. Drawn in the colour of the text.
function Cross() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  )
}

export function Notice({ kind, pictogram, children }: NoticeProps) {
  // The two regions are always in the page, so that a screen reader has them
  // before the text arrives. Only the one of the kind carries the box.
  const box = children ? (
    <div className={styles.root} data-kind={kind}>
      <span className={styles.pictogram} aria-hidden="true">
        {kind === 'error' ? <Cross /> : pictogram}
      </span>
      <p className={styles.text}>{children}</p>
    </div>
  ) : null

  return (
    <>
      <div role="status">{kind === 'error' ? null : box}</div>
      <div role="alert">{kind === 'error' ? box : null}</div>
    </>
  )
}
