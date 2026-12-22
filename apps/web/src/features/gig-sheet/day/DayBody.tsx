import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import { Notice } from 'ui/notice'
import type { DayShown } from '../model/day-shown'
import { DayAddress } from './DayAddress'
import { DayCarry } from './DayCarry'
import { DayContact } from './DayContact'
import { DayNoticePictogram } from './DayNoticePictogram'
import styles from '../views/gig-sheet-page.module.css'

interface DayBodyProps {
  shown: DayShown
  onGo: (href: string) => void
}

// What the day says once the sheet is read: from when the data are, what is
// carried, at what time, where to go and whom to call.
export function DayBody({ shown, onGo }: DayBodyProps) {
  const t = texts.gigSheet.day
  return (
    <>
      <Notice
        kind={shown.notice.kind}
        pictogram={<DayNoticePictogram kind={shown.notice.kind} />}
      >
        {shown.notice.text}
      </Notice>
      <DayCarry shown={shown} onGo={onGo} />
      <dl className={styles.times}>
        <Datum label={t.soundcheckAt} value={shown.soundcheck ?? t.noTime} />
        <Datum label={t.gigAt} value={shown.gig ?? t.noTime} />
      </dl>
      <DayAddress address={shown.address} />
      <DayContact contact={shown.contact} />
    </>
  )
}
