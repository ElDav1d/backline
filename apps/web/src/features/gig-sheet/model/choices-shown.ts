import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth } from '@/shared/texts/format'
import { isSameDay } from '@/shared/last-updated/days'
import { bandNameOf } from './bands'
import {
  declaredAs,
  piecesToAnswer,
  type PieceOfTheSheet,
  saidBy,
  type Choice,
} from './choices'

export interface PieceToChoose {
  id: number
  name: string
  // Who provides it and what is known of it, already written for the screen.
  datum: string
  // What is chosen: the last thing said, or what the person marked since.
  chosen: Choice | null
  // Who said it and when, already written; `null` when nobody has.
  saidBy: string | null
}

type PieceOfTheChoices = PieceOfTheSheet & {
  name: string
  specs: string | null
}

interface SheetOfTheChoices {
  bands: readonly { id: number; name: string }[]
  pieces: readonly PieceOfTheChoices[]
}

function providerOf(
  piece: PieceOfTheChoices,
  sheet: SheetOfTheChoices,
): string {
  const t = texts.gigSheet.choices
  if (piece.provided_by === 'venue') return t.providedByVenue
  if (piece.provided_by === 'band') {
    return t.providedBy(bandNameOf(sheet.bands, piece.band))
  }
  return t.nobodyYet
}

function datumOf(piece: PieceOfTheChoices, sheet: SheetOfTheChoices): string {
  const t = texts.gigSheet.choices
  const who = providerOf(piece, sheet)
  return piece.specs === null ? who : t.withSpecs(who, piece.specs)
}

// When a decision was said: «hoy», or the day.
function whenOf(declaredAt: string | null): string | null {
  const t = texts.gigSheet.choices
  if (declaredAt === null) return null
  const day = new Date(declaredAt)
  if (isSameDay(day, new Date())) return t.today
  return t.on(formatDayAndMonth(day, defaultLocale))
}

// Who said it and when, or nothing when the band has not said anything.
function saidByOf(said: ReturnType<typeof saidBy>): string | null {
  const t = texts.gigSheet.choices
  if (said === undefined) return null
  return t.saidBy(declaredAs(said), whenOf(said.declared_at))
}

// What is chosen for a piece: what the person marked since, or the last thing
// said.
function chosenOf(
  marked: Choice | undefined,
  said: ReturnType<typeof saidBy>,
): Choice | null {
  if (marked !== undefined) return marked
  if (said === undefined) return null
  return said.decision
}

// The pieces `band` answers about, with what is known of each and what is
// chosen: the last thing said, or what was marked since.
export function piecesToChooseOf(
  sheet: SheetOfTheChoices,
  band: number,
  marked: Record<number, Choice>,
): PieceToChoose[] {
  return piecesToAnswer(sheet.pieces, band).map((piece) => {
    const said = saidBy(piece, band)
    return {
      id: piece.id,
      name: piece.name,
      datum: datumOf(piece, sheet),
      chosen: chosenOf(marked[piece.id], said),
      saidBy: saidByOf(said),
    }
  })
}
