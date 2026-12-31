import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { GigSheetShown } from '../model/gig-sheet-shown'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import { GigSheetBody } from './GigSheetBody'
import { GigSheetChooseBar } from './GigSheetChooseBar'
import { LastUpdatedNotice } from '@/shared/last-updated/LastUpdatedNotice'
import { Offline } from 'ui/pictograms'
import styles from '../views/gig-sheet-page.module.css'

interface GigSheetViewProps {
  // `null` while it is read or when it could not be.
  sheet: GigSheetShown | null
  loading: boolean
  failed: boolean
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function GigSheetView({
  sheet,
  loading,
  failed,
  lastUpdated,
  onTryAgain,
  onGo,
  titleRef,
  failedRef,
}: GigSheetViewProps) {
  const t = texts.gigSheet
  const title = () => {
    if (sheet === null) return t.open.title
    return sheet.venue
  }
  const failedMessage = () => {
    if (!failed) return undefined
    return t.open.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title()} />
        <PageBarTop
          title={title()}
          titleRef={titleRef}
          back={{
            href: '/',
            name: texts.gigs.title,
            onGo: () => {
              onGo('/')
            },
          }}
        />
        <div className={styles.main}>
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <LastUpdatedNotice
                failed={failedMessage()}
                lastUpdated={lastUpdated}
                offlinePictogram={<Offline />}
              />
            </div>
            {loading && <LoadingKnob>{t.open.loading}</LoadingKnob>}
            {failed && (
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onTryAgain}>
                  {t.open.tryAgain}
                </Button>
              </div>
            )}
            {sheet !== null && <GigSheetBody shown={sheet} onGo={onGo} />}
          </div>
          {sheet !== null && (
            <GigSheetChooseBar chooseHref={sheet.chooseHref} onGo={onGo} />
          )}
        </div>
      </main>
    </div>
  )
}
