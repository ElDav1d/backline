import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import type { DayShown } from '../model/day-shown'
import { DayLines } from './DayLines'
import styles from '../views/gig-sheet-page.module.css'

interface DayContactProps {
  contact: DayShown['contact']
}

// Whom to call, with the way to call. It says nothing when the sheet has no
// one to call.
export function DayContact({ contact }: DayContactProps) {
  const t = texts.gigSheet.day
  if (contact === null) return null
  const callLink = () => {
    if (contact.callHref === null) return undefined
    return { label: t.toCall, href: contact.callHref }
  }
  return (
    <dl className={styles.data}>
      <Datum
        label={t.whoToCall}
        value={<DayLines lines={contact.lines} />}
        link={callLink()}
      />
    </dl>
  )
}
