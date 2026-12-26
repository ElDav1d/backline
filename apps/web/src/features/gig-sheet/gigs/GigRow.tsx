import type { MouseEvent } from 'react'
import { Check, Dash } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import type { GigLabelShown, GigRowShown } from '../model/gigs-shown'
import { Chevron } from 'ui/pictograms'
import styles from './GigRow.module.css'

interface GigRowProps {
  gig: GigRowShown
  onGo: () => void
}

interface GigRowLabelProps {
  label: GigLabelShown
}

function GigRowLabel({ label }: GigRowLabelProps) {
  if (label.kind === 'solved') {
    return (
      <StatusLabel level="solved" pictogram={<Check />} word={label.word} />
    )
  }
  return <StatusLabel level="pending" pictogram={<Dash />} word={label.word} />
}

// A row of the list of gigs: where it is, the day, the venue and how many of
// its pieces are solved. The list is the `ul` of whoever uses it.
export function GigRow({ gig, onGo }: GigRowProps) {
  const followWith = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onGo()
  }
  return (
    <li className={styles.root}>
      <div className={styles.first} data-voice={gig.titleVoice}>
        <a
          className={styles.title}
          data-voice={gig.titleVoice}
          href={gig.href}
          onClick={followWith}
        >
          {gig.title}
        </a>
        <span className={styles.chevron}>
          <Chevron />
        </span>
      </div>
      <p className={styles.day}>{gig.day}</p>
      {gig.venue !== null && <p className={styles.venue}>{gig.venue}</p>}
      <div className={styles.count}>
        <span className={styles.datum}>{gig.datum}</span>
        {gig.label !== null && <GigRowLabel label={gig.label} />}
      </div>
    </li>
  )
}
