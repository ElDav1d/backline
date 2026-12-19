import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { Datum } from '../ui/Datum'
import { Check, Clock } from '../ui/Pictograms'
import styles from './gig-sheet-page.module.css'

// What the day shows, already written for the screen.
export interface DayShown {
  // What was carried: one piece per line, or the sentence that says nothing is.
  carry: string[]
  // `null` when something is left unsolved and it would not be true.
  nothingToCarry: string | null
  loadListHref: string
  // `null` while the sheet has no time written.
  soundcheck: string | null
  gig: string | null
  address: { text: string; mapHref: string } | null
  // The name and the number, one per line.
  contact: { lines: string[]; callHref: string | null } | null
  // Of when the data are: up to date, or the last ones kept on the device.
  notice: { kind: 'info' | 'tension'; text: string }
}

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

function lines(written: string[]) {
  return written.map((line, position) => (
    <span key={position} className={styles.line}>
      {line}
    </span>
  ))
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
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={title} titleRef={titleRef} back={back} />
      <div className={styles.body}>
        <div className={styles.notice} ref={failedRef} tabIndex={-1}>
          <Notice kind="error">{failed ? t.failed : undefined}</Notice>
        </div>
        {loading ? (
          <p className={styles.text}>{texts.gigSheet.open.loading}</p>
        ) : null}
        {failed ? (
          <div className={styles.actions}>
            <Button variant="secondary" onPress={onTryAgain}>
              {t.tryAgain}
            </Button>
          </div>
        ) : null}
        {day === null ? null : (
          <>
            <Notice
              kind={day.notice.kind}
              pictogram={day.notice.kind === 'info' ? <Check /> : <Clock />}
            >
              {day.notice.text}
            </Notice>
            {day.carry.length === 0 && day.nothingToCarry === null ? null : (
              <dl className={styles.data}>
                <Datum
                  label={t.whatToCarry}
                  value={
                    day.carry.length === 0
                      ? day.nothingToCarry
                      : lines(day.carry)
                  }
                  link={{
                    label: t.toLoadList,
                    href: day.loadListHref,
                    onGo: () => {
                      onGo(day.loadListHref)
                    },
                  }}
                />
              </dl>
            )}
            <dl className={styles.times}>
              <Datum
                label={t.soundcheckAt}
                value={day.soundcheck ?? t.noTime}
              />
              <Datum label={t.gigAt} value={day.gig ?? t.noTime} />
            </dl>
            {day.address === null ? null : (
              <dl className={styles.data}>
                <Datum
                  label={t.whereToGo}
                  value={day.address.text}
                  link={{ label: t.toMap, href: day.address.mapHref }}
                />
              </dl>
            )}
            {day.contact === null ? null : (
              <dl className={styles.data}>
                <Datum
                  label={t.whoToCall}
                  value={lines(day.contact.lines)}
                  link={
                    day.contact.callHref === null
                      ? undefined
                      : { label: t.toCall, href: day.contact.callHref }
                  }
                />
              </dl>
            )}
          </>
        )}
      </div>
    </div>
  )
}
