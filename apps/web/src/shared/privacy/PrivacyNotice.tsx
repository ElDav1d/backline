import { Link } from 'ui/link'
import { texts } from '@/shared/texts/es'
import { PRIVACY_PATH } from './privacy-path'
import styles from './privacy-notice.module.css'

interface PrivacyNoticeProps {
  line: string
  // It goes there within the web, so that coming back finds what was written.
  onGo: (href: string) => void
}

// Next to the button that sends a person's data: what is kept and by whom, and
// the way to the whole of it.
export function PrivacyNotice({ line, onGo }: PrivacyNoticeProps) {
  return (
    <div className={styles.root}>
      <p className={styles.line}>{line}</p>
      <Link
        href={PRIVACY_PATH}
        onGo={() => {
          onGo(PRIVACY_PATH)
        }}
      >
        {texts.privacy.link}
      </Link>
    </div>
  )
}
