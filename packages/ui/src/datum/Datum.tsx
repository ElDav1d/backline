import type { ReactNode } from 'react'
import { useId } from 'react'
import { Link } from '../link/Link'
import styles from './Datum.module.css'

interface DatumProps {
  label: string
  // Already made: an address brings its `br`, and a time can be a `time`.
  value: ReactNode
  // What can be done with the datum: call, or open it in a map.
  link?: { label: string; href: string; onGo?: () => void }
}

// A datum that is found at a glance, with its label above: `plain` when it is
// only read, `link` when something is done with it, which its link says. It
// goes inside a `dl`, the one of whoever uses it
// (contract-photo/datum/datum.md).
export function Datum({ label, value, link }: DatumProps) {
  const labelId = useId()
  // A datum that only is read is named by its label. One with a link is named
  // by what it says, and the link is the one that points at the label.
  const valueName = () => {
    if (link !== undefined) return undefined
    return labelId
  }
  return (
    <div className={styles.root}>
      <dt id={labelId} className={styles.label}>
        {label}
      </dt>
      <dd className={styles.value} aria-labelledby={valueName()}>
        {value}
        {link !== undefined && (
          <span className={styles.link}>
            <Link href={link.href} onGo={link.onGo} describedBy={labelId}>
              {link.label}
            </Link>
          </span>
        )}
      </dd>
    </div>
  )
}
