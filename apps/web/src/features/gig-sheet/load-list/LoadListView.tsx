import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { LoadListShown } from '../model/load-list-shown'
import type { LastUpdated } from '@/shared/last-updated/last-updated'
import { Select } from '../ui/Select'
import { LastUpdatedNotice } from '@/shared/last-updated/LastUpdatedNotice'
import { Offline } from 'ui/pictograms'
import styles from '../views/gig-sheet-page.module.css'
import { LoadListLists } from './LoadListLists'

interface LoadListViewProps {
  // `null` while it is read or when it could not be.
  list: LoadListShown | null
  loading: boolean
  failed: boolean
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  back: { href: string; name: string; onGo: () => void }
  onChooseBand: (band: string) => void
  onTryAgain: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function LoadListView({
  list,
  loading,
  failed,
  lastUpdated,
  back,
  onChooseBand,
  onTryAgain,
  titleRef,
  failedRef,
}: LoadListViewProps) {
  const t = texts.gigSheet.loadList
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} back={back} />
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
          {list !== null && (
            <>
              <Select
                label={t.band}
                value={list.band}
                onChange={onChooseBand}
                options={list.bands}
              />
              {/* The lists change when the band does: a screen reader says it. */}
              <div className={styles.lists} aria-live="polite">
                <LoadListLists shown={list} />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
