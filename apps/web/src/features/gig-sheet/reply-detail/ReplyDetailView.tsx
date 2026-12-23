import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { ReplyShown } from '../model/wanted-shown'
import { Datum } from 'ui/datum'
import { Check, Clock } from 'ui/pictograms'
import { ButtonLink } from '../ui/ButtonLink'
import { Megaphone } from '../ui/Pictograms'
import styles from '../views/gig-sheet-page.module.css'

interface ReplyDetailViewProps {
  title: string
  // Where the wanted of the reply is, to go back to it.
  ofWanted: string
  // `null` until the sheet, the replies and the session are read.
  reply: ReplyShown | null
  // In whose name choosing accepts the deal; `null` when it cannot be chosen.
  youAccept: string | null
  // The reply cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  // Whoever organizes has just withdrawn the choice of this reply.
  withdrawn: boolean
  // Choosing it is under way, or has just failed.
  waiting: boolean
  chooseFailed: boolean
  onChoose: () => void
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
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
        <Notice kind="info" pictogram={<Check />}>
          {t.chosen}
        </Notice>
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
  youAccept,
  onGo,
}: {
  reply: ReplyShown
  youAccept: string | null
  onGo: (href: string) => void
}) {
  const t = texts.gigSheet.replyDetail
  const otherChosen = reply.canChoose && reply.standing === 'open-other-chosen'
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
      {reply.canChoose && (
        <p className={styles.text}>{t.whatHappens(reply.whoToCall)}</p>
      )}
      {youAccept !== null && <p className={styles.lead}>{youAccept}</p>}
      {otherChosen && <p className={styles.text}>{t.otherChosen}</p>}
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
  chooseFailed: boolean,
): string | undefined {
  if (unavailable === 'failed') return texts.gigSheet.open.failed
  if (chooseFailed) return texts.gigSheet.replyDetail.failed
  return undefined
}

// The reply of a wanted, read by whoever organizes, who chooses it here: the
// screen of contract-photo/reply-detail/reply-detail.md.
export function ReplyDetailView({
  title,
  ofWanted,
  reply,
  youAccept,
  unavailable,
  withdrawn,
  waiting,
  chooseFailed,
  onChoose,
  onTryAgain,
  onGo,
  titleRef,
  failedRef,
}: ReplyDetailViewProps) {
  const t = texts.gigSheet.replyDetail
  // Until the reply is read, and its session when it can be chosen, nothing of
  // it is drawn.
  const readable = () => {
    if (unavailable !== null) return null
    return reply
  }
  const toRead = readable()
  const canChoose = toRead !== null && toRead.canChoose
  // Until the reply is read, back goes to the wanted, which the sheet names.
  const back = () => {
    if (reply === null)
      return { href: ofWanted, name: texts.gigSheet.open.title }
    return reply.back
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop
        title={title}
        titleRef={titleRef}
        back={{
          ...back(),
          onGo: () => {
            onGo(back().href)
          },
        }}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onChoose()
        }}
      >
        <div className={styles.main}>
          <div className={styles.body}>
            {unavailable === 'loading' && (
              <p className={styles.text}>{texts.gigSheet.open.loading}</p>
            )}
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">
                {failedText(unavailable, chooseFailed)}
              </Notice>
            </div>
            {unavailable === 'failed' && (
              <div className={styles.actions}>
                <Button variant="secondary" onPress={onTryAgain}>
                  {texts.gigSheet.open.tryAgain}
                </Button>
              </div>
            )}
            {toRead !== null && (
              <StandingNotice reply={toRead} withdrawn={withdrawn} />
            )}
            {toRead !== null && (
              <Read reply={toRead} youAccept={youAccept} onGo={onGo} />
            )}
          </div>
          {canChoose && (
            <PageBarBottom label={texts.pageBar.actions}>
              <Button
                variant="primary"
                type="submit"
                waiting={waiting}
                waitingLabel={t.choosing}
              >
                {t.choose}
              </Button>
            </PageBarBottom>
          )}
        </div>
      </form>
    </div>
  )
}
