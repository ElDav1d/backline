import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { GigSheetShown } from '../model/gig-sheet-shown'
import { GigSheetBody } from './GigSheetBody'
import { GigSheetChooseBar } from './GigSheetChooseBar'
import styles from '../views/gig-sheet-page.module.css'

interface GigSheetViewProps {
  // `null` while it is read or when it could not be.
  sheet: GigSheetShown | null
  loading: boolean
  failed: boolean
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function GigSheetView({
  sheet,
  loading,
  failed,
  onTryAgain,
  onGo,
  titleRef,
  failedRef,
}: GigSheetViewProps) {
  const t = texts.gigSheet
  const failedMessage = () => {
    if (!failed) return undefined
    return t.open.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={sheet?.venue ?? t.open.title} titleRef={titleRef} />
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          {loading && <p className={styles.text}>{t.open.loading}</p>}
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
    </div>
  )
}
