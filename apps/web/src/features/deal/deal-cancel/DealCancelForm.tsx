import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom } from 'ui/page-bar'
import styles from '../views/deal.module.css'

interface DealCancelFormProps {
  consequence: string
  waiting: boolean
  failed: boolean
  onCancel: () => void
  failedRef: Ref<HTMLDivElement>
}

// What whoever cancels reads once the deal is read, and the button that cancels
// it.
export function DealCancelForm({
  consequence,
  waiting,
  failed,
  onCancel,
  failedRef,
}: DealCancelFormProps) {
  const t = texts.deal.cancel
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          <p className={styles.text}>{consequence}</p>
          <p className={styles.lead}>{t.irreversible}</p>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="danger"
            type="submit"
            waiting={waiting}
            waitingLabel={t.cancelling}
          >
            {t.cancel}
          </Button>
        </PageBarBottom>
      </div>
    </form>
  )
}
