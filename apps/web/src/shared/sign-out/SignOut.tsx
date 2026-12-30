import { useId } from 'react'
import { Button } from 'ui/button'
import { texts } from '@/shared/texts/es'
import styles from './sign-out.module.css'

interface SignOutProps {
  waiting: boolean
  onSignOut: () => void
}

// The way out of the session, at the end of a screen: what is deleted, said
// before the button that does it. Whether it could not be done is said by the
// notice of the screen.
export function SignOut({ waiting, onSignOut }: SignOutProps) {
  const lineId = useId()
  return (
    <div className={styles.root}>
      <p id={lineId} className={styles.line}>
        {texts.signOut.line}
      </p>
      <Button
        variant="secondary"
        onPress={onSignOut}
        waiting={waiting}
        waitingLabel={texts.signOut.waiting}
        describedBy={lineId}
      >
        {texts.signOut.action}
      </Button>
    </div>
  )
}
