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
import editStyles from './edit-wanted.module.css'
import { Unavailable } from '../views/Unavailable'

interface WantedEditViewProps {
  back: { href: string; name: string; onGo: () => void }
  // The wanted cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  deadline: string
  planB: PlanBKind | null
  who: string
  whoOptions: { value: string; label: string }[]
  playedWith: string
  // What is wrong, once the person tried to save.
  problems: WantedProblems | null
  waiting: boolean
  failed: boolean
  onDeadlineChange: (deadline: string) => void
  onPlanBChange: (planB: PlanBKind) => void
  onWhoChange: (who: string) => void
  onPlayedWithChange: (playedWith: string) => void
  onSave: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  deadlineRef: Ref<HTMLInputElement>
  planBRef: Ref<HTMLInputElement>
  whoRef: Ref<HTMLSelectElement>
  playedWithRef: Ref<HTMLInputElement>
}

export function WantedEditView({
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
  onSave,
  titleRef,
  failedRef,
  deadlineRef,
  planBRef,
  whoRef,
  playedWithRef,
}: WantedEditViewProps) {
  const t = texts.gigSheet.wantedEdit
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop title={t.title} titleRef={titleRef} back={back} />
        {unavailable !== null && (
          <div className={styles.body}>
            <Unavailable failed={unavailable === 'failed'} />
          </div>
        )}
        {unavailable === null && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onSave()
            }}
          >
            <div className={editStyles.body}>
              <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                <Notice kind="error">{failedMessage()}</Notice>
              </div>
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
                waitingLabel={t.saving}
              >
                {t.save}
              </Button>
            </PageBarBottom>
          </form>
        )}
      </main>
    </div>
  )
}
