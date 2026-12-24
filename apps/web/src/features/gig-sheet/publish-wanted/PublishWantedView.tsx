import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { PlanBKind, WantedProblems } from '../model/wanted-form'
import { WantedTerms } from '../views/WantedTerms'
import styles from '../views/gig-sheet-page.module.css'
import { Unavailable } from '../views/Unavailable'

// What the sheet already knows of the piece, shown and not asked again.
export interface WantedPieceShown {
  name: string
  specs: string | null
  // The day, the venue and the city, already written for the screen.
  where: string
}

interface PublishWantedViewProps {
  piece: WantedPieceShown | null
  back: { href: string; name: string; onGo: () => void }
  // The sheet cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  deadline: string
  planB: PlanBKind | null
  who: string
  whoOptions: { value: string; label: string }[]
  playedWith: string
  // What is wrong, once the person tried to publish.
  problems: WantedProblems | null
  waiting: boolean
  failed: boolean
  onDeadlineChange: (deadline: string) => void
  onPlanBChange: (planB: PlanBKind) => void
  onWhoChange: (who: string) => void
  onPlayedWithChange: (playedWith: string) => void
  onPublish: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  deadlineRef: Ref<HTMLInputElement>
  planBRef: Ref<HTMLInputElement>
  whoRef: Ref<HTMLSelectElement>
  playedWithRef: Ref<HTMLInputElement>
}

export function PublishWantedView({
  piece,
  back,
  unavailable,
  deadline,
  planB,
  who,
  whoOptions,
  playedWith,
  problems,
  waiting,
  failed,
  onDeadlineChange,
  onPlanBChange,
  onWhoChange,
  onPlayedWithChange,
  onPublish,
  titleRef,
  failedRef,
  deadlineRef,
  planBRef,
  whoRef,
  playedWithRef,
}: PublishWantedViewProps) {
  const t = texts.gigSheet.publish
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const readPiece = () => {
    if (unavailable !== null) return null
    return piece
  }
  const shownPiece = readPiece()
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} back={back} />
        {shownPiece === null && (
          <div className={styles.body}>
            <Unavailable failed={unavailable === 'failed'} />
          </div>
        )}
        {shownPiece !== null && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onPublish()
            }}
          >
            <div className={styles.body}>
              <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                <Notice kind="error">{failedMessage()}</Notice>
              </div>
              <section className={styles.section} aria-labelledby="wanted-what">
                <h2 id="wanted-what" className={styles.sectionTitle}>
                  {t.whatSection}
                </h2>
                <p className={styles.lead}>{shownPiece.name}</p>
                {shownPiece.specs !== null && (
                  <p className={styles.text}>{shownPiece.specs}</p>
                )}
                <p className={styles.text}>{shownPiece.where}</p>
                <p className={styles.text}>{t.whoSees}</p>
              </section>
              <WantedTerms
                deadline={deadline}
                planB={planB}
                who={who}
                whoOptions={whoOptions}
                playedWith={playedWith}
                problems={problems}
                onDeadlineChange={onDeadlineChange}
                onPlanBChange={onPlanBChange}
                onWhoChange={onWhoChange}
                onPlayedWithChange={onPlayedWithChange}
                deadlineRef={deadlineRef}
                planBRef={planBRef}
                whoRef={whoRef}
                playedWithRef={playedWithRef}
              />
            </div>
            <PageBarBottom label={texts.pageBar.actions}>
              <Button
                variant="primary"
                type="submit"
                waiting={waiting}
                waitingLabel={t.publishing}
              >
                {t.publish}
              </Button>
            </PageBarBottom>
          </form>
        )}
      </main>
    </div>
  )
}
