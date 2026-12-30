import type { Ref } from 'react'
import type { SigningOut } from '@/shared/sign-out/useSignOut'
import { SignOut } from '@/shared/sign-out/SignOut'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import styles from '../views/deal.module.css'

interface DealUnreadProps {
  onTryAgain: () => void
  signingOut: SigningOut
  noticeRef: Ref<HTMLDivElement>
}

// What the page of the deal says when it could not be loaded. Whoever rents has
// no other screen of their own, so the way out of the session is here too.
export function DealUnread({
  onTryAgain,
  signingOut,
  noticeRef,
}: DealUnreadProps) {
  const t = texts.deal.accept
  const message = signingOut.failed ? texts.signOut.failed : t.loadFailed
  return (
    <div className={styles.body}>
      <div className={styles.notice} ref={noticeRef} tabIndex={-1}>
        <Notice kind="error">{message}</Notice>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onPress={onTryAgain}>
          {t.tryAgain}
        </Button>
      </div>
      <SignOut waiting={signingOut.waiting} onSignOut={signingOut.onSignOut} />
    </div>
  )
}
