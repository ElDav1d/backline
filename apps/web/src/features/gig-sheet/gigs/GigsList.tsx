import type { GigRowShown } from '../model/gigs-shown'
import styles from './gigs.module.css'
import { GigRow } from './GigRow'

interface GigsListProps {
  id: string
  title: string
  gigs: GigRowShown[]
  onGo: (href: string) => void
}

// One section of the list: its title and a row for each gig.
export function GigsList({ id, title, gigs, onGo }: GigsListProps) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <ul className={styles.rows} aria-labelledby={id}>
        {gigs.map((gig) => (
          <GigRow
            key={gig.link}
            gig={gig}
            onGo={() => {
              onGo(gig.href)
            }}
          />
        ))}
      </ul>
    </section>
  )
}
