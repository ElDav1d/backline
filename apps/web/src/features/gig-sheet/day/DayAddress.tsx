import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import type { DayShown } from '../model/day-shown'
import styles from '../views/gig-sheet-page.module.css'

interface DayAddressProps {
  address: DayShown['address']
}

// Where to go, with the way to open it in a map. It says nothing when the
// sheet has no address.
export function DayAddress({ address }: DayAddressProps) {
  const t = texts.gigSheet.day
  if (address === null) return null
  return (
    <dl className={styles.data}>
      <Datum
        label={t.whereToGo}
        value={address.text}
        link={{ label: t.toMap, href: address.mapHref }}
      />
    </dl>
  )
}
