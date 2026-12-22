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
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const noticePictogram = (kind: 'info' | 'tension') => {
    if (kind === 'info') return <Check />
    return <Clock />
  }
  const carryValue = (shown: DayShown) => {
    if (shown.carry.length === 0) return shown.nothingToCarry
    return lines(shown.carry)
  }
  const callLink = (contact: { callHref: string | null }) => {
    if (contact.callHref === null) return undefined
    return { label: t.toCall, href: contact.callHref }
  }
  const carryBlock = (shown: DayShown) => {
    if (shown.carry.length === 0 && shown.nothingToCarry === null) return null
    return (
      <dl className={styles.data}>
        <Datum
          label={t.whatToCarry}
          value={carryValue(shown)}
          link={{
            label: t.toLoadList,
            href: shown.loadListHref,
            onGo: () => {
              onGo(shown.loadListHref)
            },
          }}
        />
      </dl>
    )
  }
  const addressBlock = (shown: DayShown) => {
    if (shown.address === null) return null
    return (
      <dl className={styles.data}>
        <Datum
          label={t.whereToGo}
          value={shown.address.text}
          link={{ label: t.toMap, href: shown.address.mapHref }}
        />
      </dl>
    )
  }
  const contactBlock = (shown: DayShown) => {
    if (shown.contact === null) return null
    return (
      <dl className={styles.data}>
        <Datum
          label={t.whoToCall}
          value={lines(shown.contact.lines)}
          link={callLink(shown.contact)}
        />
      </dl>
    )
  }
  const dayBody = (shown: DayShown | null) => {
    if (shown === null) return null
    return (
      <>
        <Notice
          kind={shown.notice.kind}
          pictogram={noticePictogram(shown.notice.kind)}
        >
          {shown.notice.text}
        </Notice>
        {carryBlock(shown)}
        <dl className={styles.times}>
          <Datum label={t.soundcheckAt} value={shown.soundcheck ?? t.noTime} />
          <Datum label={t.gigAt} value={shown.gig ?? t.noTime} />
        </dl>
        {addressBlock(shown)}
        {contactBlock(shown)}
      </>
    )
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
        {dayBody(day)}
      </div>
    </div>
  )
}
