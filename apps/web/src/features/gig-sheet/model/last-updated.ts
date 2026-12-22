import { texts } from '@/shared/texts/es'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth, formatTime } from '@/shared/texts/format'
import { isSameDay } from './choices'
import { isDayBefore } from './day'

// What the notice says of the data a screen shows: from when they are, with
// signal or without it. «Leer sin cobertura», in contract-photo/README.md.
export interface LastUpdated {
  kind: 'info' | 'tension'
  text: string
}

// When the data are from, as a person says it: «hoy», «ayer» or the day.
function whenOf(updated: Date, now: Date): string {
  const t = texts.gigSheet.lastUpdated
  if (isSameDay(updated, now)) return t.today
  if (isDayBefore(updated, now)) return t.yesterday
  return t.on(formatDayAndMonth(updated, defaultLocale))
}

// The notice of data read at `updatedAt`. With signal it says when they were
// updated, also while the new ones arrive; without it, that they may have
// changed.
export function lastUpdatedOf(
  updatedAt: number,
  withoutSignal: boolean,
): LastUpdated {
  const t = texts.gigSheet.lastUpdated
  const updated = new Date(updatedAt)
  const when = whenOf(updated, new Date())
  const time = formatTime(updated, defaultLocale)
  if (withoutSignal) return { kind: 'tension', text: t.offline(when, time) }
  return { kind: 'info', text: t.updated(when, time) }
}
