import { Clock } from 'ui/pictograms'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { StatusLabel } from 'ui/status-label'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { zoneTitleOf, type BoardShown } from '../model/board-shown'
import { PATHS } from '../model/paths'
import { Row } from '../views/Row'
import styles from '../views/prototype-page.module.css'

interface PanelZoneProps {
  // The zone of whoever rents.
  name: string | null
  // `null` while it is read or when it could not be.
  zone: BoardShown | null
  loading: boolean
  failed: string | undefined
  onGo: (href: string) => void
}

// What is wanted in the zone of whoever rents: each one leads to its public
// page, where it is replied to.
export function PanelZone({
  name,
  zone,
  loading,
  failed,
  onGo,
}: PanelZoneProps) {
  const t = texts.prototype.panel.supplier.zone
  const hasRows = zone !== null && !zone.none
  return (
    <section className={styles.block}>
      <h2 className={styles.sectionTitle}>{zoneTitleOf(name)}</h2>
      <div className={styles.notice}>
        <Notice kind="error">{failed}</Notice>
      </div>
      {loading && <LoadingKnob>{t.loading}</LoadingKnob>}
      {zone !== null && <p className={styles.text}>{zone.summary}</p>}
      {hasRows && (
        <ul className={styles.rows}>
          {zone.rows.map((row) => (
            <Row
              key={row.id}
              title={row.piece}
              href={row.href}
              onGo={onGo}
              lines={[row.where]}
              label={
                <StatusLabel
                  level="none"
                  pictogram={<Clock />}
                  word={row.until}
                />
              }
            />
          ))}
        </ul>
      )}
      <div className={styles.links}>
        <Link
          href={PATHS.board}
          onGo={() => {
            onGo(PATHS.board)
          }}
        >
          {t.all}
        </Link>
      </div>
    </section>
  )
}
