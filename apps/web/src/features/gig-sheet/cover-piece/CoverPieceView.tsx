import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import styles from '../views/gig-sheet-page.module.css'
import { Unavailable } from '../views/Unavailable'

interface CoverPieceViewProps {
  title: string
  // What happens to the piece, already written: «La pone Band A.», or «La
  // pieza se queda sin cubrir.»
  provider: string
  // The sentence about whoever replied, or `null` when nobody did.
  replies: string | null
  back: { href: string; name: string; onGo: () => void }
  // What is asked for cannot be shown until the sheet is read.
  unavailable: 'loading' | 'failed' | null
  waiting: boolean
  failed: boolean
  onClose: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// Confirms that its wanted closes: with the piece covered by someone, or
// without choosing. It is the screen of contract-photo/wanted-close/wanted-close.md
// in its `covered` and `default` states.
export function CoverPieceView({
  title,
  provider,
  replies,
  back,
  unavailable,
  waiting,
  failed,
  onClose,
  titleRef,
  failedRef,
}: CoverPieceViewProps) {
  const t = texts.gigSheet.cover
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const sentence = (provider: string) => {
    if (replies === null) return provider
    return `${provider} ${replies}`
  }
  const isUnavailable = unavailable !== null
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title} />
        <PageBarTop title={title} titleRef={titleRef} back={back} />
        {isUnavailable && (
          <div className={styles.body}>
            <Unavailable failed={unavailable === 'failed'} />
          </div>
        )}
        {!isUnavailable && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onClose()
            }}
          >
            <div className={styles.body}>
              <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                <Notice kind="error">{failedMessage()}</Notice>
              </div>
              <p className={styles.text}>{sentence(provider)}</p>
              <p className={styles.lead}>{t.irreversible}</p>
            </div>
            <PageBarBottom label={texts.pageBar.actions}>
              <Button
                variant="danger"
                type="submit"
                waiting={waiting}
                waitingLabel={t.closing}
              >
                {t.close}
              </Button>
            </PageBarBottom>
          </form>
        )}
      </main>
    </div>
  )
}
