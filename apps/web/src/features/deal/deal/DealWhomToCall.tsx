import { texts } from '@/shared/texts/es'
import { Datum } from 'ui/datum'
import type { ContactShown } from '../model/deal-page'
import styles from '../views/deal.module.css'

interface DealWhomToCallProps {
  contact: ContactShown
}

// Whoever organizes: the phone of whoever rents the piece, to call them.
export function DealWhomToCall({ contact }: DealWhomToCallProps) {
  const callLink = () => {
    if (contact.callHref === null) return undefined
    return { label: texts.deal.page.toCall, href: contact.callHref }
  }
  return (
    <dl className={styles.data}>
      <Datum label={contact.label} value={contact.phone} link={callLink()} />
    </dl>
  )
}
