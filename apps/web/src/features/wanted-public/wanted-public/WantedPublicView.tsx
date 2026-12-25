import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PRIVACY_PATH } from '@/shared/privacy/privacy-path'
import { Link } from 'ui/link'
import { PageBarBottom } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { ButtonLink } from '../ui/ButtonLink'
import { ClosedNotice } from '../ui/ClosedNotice'
import { Datum } from 'ui/datum'
import { CheckDisc, Clock, Dash } from 'ui/pictograms'
import type { ClosedState, OpenShown } from '../model/wanted-page'
import styles from './wanted-public.module.css'

interface WantedPublicViewProps {
  // The wanted, while it admits replies.
  open: OpenShown | null
  // Why it no longer does, when it does not.
  closed: ClosedState | null
  titleRef: Ref<HTMLHeadingElement>
}

const CLOSED = {
  'closed-deal': {
    text: texts.wantedPublic.closedDeal,
    pictogram: <CheckDisc />,
  },
  'closed-expired': {
    text: texts.wantedPublic.closedExpired,
    pictogram: <Clock />,
  },
  'closed-withdrawn': {
    text: texts.wantedPublic.closedWithdrawn,
    pictogram: <Dash />,
  },
}

// The page that anyone with the link reads, without identifying themselves.
// It is the screen of contract-photo/wanted-public/wanted-public.md.
export function WantedPublicView({
  open,
  closed,
  titleRef,
}: WantedPublicViewProps) {
  const t = texts.wantedPublic
  const header = (
    <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
  )
  if (open === null) {
    const notice = CLOSED[closed ?? 'closed-expired']
    return (
      <div className={styles.screen}>
        <TabTitle />
        {header}
        <main className={styles.landmark}>
          <div className={styles.body}>
            <ClosedNotice pictogram={notice.pictogram} titleRef={titleRef}>
              {notice.text}
            </ClosedNotice>
            <div className={styles.foot}>
              <Link href={PRIVACY_PATH}>{texts.privacy.link}</Link>
            </div>
          </div>
        </main>
      </div>
    )
  }
  return (
    <div className={styles.screen}>
      {header}
      <main className={styles.landmark}>
        <div className={styles.body}>
          <h1 className={styles.title} ref={titleRef} tabIndex={-1}>
            <span className={styles.label}>{t.wanted}</span>{' '}
            <span className={styles.piece}>{open.piece}</span>
          </h1>
          <div className={styles.where}>
            {open.city !== null && <p className={styles.city}>{open.city}</p>}
            <p className={styles.day}>{open.dayAndVenue}</p>
          </div>
          <dl className={styles.data}>
            {open.specs !== null && (
              <Datum label={t.specs} value={open.specs} />
            )}
            <Datum label={t.deadline} value={open.deadline} />
          </dl>
          <p className={styles.text}>{t.whatToDo}</p>
          <div className={styles.foot}>
            <Link href={PRIVACY_PATH}>{texts.privacy.link}</Link>
          </div>
        </div>
        <PageBarBottom label={texts.pageBar.actions}>
          <ButtonLink href={open.replyHref}>{t.reply}</ButtonLink>
        </PageBarBottom>
      </main>
    </div>
  )
}
