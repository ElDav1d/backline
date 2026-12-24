import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { ReplyShown } from '../model/wanted-shown'
import styles from '../views/gig-sheet-page.module.css'
import { Unavailable } from '../views/Unavailable'
import { ReplyWithdrawForm } from './ReplyWithdrawForm'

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
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={texts.gigSheet.replyWithdraw.title} />
        <PageBarTop
          title={texts.gigSheet.replyWithdraw.title}
          titleRef={titleRef}
          back={back}
        />
        {unavailable !== null && (
          <div className={styles.body}>
            <Unavailable
              failed={unavailable === 'failed'}
              onTryAgain={onTryAgain}
            />
          </div>
        )}
        {reply !== null && (
          <ReplyWithdrawForm
            piece={reply.piece}
            waiting={waiting}
            failed={failed}
            onWithdraw={onWithdraw}
            failedRef={failedRef}
          />
        )}
      </main>
    </div>
  )
}
