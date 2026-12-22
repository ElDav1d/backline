import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { ReplyShown } from '../model/wanted-shown'
import { Datum } from 'ui/datum'
import { Clock } from 'ui/pictograms'
import styles from '../views/gig-sheet-page.module.css'

interface ReplyDetailViewProps {
  title: string
  back: { href: string; name: string }
  // `null` until the sheet and the replies are read.
  reply: ReplyShown | null
  // The reply cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

function Read({ reply }: { reply: ReplyShown }) {
  const t = texts.gigSheet.replyDetail
  return (
    <>
      {reply.expired && (
        <div className={styles.notice}>
          <Notice kind="tension" pictogram={<Clock />}>
            {t.expired}
          </Notice>
        </div>
      )}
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

// The reply of a wanted, read by whoever organizes. Choosing it is not here.
export function ReplyDetailView({
  title,
  back,
  reply,
  unavailable,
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
        {reply !== null && <Read reply={reply} />}
      </div>
    </div>
  )
}
