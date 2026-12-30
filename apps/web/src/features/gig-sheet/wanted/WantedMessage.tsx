import { useId } from 'react'
import type { MessageToSend } from '@/shared/share/message-to-send'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import styles from '../views/gig-sheet-page.module.css'

interface WantedMessageProps {
  message: MessageToSend
  // The message was copied: on a computer, or if the device has no share menu.
  copied: boolean
  onShare: () => void
}

// What the product does not tell by itself, for whoever organizes to send it by
// hand: read whole before it is sent.
export function WantedMessage({
  message,
  copied,
  onShare,
}: WantedMessageProps) {
  const titleId = useId()
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {message.title}
      </h2>
      <p className={styles.text}>{message.how}</p>
      <blockquote className={styles.message}>{message.text}</blockquote>
      <div className={styles.actions}>
        <Button variant="secondary" onPress={onShare}>
          {texts.message.share}
        </Button>
      </div>
      <p className={styles.text} role="status">
        {copied && texts.message.copied}
      </p>
    </section>
  )
}
