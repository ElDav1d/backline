import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import styles from '../views/gig-sheet-page.module.css'

// What is said while the reply is not read: that it is opening, or that it
// could not be opened, which is tried again.
export function ReplyWithdrawUnavailable({
  unavailable,
  onTryAgain,
}: {
  unavailable: 'loading' | 'failed'
  onTryAgain: () => void
}) {
  const t = texts.gigSheet.open
  if (unavailable === 'loading') {
    return (
      <div className={styles.body}>
        <p className={styles.text}>{t.loading}</p>
      </div>
    )
  }
  return (
    <div className={styles.body}>
      <div className={styles.notice}>
        <Notice kind="error">{t.failed}</Notice>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onPress={onTryAgain}>
          {t.tryAgain}
        </Button>
      </div>
    </div>
  )
}
