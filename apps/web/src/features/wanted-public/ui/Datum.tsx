import type { ReactNode } from 'react'
import { useId } from 'react'
import styles from './Datum.module.css'

interface DatumProps {
  label: string
  value: ReactNode
}

// A datum that is found at a glance, with its label above: the `plain` variant
// of contract-photo/datum/datum.md. It goes inside a `dl`, the one of whoever
// uses it. A copy of the one of the gig sheet, with only what this page uses.
export function Datum({ label, value }: DatumProps) {
  // The datum is named by its label.
  const labelId = useId()
  return (
    <div className={styles.root}>
      <dt id={labelId} className={styles.label}>
        {label}
      </dt>
      <dd className={styles.value} aria-labelledby={labelId}>
        {value}
      </dd>
    </div>
  )
}
