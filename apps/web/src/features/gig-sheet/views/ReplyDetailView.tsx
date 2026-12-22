import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { ReplyShown } from '../model/wanted-shown'
import { ButtonLink } from '../ui/ButtonLink'
import { Datum } from '../ui/Datum'
import { Clock, Megaphone } from '../ui/Pictograms'
import styles from './gig-sheet-page.module.css'

interface ReplyDetailViewProps {
  title: string
  back: { href: string; name: string }
  // `null` until the sheet and the replies are read.
  reply: ReplyShown | null
  // The reply cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  // Whoever organizes has just withdrawn the choice of this reply.
  withdrawn: boolean
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// The notice on top, by where the reply stands. Failing to choose goes in the
// notice that is always in the page.
function StandingNotice({
  reply,
  withdrawn,
}: {
  reply: ReplyShown
  withdrawn: boolean
}) {
  const t = texts.gigSheet.replyDetail
  if (reply.standing === 'expired') {
    return (
      <div className={styles.notice}>
        <Notice kind="tension" pictogram={<Clock />}>
          {t.expired}
        </Notice>
      </div>
    )
  }
  if (reply.standing === 'declined') {
    return (
      <div className={styles.notice}>
        <Notice kind="tension" pictogram={<Megaphone />}>
          {t.declined}
        </Notice>
      </div>
    )
  }
  if (reply.standing === 'chosen') {
    return (
      <div className={styles.notice}>
        <Notice kind="info">{t.chosen}</Notice>
      </div>
    )
  }
  if (!withdrawn) return null
  return (
    <div className={styles.notice}>
      <Notice kind="info">{t.withdrawn}</Notice>
    </div>
  )
}

function Read({
  reply,
  onGo,
}: {
  reply: ReplyShown
  onGo: (href: string) => void
}) {
  const t = texts.gigSheet.replyDetail
  return (
    <>
      <dl className={styles.data}>
        <Datum label={t.asks} value={reply.price} />
      </dl>
      <section className={styles.section} aria-labelledby="reply-piece">
        <h2 id="reply-piece" className={styles.sectionTitle}>
          {t.theirPiece}
        </h2>
        {reply.specs !== null && <p className={styles.text}>{reply.specs}</p>}
        {reply.vouched && <p className={styles.text}>{t.vouched}</p>}
      </section>
      {reply.canWithdraw && (
        <div className={styles.actions}>
          <ButtonLink
            href={reply.withdrawHref}
            onGo={() => {
              onGo(reply.withdrawHref)
            }}
          >
            {t.withdraw}
          </ButtonLink>
        </div>
      )}
    </>
  )
}

// The notice is always in the page, empty, and gets its text when it fails: a
// screen reader only says what arrives in a region that was already there.
function failedText(
  unavailable: ReplyDetailViewProps['unavailable'],
): string | undefined {
  if (unavailable === 'failed') return texts.gigSheet.open.failed
  return undefined
}

// The reply of a wanted, read by whoever organizes, with where its choice
// stands: the screen of contract-photo/reply-detail/reply-detail.md. Choosing
// it waits for the page that opens the link of the email it sends.
export function ReplyDetailView({
  title,
  back,
  reply,
  unavailable,
  withdrawn,
  onTryAgain,
  onGo,
  titleRef,
}: ReplyDetailViewProps) {
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop
        title={title}
        titleRef={titleRef}
        back={{
          ...back,
          onGo: () => {
            onGo(back.href)
          },
        }}
      />
      <div className={styles.body}>
        {unavailable === 'loading' && (
          <p className={styles.text}>{texts.gigSheet.open.loading}</p>
        )}
        <div className={styles.notice}>
          <Notice kind="error">{failedText(unavailable)}</Notice>
        </div>
        {unavailable === 'failed' && (
          <div className={styles.actions}>
            <Button variant="secondary" onPress={onTryAgain}>
              {texts.gigSheet.open.tryAgain}
            </Button>
          </div>
        )}
        {reply !== null && (
          <StandingNotice reply={reply} withdrawn={withdrawn} />
        )}
        {reply !== null && <Read reply={reply} onGo={onGo} />}
      </div>
    </div>
  )
}
