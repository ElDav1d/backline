import { texts } from '@/shared/texts/es'
import { Notice } from 'ui/notice'
import styles from './gig-sheet-page.module.css'

interface UnavailableProps {
  // Whether the sheet could not be read, or it is still being read.
  failed: boolean
}

// What a screen says in place of its content while the sheet it needs is read,
// and when it could not be.
export function Unavailable({ failed }: UnavailableProps) {
  if (failed) return <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
  return <p className={styles.text}>{texts.gigSheet.open.loading}</p>
}
