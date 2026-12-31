import { Check, Dash } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import { texts } from '@/shared/texts/es'
import type { GigShown, GigsShown } from '../model/panel-shown'
import { Row } from '../views/Row'
import styles from '../views/prototype-page.module.css'

interface PanelGigRowsProps {
  gigs: GigsShown
  onGo: (href: string) => void
}

interface GigLabelProps {
  gig: GigShown
}

function GigLabel({ gig }: GigLabelProps) {
  if (gig.word === null) return null
  if (gig.solved)
    return <StatusLabel level="solved" pictogram={<Check />} word={gig.word} />
  return <StatusLabel level="pending" pictogram={<Dash />} word={gig.word} />
}

// The gigs to come of whoever organizes, and how many are over.
export function PanelGigRows({ gigs, onGo }: PanelGigRowsProps) {
  const t = texts.prototype.panel.organizer
  const hasUpcoming = gigs.upcoming.length > 0
  return (
    <>
      {gigs.none && <p className={styles.text}>{t.empty}</p>}
      {hasUpcoming && (
        <ul className={styles.rows} aria-label={t.upcoming}>
          {gigs.upcoming.map((gig) => (
            <Row
              key={gig.link}
              title={gig.title}
              href={gig.href}
              onGo={onGo}
              lines={[gig.day, gig.datum]}
              label={<GigLabel gig={gig} />}
            />
          ))}
        </ul>
      )}
      {gigs.past !== null && <p className={styles.text}>{gigs.past}</p>}
    </>
  )
}
