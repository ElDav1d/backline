import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import styles from '../views/gig-sheet-page.module.css'

interface ReplyWithdrawViewProps {
  back: { href: string; name: string; onGo: () => void }
  // The piece that is asked for, as it is written after «su».
  piece: string
  waiting: boolean
  failed: boolean
  onWithdraw: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// Confirms that the choice of a reply is withdrawn, which emails whoever was
// chosen: the screen of contract-photo/reply-withdraw/reply-withdraw.md.
export function ReplyWithdrawView({
  back,
  piece,
  waiting,
  failed,
  onWithdraw,
  titleRef,
  failedRef,
}: ReplyWithdrawViewProps) {
  const t = texts.gigSheet.replyWithdraw
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} back={back} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onWithdraw()
        }}
      >
        <div className={styles.main}>
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedMessage()}</Notice>
            </div>
            <p className={styles.text}>{t.consequence(piece)}</p>
          </div>
          <PageBarBottom label={texts.pageBar.actions}>
            <Button
              variant="primary"
              type="submit"
              waiting={waiting}
              waitingLabel={t.withdrawing}
            >
              {t.withdraw}
            </Button>
          </PageBarBottom>
        </div>
      </form>
    </div>
  )
}
