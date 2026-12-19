import type { ReactNode } from 'react'
import { useId } from 'react'
import { Link } from 'ui/link'
import styles from './Datum.module.css'

interface DatumProps {
  label: string
  // Already made: an address brings its `br`, and a time can be a `time`.
  value: ReactNode
  // What can be done with the datum: call, or open it in a map.
  link?: { label: string; href: string; onGo?: () => void }
}

// A datum that is found at a glance, with its label above. It goes inside a
// `dl`, the one of whoever uses it.
export function Datum({ label, value, link }: DatumProps) {
  const labelId = useId()
  return (
    <div className={styles.root}>
      <dt id={labelId} className={styles.label}>
        {label}
      </dt>
      <dd className={styles.value}>
        {value}
        {link === undefined ? null : (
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
