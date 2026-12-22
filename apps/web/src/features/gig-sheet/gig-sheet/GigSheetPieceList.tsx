import { texts } from '@/shared/texts/es'
import { Check, Dash } from 'ui/pictograms'
import type { PieceShown } from '../model/gig-sheet-shown'
import type { PieceStatus } from '../model/pieces'
import { ListRow } from '../ui/ListRow'
import { Megaphone, Van } from '../ui/Pictograms'
import { StatusLabel } from '../ui/StatusLabel'
import styles from '../views/gig-sheet-page.module.css'

function wantedLevel(tense: boolean) {
  if (tense) return 'pending'
  return 'none'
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
          level={wantedLevel(tense)}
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

export function PieceList({ id, title, pieces, onGo }: PieceListProps) {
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
