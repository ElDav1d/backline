import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarBottom, PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import type { PieceStatus } from '../model/pieces'
import { ButtonLink } from '../ui/ButtonLink'
import { Link } from 'ui/link'
import { ListRow } from '../ui/ListRow'
import { Check, Dash, Megaphone, Van } from '../ui/Pictograms'
import { StatusLabel } from '../ui/StatusLabel'
import styles from './gig-sheet-page.module.css'

export interface PieceShown {
  id: number
  name: string
  // Who provides it, already written for the screen.
  datum: string
  status: PieceStatus
  // A wanted whose deadline is near.
  tense: boolean
  href: string
}

// What the sheet shows, already written for the screen.
export interface GigSheetShown {
  venue: string
  day: string
  // What is missing, counted; empty when the sheet has no pieces.
  sentence: string
  uncovered: PieceShown[]
  solved: PieceShown[]
  // Where to add a piece, or `null` when the person cannot.
  addHref: string | null
  // The day of the gig, and what each band loads.
  dayHref: string
  loadListHref: string
  // Where a band says what fits it: first, who it is, if nobody said it yet.
  chooseHref: string
}

interface GigSheetViewProps {
  // `null` while it is read or when it could not be.
  sheet: GigSheetShown | null
  loading: boolean
  failed: boolean
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

function label(status: PieceStatus, tense: boolean) {
  const t = texts.gigSheet.pieces.status
  switch (status) {
    case 'unanswered':
      return (
        <StatusLabel level="pending" pictogram={<Dash />} word={t.unanswered} />
      )
    case 'wanted':
      return (
        <StatusLabel
          level={tense ? 'pending' : 'none'}
          pictogram={<Megaphone />}
          word={t.wanted}
        />
      )
    case 'uncovered':
      return (
        <StatusLabel level="pending" pictogram={<Dash />} word={t.uncovered} />
      )
    case 'covered':
      return (
        <StatusLabel level="solved" pictogram={<Check />} word={t.covered} />
      )
    case 'travels':
      return <StatusLabel level="solved" pictogram={<Van />} word={t.travels} />
  }
}

interface PieceListProps {
  id: string
  title: string
  pieces: PieceShown[]
  onGo: (href: string) => void
}

function PieceList({ id, title, pieces, onGo }: PieceListProps) {
  return (
    <div className={styles.section}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      <ul className={styles.rows} aria-labelledby={id}>
        {pieces.map((piece) => (
          <ListRow
            key={piece.id}
            title={piece.name}
            href={piece.href}
            onGo={() => {
              onGo(piece.href)
            }}
            datum={piece.datum}
            label={label(piece.status, piece.tense)}
          />
        ))}
      </ul>
    </div>
  )
}

export function GigSheetView({
  sheet,
  loading,
  failed,
  onTryAgain,
  onGo,
  titleRef,
  failedRef,
}: GigSheetViewProps) {
  const t = texts.gigSheet
  const noPieces =
    sheet !== null && sheet.uncovered.length + sheet.solved.length === 0
  return (
    <div className={styles.screen}>
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={sheet?.venue ?? t.open.title} titleRef={titleRef} />
      <div className={styles.main}>
        <div className={styles.body}>
          <div className={styles.notice} ref={failedRef} tabIndex={-1}>
            <Notice kind="error">{failed ? t.open.failed : undefined}</Notice>
          </div>
          {loading ? <p className={styles.text}>{t.open.loading}</p> : null}
          {failed ? (
            <div className={styles.actions}>
              <Button variant="secondary" onPress={onTryAgain}>
                {t.open.tryAgain}
              </Button>
            </div>
          ) : null}
          {sheet === null ? null : (
            <>
              <div className={styles.section}>
                <p className={styles.lead}>{sheet.day}</p>
                <div className={styles.actions}>
                  <Link
                    href={sheet.dayHref}
                    onGo={() => {
                      onGo(sheet.dayHref)
                    }}
                  >
                    {t.open.toDay}
                  </Link>
                </div>
              </div>
              {noPieces ? (
                <section aria-labelledby="gig-sheet-pieces">
                  <h2 id="gig-sheet-pieces" className={styles.sectionTitle}>
                    {t.pieces.noneTitle}
                  </h2>
                  <p className={styles.text}>{t.pieces.none}</p>
                </section>
              ) : (
                <>
                  <p className={styles.lead}>{sheet.sentence}</p>
                  {sheet.uncovered.length === 0 ? null : (
                    <PieceList
                      id="gig-sheet-uncovered"
                      title={t.pieces.uncoveredSection}
                      pieces={sheet.uncovered}
                      onGo={onGo}
                    />
                  )}
                  {sheet.solved.length === 0 ? null : (
                    <PieceList
                      id="gig-sheet-solved"
                      title={t.pieces.solvedSection}
                      pieces={sheet.solved}
                      onGo={onGo}
                    />
                  )}
                </>
              )}
              {sheet.addHref === null ? null : (
                <div className={styles.actions}>
                  <ButtonLink
                    href={sheet.addHref}
                    onGo={() => {
                      if (sheet.addHref !== null) onGo(sheet.addHref)
                    }}
                  >
                    {t.pieces.add}
                  </ButtonLink>
                </div>
              )}
              <div className={styles.links}>
                <Link
                  href={sheet.loadListHref}
                  onGo={() => {
                    onGo(sheet.loadListHref)
                  }}
                >
                  {t.open.toLoadList}
                </Link>
              </div>
            </>
          )}
        </div>
        {sheet === null ? null : (
          <PageBarBottom label={texts.pageBar.actions}>
            <ButtonLink
              primary
              href={sheet.chooseHref}
              onGo={() => {
                onGo(sheet.chooseHref)
              }}
            >
              {t.choices.action}
            </ButtonLink>
          </PageBarBottom>
        )}
      </div>
    </div>
  )
}
