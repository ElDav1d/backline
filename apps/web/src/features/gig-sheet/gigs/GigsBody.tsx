import { texts } from '@/shared/texts/es'
import type { GigsShown } from '../model/gigs-shown'
import styles from './gigs.module.css'
import { GigsList } from './GigsList'

interface GigsBodyProps {
  gigs: GigsShown
  onGo: (href: string) => void
}

// What the list says once it is read: the gigs to come and the ones that are
// over, or what to do when there are none.
export function GigsBody({ gigs, onGo }: GigsBodyProps) {
  const t = texts.gigs
  const hasUpcoming = gigs.upcoming.length > 0
  const hasPast = gigs.past.length > 0
  return (
    <>
      {gigs.none && <p className={styles.text}>{t.empty}</p>}
      {hasUpcoming && (
        <GigsList
          id="gigs-upcoming"
          title={t.upcoming}
          gigs={gigs.upcoming}
          onGo={onGo}
        />
      )}
      {hasPast && (
        <GigsList id="gigs-past" title={t.past} gigs={gigs.past} onGo={onGo} />
      )}
    </>
  )
}
