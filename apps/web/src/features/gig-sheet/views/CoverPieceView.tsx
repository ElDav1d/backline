import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import styles from './gig-sheet-page.module.css'

interface CoverPieceViewProps {
  // Who provides the piece, already written: «La pone Band A.»
  provider: string | null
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

// Confirms that the piece is covered and its wanted closes. It is the screen of
// contract-photo/wanted-close/wanted-close.md in its `covered` state.
export function CoverPieceView({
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
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} back={back} />
      {unavailable === null && provider !== null ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onClose()
          }}
        >
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failed ? t.failed : undefined}</Notice>
            </div>
            <p className={styles.text}>
              {replies === null ? provider : `${provider} ${replies}`}
            </p>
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
      ) : (
        <div className={styles.body}>
          {unavailable === 'failed' ? (
            <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
          ) : (
            <p className={styles.text}>{texts.gigSheet.open.loading}</p>
          )}
        </div>
      )}
    </div>
  )
}
