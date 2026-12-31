import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageHeader } from 'ui/page-header'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import type { BoardShown } from '../model/board-shown'
import {
  panelTitleOf,
  type GigsShown,
  type PanelShown,
  type PanelState,
} from '../model/panel-shown'
import { PATHS } from '../model/paths'
import { PrototypeMark } from '../views/PrototypeMark'
import styles from '../views/prototype-page.module.css'
import { PanelNoAccount } from './PanelNoAccount'
import { PanelRead } from './PanelRead'

interface PanelViewProps {
  state: PanelState
  // `null` until the account is read.
  panel: PanelShown | null
  gigs: GigsShown | null
  gigsLoading: boolean
  gigsFailed: string | undefined
  zone: BoardShown | null
  zoneLoading: boolean
  zoneFailed: string | undefined
  signingOut: boolean
  onSignOut: () => void
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// The panel: who the account is of and its reputation, and under them what
// each role administers. Whoever organizes, their gigs; whoever rents, what is
// wanted in their zone and their replies.
export function PanelView({
  state,
  panel,
  gigs,
  gigsLoading,
  gigsFailed,
  zone,
  zoneLoading,
  zoneFailed,
  signingOut,
  onSignOut,
  onTryAgain,
  onGo,
  titleRef,
}: PanelViewProps) {
  const t = texts.prototype.panel
  const loading = state === 'loading' || state === 'no-session'
  const failed = state === 'failed'
  const noAccount = state === 'no-account'
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <div className={styles.body} data-width="wide">
          <PrototypeMark />
          <h1 className={styles.title} ref={titleRef} tabIndex={-1}>
            {panelTitleOf(panel)}
          </h1>
          <div className={styles.notice}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          {loading && <LoadingKnob size="page">{t.loading}</LoadingKnob>}
          {failed && (
            <div className={styles.actions}>
              <Button variant="secondary" onPress={onTryAgain}>
                {t.tryAgain}
              </Button>
            </div>
          )}
          {noAccount && <PanelNoAccount onGo={onGo} />}
          {panel !== null && (
            <PanelRead
              panel={panel}
              gigs={gigs}
              gigsLoading={gigsLoading}
              gigsFailed={gigsFailed}
              zone={zone}
              zoneLoading={zoneLoading}
              zoneFailed={zoneFailed}
              signingOut={signingOut}
              onSignOut={onSignOut}
              onGo={onGo}
            />
          )}
        </div>
      </main>
    </div>
  )
}
