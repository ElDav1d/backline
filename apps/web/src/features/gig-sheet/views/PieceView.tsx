import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { Select } from '../ui/Select'
import styles from './gig-sheet-page.module.css'

interface PieceViewProps {
  title: string
  name: string
  specs: string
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
    <div className={styles.screen}>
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
          <div className={styles.body}>
            <div className={styles.notice} ref={failedRef} tabIndex={-1}>
              <Notice kind="error">{failed ? t.failed : undefined}</Notice>
            </div>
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
            <Select
              label={t.who}
              value={who}
              onChange={onWhoChange}
              options={whoOptions}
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
      ) : (
        <div className={styles.body}>
          {unavailable === 'loading' ? (
            <p className={styles.text}>{texts.gigSheet.open.loading}</p>
          ) : (
            <Notice kind="error">{texts.gigSheet.open.failed}</Notice>
          )}
        </div>
      )}
    </div>
  )
}
