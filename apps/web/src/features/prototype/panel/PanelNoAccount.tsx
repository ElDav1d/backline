import { Link } from 'ui/link'
import { texts } from '@/shared/texts/es'
import { PATHS } from '../model/paths'
import { ButtonLink } from '../ui/ButtonLink'
import styles from '../views/prototype-page.module.css'

interface PanelNoAccountProps {
  onGo: (href: string) => void
}

// Whoever entered with a code has a session and no account: the panel says
// what it is for, and where what they came for is.
export function PanelNoAccount({ onGo }: PanelNoAccountProps) {
  const t = texts.prototype.panel.noAccount
  return (
    <section className={styles.block}>
      <h2 className={styles.sectionTitle}>{t.title}</h2>
      <p className={styles.text}>{t.text}</p>
      <div className={styles.actions}>
        <ButtonLink
          primary
          href={PATHS.register}
          onGo={() => {
            onGo(PATHS.register)
          }}
        >
          {t.register}
        </ButtonLink>
      </div>
      <div className={styles.links}>
        <Link
          href={PATHS.gigs}
          onGo={() => {
            onGo(PATHS.gigs)
          }}
        >
          {t.toGigs}
        </Link>
      </div>
    </section>
  )
}
