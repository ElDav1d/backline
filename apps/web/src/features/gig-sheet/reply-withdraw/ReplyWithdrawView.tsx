import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { ReplyShown } from '../model/wanted-shown'
import { Unavailable } from '../views/Unavailable'
import styles from '../views/gig-sheet-page.module.css'

interface ReplyWithdrawViewProps {
  back: { href: string; name: string; onGo: () => void }
  // `null` until the sheet and the replies are read.
  reply: ReplyShown | null
  // The reply cannot be asked about until it is read.
  unavailable: 'loading' | 'failed' | null
  onTryAgain: () => void
  waiting: boolean
  failed: boolean
  onWithdraw: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

// The notice is always in the page, empty, and gets its text when it fails: a
// screen reader only says what arrives in a region that was already there.
function failedText(
  unavailable: ReplyWithdrawViewProps['unavailable'],
  withdrawFailed: boolean,
): string | undefined {
  if (unavailable === 'failed') return texts.gigSheet.open.failed
  if (withdrawFailed) return texts.gigSheet.replyWithdraw.failed
  return undefined
}

// Confirms that the choice of a reply is withdrawn, which emails whoever was
// chosen: the screen of contract-photo/reply-withdraw/reply-withdraw.md.
export function ReplyWithdrawView({
  back,
  reply,
  unavailable,
  onTryAgain,
  waiting,
  failed,
  onWithdraw,
  titleRef,
  failedRef,
}: ReplyWithdrawViewProps) {
  const t = texts.gigSheet.replyWithdraw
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
            {unavailable === 'loading' && <Unavailable failed={false} />}
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failedText(unavailable, failed)}</Notice>
            </div>
            {unavailable === 'failed' && (
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onTryAgain}>
                  {texts.gigSheet.open.tryAgain}
                </Button>
              </div>
            )}
            {reply !== null && (
              <p className={styles.text}>{t.consequence(reply.piece)}</p>
            )}
          </div>
          {reply !== null && (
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
          )}
        </div>
      </form>
    </div>
  )
}
