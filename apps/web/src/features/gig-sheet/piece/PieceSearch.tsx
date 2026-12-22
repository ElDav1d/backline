import { texts } from '@/shared/texts/es'
import { ButtonLink } from '../ui/ButtonLink'
import styles from '../views/gig-sheet-page.module.css'

interface PieceSearchProps {
  // Where the wanted is published from, and whether the piece must be saved
  // first.
  search: { href: string; unsaved: boolean; onGo: () => void }
}

// What the piece says about asking for it in public, and the way to do it.
export function PieceSearch({ search }: PieceSearchProps) {
  const t = texts.gigSheet.piece
  const sentence = () => {
    if (search.unsaved) return t.saveFirst
    return t.searchOutside
  }
  return (
    <div className={styles.section}>
      <p id="piece-search" className={styles.text}>
        {sentence()}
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
  )
}
