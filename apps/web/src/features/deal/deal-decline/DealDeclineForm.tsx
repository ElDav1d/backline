import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom } from 'ui/page-bar'
import type { DeclineShown } from '../model/deal-shown'
import styles from '../views/deal.module.css'

interface DealDeclineFormProps {
  terms: DeclineShown
  waiting: boolean
  failed: boolean
  onDecline: () => void
  failedRef: Ref<HTMLDivElement>
}

// What whoever was chosen reads once the deal is read, and the button that
// says they cannot bring the piece.
export function DealDeclineForm({
  terms,
  waiting,
  failed,
  onDecline,
  failedRef,
}: DealDeclineFormProps) {
  const t = texts.deal.decline
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed(terms.organizer)
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onDecline()
      }}
    >
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          <p className={styles.text}>{t.consequence(terms.organizer)}</p>
          <p className={styles.lead}>{t.irreversible}</p>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="danger"
            type="submit"
            waiting={waiting}
            waitingLabel={t.declining}
          >
            {t.decline}
          </Button>
        </PageBarBottom>
      </div>
    </form>
  )
}
