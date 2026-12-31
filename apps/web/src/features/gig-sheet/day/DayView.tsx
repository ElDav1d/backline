import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { DayShown } from '../model/day-shown'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import { DayBody } from './DayBody'
import { LastUpdatedNotice } from '@/shared/last-updated/LastUpdatedNotice'
import { Offline } from 'ui/pictograms'
import styles from '../views/gig-sheet-page.module.css'

interface DayViewProps {
  title: string
  day: DayShown | null
  loading: boolean
  failed: boolean
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  back: { href: string; name: string; onGo: () => void }
  onGo: (href: string) => void
  onTryAgain: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function DayView({
  title,
  day,
  loading,
  failed,
  lastUpdated,
  back,
  onGo,
  onTryAgain,
  titleRef,
  failedRef,
}: DayViewProps) {
  const t = texts.gigSheet.day
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title} />
        <PageBarTop title={title} titleRef={titleRef} back={back} />
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <LastUpdatedNotice
              failed={failedMessage()}
              lastUpdated={lastUpdated}
              offlinePictogram={<Offline />}
            />
          </div>
          {loading && <LoadingKnob>{texts.gigSheet.open.loading}</LoadingKnob>}
          {failed && (
            <div className={styles.actions}>
              <Button variant="secondary" onPress={onTryAgain}>
                {t.tryAgain}
              </Button>
            </div>
          )}
          {day !== null && <DayBody shown={day} onGo={onGo} />}
        </div>
      </main>
    </div>
  )
}
