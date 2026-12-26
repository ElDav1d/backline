import styles from './privacy.module.css'

interface PrivacyListProps {
  points: { lead: string; rest: string }[]
}

// Each point opens with what it is about, in strong.
export function PrivacyList({ points }: PrivacyListProps) {
  // The role keeps it a list for a screen reader that drops the one of a list
  // without bullets.
  return (
    <ul className={styles.list} role="list">
      {points.map(({ lead, rest }) => (
        <li key={lead}>
          <strong>{lead}</strong>
          {rest}
        </li>
      ))}
    </ul>
  )
}
