import { texts } from '@/shared/texts/es'
import type { Identity } from './identity'
import {
  lastUpdatedOf,
  type LastUpdated,
} from '@/shared/last-updated/last-updated'

// What a screen that reads the sheet knows of its read.
interface SheetRead {
  data: unknown
  isPending: boolean
  dataUpdatedAt: number
}

// What the screen says of the read: whether it is still opening, whether it
// could not be read, and from when the data shown are.
export interface SheetReadShown {
  loading: boolean
  failed: boolean
  lastUpdated: LastUpdated | null
}

// The same rule for the sheet, its day and its load list. Without signal, what
// the device kept shows; with nothing kept, it says it could not load, instead
// of opening for ever. Nothing shows before the person says who they are.
export function sheetReadShownOf(
  read: SheetRead,
  withoutSignal: boolean,
  identity: Identity | null,
): SheetReadShown {
  const hasData = read.data !== undefined
  return {
    loading: (read.isPending && !withoutSignal) || identity === null,
    failed: !hasData && withoutSignal,
    lastUpdated: lastUpdatedShown(hasData, read.dataUpdatedAt, withoutSignal),
  }
}

function lastUpdatedShown(
  hasData: boolean,
  updatedAt: number,
  withoutSignal: boolean,
): LastUpdated | null {
  if (!hasData) return null
  return lastUpdatedOf(updatedAt, withoutSignal)
}

// The sheet a screen goes back to, by its venue: without one, or while it is
// not read, its title.
export function sheetBackNameOf(
  sheet: { venue: string | null } | undefined,
): string {
  if (sheet === undefined) return texts.gigSheet.open.title
  return sheet.venue ?? texts.gigSheet.open.title
}
