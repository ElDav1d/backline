import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import styles from '../views/deal.module.css'

interface DealDeclineViewProps {
  // The piece that is asked for, as it is written after «tu».
  piece: string
  // Whoever organizes, by name, who is told.
  organizer: string
  back: { href: string; onGo: () => void }
  waiting: boolean
  failed: boolean
  onDecline: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// Confirms that whoever was chosen cannot bring the piece, which emails
// whoever organizes and cannot be undone: the screen of
// contract-photo/deal-decline/deal-decline.md.
export function DealDeclineView({
  piece,
  organizer,
  back,
  waiting,
  failed,
  onDecline,
  titleRef,
  failedRef,
}: DealDeclineViewProps) {
  const t = texts.deal.decline
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed(organizer)
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop
        title={t.title(piece)}
        titleRef={titleRef}
        back={{ ...back, name: t.back }}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onDecline()
        }}
      >
        <div className={styles.main}>
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            <p className={styles.text}>{t.consequence(organizer)}</p>
            <p className={styles.lead}>{t.irreversible}</p>
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="danger"
              type="submit"
              waiting={waiting}
              waitingLabel={t.declining}
            >
              {t.decline}
            </Button>
          </PageBarBottom>
        </div>
      </form>
    </div>
  )
}
