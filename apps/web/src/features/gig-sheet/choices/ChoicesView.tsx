import type { Ref } from 'react'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { Choice } from '../model/choices'
import type { PieceToChoose } from '../model/choices-shown'
import { Option, OptionGroup } from 'ui/option'
import styles from '../views/gig-sheet-page.module.css'
import { Unavailable } from '../views/Unavailable'

interface ChoicesViewProps {
  title: string
  // «Respondes por» and the band, already written.
  answeringFor: string
  pieces: PieceToChoose[]
  back: { href: string; name: string; onGo: () => void }
  // The sheet cannot be shown until it is read.
  unavailable: 'loading' | 'failed' | null
  waiting: boolean
  failed: boolean
  onChoose: (piece: number, choice: Choice) => void
  onSave: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function ChoicesView({
  title,
  answeringFor,
  pieces,
  back,
  unavailable,
  waiting,
  failed,
  onChoose,
  onSave,
  titleRef,
  failedRef,
}: ChoicesViewProps) {
  const t = texts.gigSheet.choices
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const hasNoPieces = pieces.length === 0
  const isUnavailable = unavailable !== null
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={title} />
        <PageBarTop title={title} titleRef={titleRef} back={back} />
        {isUnavailable && (
          <div className={styles.body}>
            <Unavailable failed={unavailable === 'failed'} />
          </div>
        )}
        {!isUnavailable && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onSave()
            }}
          >
            <div className={styles.body}>
              <div className={styles.notice} ref={failedRef} tabIndex={-1}>
                <Notice kind="error">{failedMessage()}</Notice>
              </div>
              <p className={styles.text}>{answeringFor}</p>
              {hasNoPieces && <p className={styles.text}>{t.noPieces}</p>}
              {pieces.map((piece) => (
                <div key={piece.id} className={styles.choice}>
                  <OptionGroup question={piece.name}>
                    <p className={styles.text}>{piece.datum}</p>
                    <Option
                      kind="radio"
                      group={`piece-${String(piece.id)}`}
                      label={t.accepts}
                      checked={piece.chosen === 'accepts_shared'}
                      onChoose={() => {
                        onChoose(piece.id, 'accepts_shared')
                      }}
                    />
                    <Option
                      kind="radio"
                      group={`piece-${String(piece.id)}`}
                      label={t.bringsOwn}
                      checked={piece.chosen === 'brings_own'}
                      onChoose={() => {
                        onChoose(piece.id, 'brings_own')
                      }}
                    />
                  </OptionGroup>
                  {piece.saidBy !== null && (
                    <p className={styles.text}>{piece.saidBy}</p>
                  )}
                </div>
              ))}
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
