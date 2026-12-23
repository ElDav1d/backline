import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom } from 'ui/page-bar'
import styles from '../views/gig-sheet-page.module.css'

interface ReplyWithdrawFormProps {
  // The piece that is asked for, as it is written after «su».
  piece: string
  waiting: boolean
  failed: boolean
  onWithdraw: () => void
  failedRef: Ref<HTMLDivElement>
}

// What whoever organizes reads once the reply is read, and the button that
// withdraws its choice.
export function ReplyWithdrawForm({
  piece,
  waiting,
  failed,
  onWithdraw,
  failedRef,
}: ReplyWithdrawFormProps) {
  const t = texts.gigSheet.replyWithdraw
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onWithdraw()
      }}
    >
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failedMessage()}</Notice>
          </div>
          <p className={styles.text}>{t.consequence(piece)}</p>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <Button
            variant="primary"
            type="submit"
            waiting={waiting}
            waitingLabel={t.withdrawing}
          >
            {t.withdraw}
          </Button>
        </PageBarBottom>
      </div>
    </form>
  )
}
