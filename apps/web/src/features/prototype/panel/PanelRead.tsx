import { Button } from 'ui/button'
import { Datum } from 'ui/datum'
import { texts } from '@/shared/texts/es'
import type { BoardShown } from '../model/board-shown'
import type { GigsShown, PanelShown } from '../model/panel-shown'
import { ReputationSaid } from '../views/ReputationSaid'
import styles from '../views/prototype-page.module.css'
import { PanelGigs } from './PanelGigs'
import { PanelReplies } from './PanelReplies'
import { PanelZone } from './PanelZone'

interface PanelReadProps {
  panel: PanelShown
  gigs: GigsShown | null
  gigsLoading: boolean
  gigsFailed: string | undefined
  zone: BoardShown | null
  zoneLoading: boolean
  zoneFailed: string | undefined
  signingOut: boolean
  onSignOut: () => void
  onGo: (href: string) => void
}

// The panel once the account is read.
export function PanelRead({
  panel,
  gigs,
  gigsLoading,
  gigsFailed,
  zone,
  zoneLoading,
  zoneFailed,
  signingOut,
  onSignOut,
  onGo,
}: PanelReadProps) {
  const t = texts.prototype.panel
  const hasZone = panel.zone !== null
  return (
    <>
      <div className={styles.blocks} data-columns="two">
        <section className={styles.block}>
          <h2 className={styles.sectionTitle}>{t.reputation.title}</h2>
          <ReputationSaid
            state={panel.reputation.state}
            word={panel.reputation.word}
            lines={[panel.reputation.text, panel.reputation.counts]}
          />
          <h3 className={styles.sectionTitle}>{t.reputation.how}</h3>
          <ul className={styles.list}>
            {t.reputation.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
        <section className={styles.block}>
          <h2 className={styles.sectionTitle}>{t.account.title}</h2>
          <dl className={styles.data}>
            <Datum label={t.account.role} value={panel.role} />
            <Datum label={t.account.email} value={panel.email} />
            {hasZone && <Datum label={t.account.zone} value={panel.zone} />}
            <Datum label={t.account.entry} value={panel.entry} />
          </dl>
          <div className={styles.actions}>
            <Button
              variant="secondary"
              onPress={onSignOut}
              waiting={signingOut}
              waitingLabel={t.account.signingOut}
            >
              {t.account.signOut}
            </Button>
          </div>
        </section>
      </div>
      {panel.isOrganizer && (
        <PanelGigs
          gigs={gigs}
          loading={gigsLoading}
          failed={gigsFailed}
          onGo={onGo}
        />
      )}
      {panel.isSupplier && (
        <div className={styles.blocks} data-columns="two">
          <PanelZone
            name={panel.zone}
            zone={zone}
            loading={zoneLoading}
            failed={zoneFailed}
            onGo={onGo}
          />
          <PanelReplies
            replies={panel.replies}
            none={panel.noReplies}
            onGo={onGo}
          />
        </div>
      )}
    </>
  )
}
