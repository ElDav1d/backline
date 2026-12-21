import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { TextField } from 'ui/text-field'
import { ButtonLink } from '../ui/ButtonLink'
import { Select } from '../ui/Select'
import styles from './gig-sheet-page.module.css'

interface PieceViewProps {
  title: string
  name: string
  specs: string
  who: string
  whoOptions: { value: string; label: string }[]
  // Whoever asks may not change who provides the piece: the API would refuse.
  whoDisabled: boolean
  // Where to publish a wanted for it, or `null` when the piece cannot be asked
  // for. It waits for what is written to be saved.
  search: { href: string; unsaved: boolean; onGo: () => void } | null
  // Where to read the wanted that asks for it, when whoever organizes may.
  wanted: { visible: boolean; href: string; onGo: () => void }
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
  whoDisabled,
  search,
  wanted,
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
              disabled={whoDisabled}
            />
            {search === null ? null : (
              <div className={styles.section}>
                <p id="piece-search" className={styles.text}>
                  {search.unsaved ? t.saveFirst : t.searchOutside}
                </p>
                <div className={styles.actions}>
                  <ButtonLink
                    href={search.href}
                    disabled={search.unsaved}
                    describedBy="piece-search"
                    onGo={search.onGo}
                  >
                    {t.publishWanted}
                  </ButtonLink>
                </div>
              </div>
            )}
            {wanted.visible && (
              <div className={styles.actions}>
                <ButtonLink href={wanted.href} onGo={wanted.onGo}>
                  {texts.gigSheet.wanted.see}
                </ButtonLink>
              </div>
            )}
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
