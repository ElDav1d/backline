import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import type { DayShown } from '../model/day-shown'
import { DayLines } from './DayLines'
import styles from '../views/gig-sheet-page.module.css'

interface DayCarryProps {
  shown: DayShown
  onGo: (href: string) => void
}

// What is carried on the day, with the way to the load list. It says nothing
// when there is nothing to say.
export function DayCarry({ shown, onGo }: DayCarryProps) {
  const t = texts.gigSheet.day
  if (shown.carry.length === 0 && shown.nothingToCarry === null) return null
  return (
    <dl className={styles.data}>
      <Datum
        label={t.whatToCarry}
        value={<DayLines lines={shown.carry} empty={shown.nothingToCarry} />}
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
