import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import styles from './deal.module.css'

// What the screens of the deal say when it could not be opened, and tried again.
export function DealLoadFailed({ onTryAgain }: { onTryAgain: () => void }) {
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
