import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { Select } from '../ui/Select'
import './gig-sheet-page.css'

interface PieceViewProps {
  // What the piece is called, and what is known of it: written in the form
  // for a new piece, shown as text for one the sheet already has, whose name
  // and specs cannot be changed.
  title: string
  name: string
  specs: string
  isNew: boolean
  who: string
  whoOptions: { value: string; label: string }[]
  back: { href: string; name: string; onGo: () => void }
  // A piece the sheet has cannot be shown until the sheet is read.
  unavailable: 'loading' | 'failed' | null
  nameMissing: boolean
  waiting: boolean
  failed: boolean
  onNameChange: (name: string) => void
  onSpecsChange: (specs: string) => void
  onWhoChange: (who: string) => void
  onSave: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
  nameRef: Ref<HTMLInputElement>
}

export function PieceView({
  title,
  name,
  specs,
  isNew,
  who,
  whoOptions,
  back,
  unavailable,
  nameMissing,
  waiting,
  failed,
  onNameChange,
  onSpecsChange,
  onWhoChange,
  onSave,
  titleRef,
  failedRef,
  nameRef,
}: PieceViewProps) {
  const t = texts.gigSheet.piece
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
            {isNew ? (
              <>
                <TextField
                  label={t.name}
                  placeholder={t.nameExample}
                  value={name}
                  onChange={onNameChange}
                  error={nameMissing ? t.nameError : undefined}
                  ref={nameRef}
                />
                <TextField
                  label={t.specs}
                  placeholder={t.specsExample}
                  value={specs}
                  onChange={onSpecsChange}
                />
              </>
            ) : specs === '' ? null : (
              <p className="gig-sheet-text">{specs}</p>
            )}
            <Select
              label={t.who}
              value={who}
              onChange={onWhoChange}
              options={whoOptions}
            />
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
