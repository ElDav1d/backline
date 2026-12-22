import { useState, type ReactNode } from 'react'
import { Cross } from '../pictograms/Pictograms'
import styles from './Notice.module.css'

type Kind = 'info' | 'tension' | 'error'

interface NoticeProps {
  kind: Kind
  pictogram?: ReactNode
  children?: string
  // A change of the text alone is not announced: only a change of kind is.
  quietTextChange?: boolean
}

export function Notice({
  kind,
  pictogram,
  children,
  quietTextChange = false,
}: NoticeProps) {
  // What the regions said last, and whether its change was announced. A text
  // that appears, or that comes with a new kind, is announced. A change of the
  // text alone is not, if it was asked so: the region stays quiet until the
  // next change. It is decided while rendering, so that the region is already
  // quiet, or not, when its text changes.
  const text = children ?? ''
  const [said, setSaid] = useState({ kind, text, quiet: false })
  if (said.kind !== kind || said.text !== text) {
    const onlyTheTextChanged =
      quietTextChange && said.kind === kind && said.text !== '' && text !== ''
    setSaid({ kind, text, quiet: onlyTheTextChanged })
  }
  const liveness = () => {
    if (!said.quiet) return undefined
    return 'off'
  }

  // The two regions are always in the page, so that a screen reader has them
  // before the text arrives. Only the one of the kind carries the box.
  const isError = kind === 'error'
  const hasText = text !== ''
  const box = hasText && (
    <div className={styles.root} data-kind={kind}>
      <span className={styles.pictogram} aria-hidden="true">
        {isError && <Cross />}
        {!isError && pictogram}
      </span>
      <p className={styles.text}>{text}</p>
    </div>
  )

  return (
    <>
      <div role="status" aria-live={liveness()}>
        {!isError && box}
      </div>
      <div role="alert" aria-live={liveness()}>
        {isError && box}
      </div>
    </>
  )
}
