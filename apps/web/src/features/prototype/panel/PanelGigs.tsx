import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import type { GigsShown } from '../model/panel-shown'
import { PATHS } from '../model/paths'
import { ButtonLink } from '../ui/ButtonLink'
import styles from '../views/prototype-page.module.css'
import { PanelGigRows } from './PanelGigRows'

interface PanelGigsProps {
  // `null` while they are read or when they could not be.
  gigs: GigsShown | null
  loading: boolean
  failed: string | undefined
  onGo: (href: string) => void
}

// What whoever organizes administers: their gigs to come, and the way to add
// one and to the whole list.
export function PanelGigs({ gigs, loading, failed, onGo }: PanelGigsProps) {
  const t = texts.prototype.panel.organizer
  return (
    <section className={styles.block}>
      <h2 className={styles.sectionTitle}>{t.title}</h2>
      <div className={styles.notice}>
        <Notice kind="error">{failed}</Notice>
      </div>
      {loading && <LoadingKnob>{t.loading}</LoadingKnob>}
      {gigs !== null && <PanelGigRows gigs={gigs} onGo={onGo} />}
      <div className={styles.actions}>
        <ButtonLink
          primary
          href={PATHS.addGig}
          onGo={() => {
            onGo(PATHS.addGig)
          }}
        >
          {t.add}
        </ButtonLink>
      </div>
      <div className={styles.links}>
        <Link
          href={PATHS.gigs}
          onGo={() => {
            onGo(PATHS.gigs)
          }}
        >
          {t.all}
        </Link>
      </div>
    </section>
  )
}
