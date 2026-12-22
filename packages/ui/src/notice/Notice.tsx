import type { ReactNode } from 'react'
import { Cross } from '../pictograms/Pictograms'
import styles from './Notice.module.css'

type Kind = 'info' | 'tension' | 'error'

interface NoticeProps {
  kind: Kind
  pictogram?: ReactNode
  children?: string
}

export function Notice({ kind, pictogram, children }: NoticeProps) {
  // The two regions are always in the page, so that a screen reader has them
  // before the text arrives. Only the one of the kind carries the box.
  const isError = kind === 'error'
  const hasText = Boolean(children)
  const pictogramShown = () => {
    if (isError) return <Cross />
    return pictogram
  }
  const box = hasText && (
    <div className={styles.root} data-kind={kind}>
      <span className={styles.pictogram} aria-hidden="true">
        {pictogramShown()}
      </span>
      <p className={styles.text}>{children}</p>
    </div>
  )

  return (
    <>
      <div role="status">{!isError && box}</div>
      <div role="alert">{isError && box}</div>
    </>
  )
}
