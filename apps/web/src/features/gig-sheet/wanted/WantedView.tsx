import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { Link } from 'ui/link'
import { PageHeader } from 'ui/page-header'
import type { WantedShown } from '../model/wanted-shown'
import { ButtonLink } from '../ui/ButtonLink'
import { ListRow } from '../ui/ListRow'
import { Check, Clock, Dash } from 'ui/pictograms'
import { Megaphone } from '../ui/Pictograms'
import { StatusLabel } from 'ui/status-label'
import { WantedMessage } from './WantedMessage'
import styles from '../views/gig-sheet-page.module.css'

interface WantedViewProps {
  title: string
  back: { href: string; name: string }
  // `null` until the sheet and the replies are read.
  wanted: WantedShown | null
  // The wanted cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  // Closing it failed, in the screen that confirms it.
  closeFailed: boolean
  // The link was copied: on a computer, or if the device has no share menu.
  copied: boolean
  onShare: () => void
  // The message to send by hand was copied, in the same cases.
  messageCopied: boolean
  onShareMessage: () => void
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

function ChosenLabel() {
  return (
    <StatusLabel
      level="pending"
      pictogram={<Check />}
      word={texts.gigSheet.wanted.chosenLabel}
    />
  )
}

function State({ wanted }: { wanted: WantedShown }) {
  const t = texts.gigSheet
  if (!wanted.expired) {
    return (
      <StatusLabel
        level="pending"
        pictogram={<Megaphone />}
        word={t.pieces.status.wanted}
      />
    )
  }
  return (
    <StatusLabel
      level="urgent"
      pictogram={<Dash />}
      word={t.pieces.status.unanswered}
    />
  )
}

// What takes the place of the label once it expired with replies.
function ExpiredNotice() {
  return (
    <div className={styles.notice}>
      <Notice kind="tension" pictogram={<Clock />}>
        {texts.gigSheet.wanted.expired}
      </Notice>
    </div>
  )
}

interface ShareProps {
  // «Compartir el enlace» is the main action while nobody has replied.
  primary: boolean
  copied: boolean
  onShare: () => void
}

function Share({ primary, copied, onShare }: ShareProps) {
  const t = texts.gigSheet.wanted
  return (
    <section className={styles.section} aria-labelledby="wanted-share">
      <h2 id="wanted-share" className={styles.sectionTitle}>
        {t.shareTitle}
      </h2>
      <p className={styles.text}>{t.shareText}</p>
      <div className={styles.actions}>
        {primary && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onShare()
            }}
          >
            <Button
              variant="primary"
              type="submit"
              waiting={false}
              waitingLabel=""
            >
              {t.share}
            </Button>
          </form>
        )}
        {!primary && (
          <Button variant="secondary" onPress={onShare}>
            {t.share}
          </Button>
        )}
      </div>
      <p className={styles.text} role="status">
        {copied && t.copied}
      </p>
    </section>
  )
}

interface RepliesProps {
  wanted: WantedShown
  onGo: (href: string) => void
}

function Replies({ wanted, onGo }: RepliesProps) {
  const t = texts.gigSheet.wanted
  const nobody = wanted.replies.length === 0
  // Once it expired, nobody replying leaves nothing to read.
  if (wanted.expired && nobody) return null
  return (
    <section className={styles.section} aria-labelledby="wanted-replies">
      <h2 id="wanted-replies" className={styles.sectionTitle}>
        {wanted.repliesTitle}
      </h2>
      {nobody && (
        <div className={styles.notice}>
          <Notice kind="tension" pictogram={<Clock />}>
            {t.nobodyReplied}
          </Notice>
        </div>
      )}
      {wanted.expired && !nobody && (
        <p className={styles.text}>{t.noMoreChoosing}</p>
      )}
      {!nobody && (
        <ul className={styles.rows} aria-labelledby="wanted-replies">
          {wanted.replies.map((reply) => (
            <ListRow
              key={reply.id}
              title={reply.title}
              href={reply.href}
              onGo={() => {
                onGo(reply.href)
              }}
              datum={reply.datum}
              label={reply.chosen && <ChosenLabel />}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function Expired({ wanted, onGo }: RepliesProps) {
  const t = texts.gigSheet.wanted
  if (!wanted.canPublishAgain) return null
  return (
    <section className={styles.section}>
      <p className={styles.text}>{t.margin}</p>
      <div className={styles.actions}>
        <ButtonLink
          href={wanted.publishAgainHref}
          onGo={() => {
            onGo(wanted.publishAgainHref)
          }}
        >
          {t.publishAnother}
        </ButtonLink>
      </div>
    </section>
  )
}

function Shown({
  wanted,
  copied,
  onShare,
  messageCopied,
  onShareMessage,
  onGo,
}: ShownProps) {
  const t = texts.gigSheet.wanted
  const expiredWithReplies = wanted.expired && wanted.replies.length > 0
  return (
    <>
      {expiredWithReplies && <ExpiredNotice />}
      <div className={styles.section}>
        {!expiredWithReplies && <State wanted={wanted} />}
        <p className={styles.lead}>{wanted.deadline}</p>
        {wanted.planB !== null && <p className={styles.text}>{wanted.planB}</p>}
        {wanted.canEdit && (
          <div className={styles.links}>
            <Link
              href={wanted.editHref}
              onGo={() => {
                onGo(wanted.editHref)
              }}
            >
              {t.edit}
            </Link>
          </div>
        )}
      </div>
      {wanted.message !== null && (
        <WantedMessage
          message={wanted.message}
          copied={messageCopied}
          onShare={onShareMessage}
        />
      )}
      {wanted.expired && <Expired wanted={wanted} onGo={onGo} />}
      {!wanted.expired && (
        <Share
          primary={wanted.replies.length === 0}
          copied={copied}
          onShare={onShare}
        />
      )}
      <Replies wanted={wanted} onGo={onGo} />
      {wanted.canClose && (
        <div className={styles.actions}>
          <ButtonLink
            href={wanted.closeHref}
            onGo={() => {
              onGo(wanted.closeHref)
            }}
          >
            {t.close}
          </ButtonLink>
        </div>
      )}
    </>
  )
}

interface ShownProps {
  wanted: WantedShown
  copied: boolean
  onShare: () => void
  messageCopied: boolean
  onShareMessage: () => void
  onGo: (href: string) => void
}

// The notice on top: what could not be done, which takes the focus.
function problemOf(
  unavailable: WantedViewProps['unavailable'],
  closeFailed: boolean,
): string | undefined {
  const t = texts.gigSheet.wanted
  if (unavailable === 'failed') return t.failed
  if (closeFailed) return t.closeFailed
  return undefined
}

export function WantedView({
  title,
  back,
  wanted,
  unavailable,
  closeFailed,
  copied,
  onShare,
  messageCopied,
  onShareMessage,
  onTryAgain,
  onGo,
  titleRef,
  failedRef,
}: WantedViewProps) {
  const t = texts.gigSheet.wanted
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title} />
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
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{problemOf(unavailable, closeFailed)}</Notice>
          </div>
          {unavailable === 'loading' && (
            <p className={styles.text}>{texts.gigSheet.open.loading}</p>
          )}
          {unavailable === 'failed' && (
            <div className={styles.actions}>
              <Button variant="secondary" onPress={onTryAgain}>
                {t.tryAgain}
              </Button>
            </div>
          )}
          {wanted !== null && (
            <Shown
              wanted={wanted}
              copied={copied}
              onShare={onShare}
              messageCopied={messageCopied}
              onShareMessage={onShareMessage}
              onGo={onGo}
            />
          )}
        </div>
      </main>
    </div>
  )
}
