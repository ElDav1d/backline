import styles from './privacy.module.css'

interface PrivacyListProps {
  points: { lead: string; rest: string }[]
}

// Each point opens with what it is about, in strong.
export function PrivacyList({ points }: PrivacyListProps) {
  return (
    <ul className={styles.list}>
      {points.map(({ lead, rest }) => (
        <li key={lead}>
          <strong>{lead}</strong>
          {rest}
        </li>
      ))}
    </ul>
  )
}
