import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import styles from './gig-sheet-page.module.css'

interface UnavailableProps {
  // Whether the sheet could not be read, or it is still being read.
  failed: boolean
  // Offered once it failed, on the screens that can read it again.
  onTryAgain?: () => void
}

// The region of the failure is in the page from the start, empty: a screen
// reader only says what arrives in a region that was already there.
function Retriable({ failed, onTryAgain }: Required<UnavailableProps>) {
  const t = texts.gigSheet.open
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <>
      {!failed && <LoadingKnob>{t.loading}</LoadingKnob>}
      <div className={styles.notice}>
        <Notice kind="error">{failedMessage()}</Notice>
      </div>
      {failed && (
        <div className={styles.actions}>
          <Button variant="secondary" onPress={onTryAgain}>
            {t.tryAgain}
          </Button>
        </div>
      )}
    </>
  )
}

// What a screen says in place of its content while the sheet it needs is read,
// and when it could not be.
export function Unavailable({ failed, onTryAgain }: UnavailableProps) {
  if (onTryAgain !== undefined) {
    return <Retriable failed={failed} onTryAgain={onTryAgain} />
  }
  if (failed) return <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
  return <LoadingKnob>{texts.gigSheet.open.loading}</LoadingKnob>
}
