import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { ListRow } from '../ui/ListRow'
import { Check, Van } from '../ui/Pictograms'
import { Select } from '../ui/Select'
import { StatusLabel } from '../ui/StatusLabel'
import styles from './gig-sheet-page.module.css'

export interface LoadedRowShown {
  id: number
  name: string
  // How the piece reaches the band, already written for the screen.
  datum: string
}

// What the load list shows, already written for the screen.
export interface LoadListShown {
  // The band whose list it is, and the ones of the lineup.
  band: string
  bands: { value: string; label: string }[]
  carry: LoadedRowShown[]
  dontCarry: LoadedRowShown[]
  // The sentence that says nothing falls to the band; `null` when something
  // is left unsolved and it would not be true.
  nothing: string | null
  // The sheet has no pieces at all.
  noPieces: boolean
}

interface LoadListViewProps {
  // `null` while it is read or when it could not be.
  list: LoadListShown | null
  loading: boolean
  failed: boolean
  back: { href: string; name: string; onGo: () => void }
  onChooseBand: (band: string) => void
  onTryAgain: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

interface RowsProps {
  id: string
  title: string
  rows: LoadedRowShown[]
  // What is said when there are no rows.
  empty?: string
  label: 'carry' | 'dontCarry'
}

function Rows({ id, title, rows, empty, label }: RowsProps) {
  const t = texts.gigSheet.pieces.status
  const rowLabel = () => {
    if (label === 'carry') {
      return <StatusLabel level="solved" pictogram={<Van />} word={t.travels} />
    }
    return <StatusLabel level="solved" pictogram={<Check />} word={t.covered} />
  }
  const body = () => {
    if (rows.length === 0) return <p className={styles.text}>{empty}</p>
    return (
      <ul className={styles.rows} aria-labelledby={id}>
        {rows.map((row) => (
          <ListRow
            key={row.id}
            title={row.name}
            datum={row.datum}
            label={rowLabel()}
          />
        ))}
      </ul>
    )
  }
  return (
    <div className={styles.section}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      {body()}
    </div>
  )
}

export function LoadListView({
  list,
  loading,
  failed,
  back,
  onChooseBand,
  onTryAgain,
  titleRef,
  failedRef,
}: LoadListViewProps) {
  const t = texts.gigSheet.loadList
  const failedMessage = () => {
    if (!failed) return undefined
    return t.failed
  }
  const lists = (shown: LoadListShown) => {
    if (shown.noPieces) return <p className={styles.text}>{t.noPieces}</p>
    const hasCarry = shown.carry.length > 0 || shown.nothing !== null
    const hasDontCarry = shown.dontCarry.length > 0
    return (
      <>
        {hasCarry && (
          <Rows
            id="load-list-carry"
            title={t.carry}
            rows={shown.carry}
            empty={shown.nothing ?? undefined}
            label="carry"
          />
        )}
        {hasDontCarry && (
          <Rows
            id="load-list-dont-carry"
            title={t.dontCarry}
            rows={shown.dontCarry}
            label="dontCarry"
          />
        )}
      </>
    )
  }
  const listBody = (shown: LoadListShown | null) => {
    if (shown === null) return null
    return (
      <>
        <Select
          label={t.band}
          value={shown.band}
          onChange={onChooseBand}
          options={shown.bands}
        />
        {/* The lists change when the band does: a screen reader says it. */}
        <div className={styles.lists} aria-live="polite">
          {lists(shown)}
        </div>
      </>
    )
  }
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={t.title} titleRef={titleRef} back={back} />
      <div className={styles.body}>
        <div className={styles.notice} ref={failedRef} tabIndex={-1}>
          <Notice kind="error">{failedMessage()}</Notice>
        </div>
        {loading && (
          <p className={styles.text}>{texts.gigSheet.open.loading}</p>
        )}
        {failed && (
          <div className={styles.actions}>
            <Button variant="secondary" onPress={onTryAgain}>
              {t.tryAgain}
            </Button>
          </div>
        )}
        {listBody(list)}
      </div>
    </div>
  )
}
