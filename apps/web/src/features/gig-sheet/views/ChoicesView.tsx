import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { Choice } from '../model/choices'
import { Option, OptionGroup } from '../ui/Option'
import './gig-sheet-page.css'

export interface PieceToChoose {
  id: number
  name: string
  // Who provides it and what is known of it, already written for the screen.
  datum: string
  // What is chosen: the last thing said, or what the person marked since.
  chosen: Choice | null
  // Who said it and when, already written; `null` when nobody has.
  saidBy: string | null
}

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
  return (
    <div className="gig-sheet-screen">
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={title} titleRef={titleRef} back={back} />
      {unavailable === null ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSave()
          }}
        >
          <div className="gig-sheet-body">
            <div className="gig-sheet-notice" ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failed ? t.failed : undefined}</Notice>
            </div>
            <p className="gig-sheet-text">{answeringFor}</p>
            {pieces.length === 0 ? (
              <p className="gig-sheet-text">{t.noPieces}</p>
            ) : null}
            {pieces.map((piece) => (
              <div key={piece.id} className="gig-sheet-choice">
                <OptionGroup question={piece.name}>
                  <p className="gig-sheet-text">{piece.datum}</p>
                  <Option
                    group={`piece-${String(piece.id)}`}
                    label={t.accepts}
                    checked={piece.chosen === 'accepts_shared'}
                    onChoose={() => {
                      onChoose(piece.id, 'accepts_shared')
                    }}
                  />
                  <Option
                    group={`piece-${String(piece.id)}`}
                    label={t.bringsOwn}
                    checked={piece.chosen === 'brings_own'}
                    onChoose={() => {
                      onChoose(piece.id, 'brings_own')
                    }}
                  />
                </OptionGroup>
                {piece.saidBy === null ? null : (
                  <p className="gig-sheet-text">{piece.saidBy}</p>
                )}
              </div>
            ))}
          </div>
          <PageBarBottom>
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
      ) : (
        <div className="gig-sheet-body">
          {unavailable === 'loading' ? (
            <p className="gig-sheet-text">{texts.gigSheet.open.loading}</p>
          ) : (
            <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
          )}
        </div>
      )}
    </div>
  )
}
