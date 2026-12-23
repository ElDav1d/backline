import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import type { DealPageShown } from '../model/deal-page'
import styles from '../views/deal.module.css'
import { DealTimes } from './DealTimes'

interface DealDayProps {
  day: NonNullable<DealPageShown['forTheDay']>
}

// What whoever rents the piece needs on the day: when, where to go and whom to
// call.
export function DealDay({ day }: DealDayProps) {
  const t = texts.deal.page
  const callLink = () => {
    if (day.contact?.callHref == null) return undefined
    return { label: t.toCall, href: day.contact.callHref }
  }
  return (
    <section className={styles.section} aria-labelledby="deal-for-the-day">
      <h2 id="deal-for-the-day" className={styles.sectionTitle}>
        {t.forTheDay}
      </h2>
      {day.times !== null && (
        <dl className={styles.times}>
          <DealTimes times={day.times} />
        </dl>
      )}
      <dl className={styles.data}>
        {day.address !== null && (
          <Datum
            label={t.address}
            value={day.address.text}
            link={{ label: t.toMap, href: day.address.mapHref }}
          />
        )}
        {day.contact !== null && (
          <Datum
            label={day.contact.label}
            value={day.contact.phone}
            link={callLink()}
          />
        )}
      </dl>
    </section>
  )
}
