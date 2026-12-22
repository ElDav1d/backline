import { texts } from '@/shared/texts/es'
import type { LoadListShown } from '../model/load-list-shown'
import styles from '../views/gig-sheet-page.module.css'
import { LoadListRows } from './LoadListRows'

interface LoadListListsProps {
  shown: LoadListShown
}

// What the band loads and what it does not, or that the sheet has no pieces.
export function LoadListLists({ shown }: LoadListListsProps) {
  const t = texts.gigSheet.loadList
  if (shown.noPieces) return <p className={styles.text}>{t.noPieces}</p>
  const hasCarry = shown.carry.length > 0 || shown.nothing !== null
  const hasDontCarry = shown.dontCarry.length > 0
  return (
    <>
      {hasCarry && (
        <LoadListRows
          id="load-list-carry"
          title={t.carry}
          rows={shown.carry}
          empty={shown.nothing ?? undefined}
          label="carry"
        />
      )}
      {hasDontCarry && (
        <LoadListRows
          id="load-list-dont-carry"
          title={t.dontCarry}
          rows={shown.dontCarry}
          label="dontCarry"
        />
      )}
    </>
  )
}
