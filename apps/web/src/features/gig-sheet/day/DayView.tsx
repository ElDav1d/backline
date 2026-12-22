import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { DayShown } from '../model/day-shown'
import { DayBody } from './DayBody'
import styles from '../views/gig-sheet-page.module.css'

interface DayViewProps {
  title: string
  day: DayShown | null
  loading: boolean
  failed: boolean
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
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={title} titleRef={titleRef} back={back} />
      <div className={styles.body}>
        <div className={styles.notice} ref={failedRef} tabIndex={-1}>
          <Notice kind="error">{failedMessage()}</Notice>
        </div>
        {loading && (
          <p className={styles.text}>{texts.gigSheet.open.loading}</p>
        )}
        {failed && (
          <div className={styles.actions}>
            <Button variant="secondary" onPress={onTryAgain}>
              {t.tryAgain}
            </Button>
          </div>
        )}
        {day !== null && <DayBody shown={day} onGo={onGo} />}
      </div>
    </div>
  )
}
