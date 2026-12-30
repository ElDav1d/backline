import { texts } from '@/shared/texts/es'
import { Link } from 'ui/link'
import type { GigSheetShown } from '../model/gig-sheet-shown'
import { ButtonLink } from '../ui/ButtonLink'
import { GigSheetPieces } from './GigSheetPieces'
import styles from '../views/gig-sheet-page.module.css'

interface GigSheetBodyProps {
  shown: GigSheetShown
  onGo: (href: string) => void
}

// What the sheet says once it is read: the day, its pieces, the way to add one,
// the way to the load list and, for whoever organizes it, the way to copy it.
export function GigSheetBody({ shown, onGo }: GigSheetBodyProps) {
  const t = texts.gigSheet
  const { addHref, copyHref } = shown
  return (
    <>
      <div className={styles.section}>
        <p className={styles.lead}>{shown.day}</p>
        <div className={styles.actions}>
          <Link
            href={shown.dayHref}
            onGo={() => {
              onGo(shown.dayHref)
            }}
          >
            {t.open.toDay}
          </Link>
        </div>
      </div>
      <GigSheetPieces shown={shown} onGo={onGo} />
      {addHref !== null && (
        <div className={styles.actions}>
          <ButtonLink
            href={addHref}
            onGo={() => {
              onGo(addHref)
            }}
          >
            {t.pieces.add}
          </ButtonLink>
        </div>
      )}
      <div className={styles.links}>
        <Link
          href={shown.loadListHref}
          onGo={() => {
            onGo(shown.loadListHref)
          }}
        >
          {t.open.toLoadList}
        </Link>
        {copyHref !== null && (
          <Link
            href={copyHref}
            onGo={() => {
              onGo(copyHref)
            }}
          >
            {t.open.toCopy}
          </Link>
        )}
      </div>
    </>
  )
}
