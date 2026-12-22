import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import styles from '../views/deal.module.css'

// The link could not be opened: it says so, and it is tried again.
export function DealAcceptLoadFailed({
  onTryAgain,
}: {
  onTryAgain: () => void
}) {
  const t = texts.deal.accept
  return (
    <div className={styles.body}>
      <div className={styles.notice}>
        <Notice kind="error">{t.loadFailed}</Notice>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onPress={onTryAgain}>
          {t.tryAgain}
        </Button>
      </div>
    </div>
  )
}
