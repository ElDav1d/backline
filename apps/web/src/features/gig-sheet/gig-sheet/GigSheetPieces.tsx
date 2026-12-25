import { texts } from '@/shared/texts/es'
import type { GigSheetShown } from '../model/gig-sheet-shown'
import { PieceList } from './GigSheetPieceList'
import styles from '../views/gig-sheet-page.module.css'

interface GigSheetPiecesProps {
  shown: GigSheetShown
  onGo: (href: string) => void
}

// What the sheet says of its pieces: what is missing and the two lists, or
// that it has none.
export function GigSheetPieces({ shown, onGo }: GigSheetPiecesProps) {
  const t = texts.gigSheet.pieces
  const noPieces = shown.uncovered.length + shown.solved.length === 0
  const hasUncovered = shown.uncovered.length > 0
  const hasSolved = shown.solved.length > 0
  if (noPieces) {
    return (
      <section
        className={styles.section}
        aria-labelledby="gig-sheet-pieces"
      >
        <h2 id="gig-sheet-pieces" className={styles.sectionTitle}>
          {t.noneTitle}
        </h2>
        <p className={styles.text}>{t.none}</p>
      </section>
    )
  }
  return (
    <>
      <p className={styles.lead}>{shown.sentence}</p>
      {hasUncovered && (
        <PieceList
          id="gig-sheet-uncovered"
          title={t.uncoveredSection}
          pieces={shown.uncovered}
          onGo={onGo}
        />
      )}
      {hasSolved && (
        <PieceList
          id="gig-sheet-solved"
          title={t.solvedSection}
          pieces={shown.solved}
          onGo={onGo}
        />
      )}
    </>
  )
}
