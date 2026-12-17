'use client'

import { useParams } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayOfWeek } from '@/shared/texts/format'
import { texts } from '@/shared/texts/es'
import { useGigSheet, type GigSheet } from './data/gig-sheet'
import { dayOf, hourAndMinute } from './model/gig-sheet-form'
import { GigSheetView, type GigSheetShown } from './views/GigSheetView'

function shownOf(sheet: GigSheet): GigSheetShown {
  const t = texts.gigSheet.create
  const times = [
    { label: t.soundcheck, time: sheet.soundcheck_time },
    { label: t.gigTime, time: sheet.gig_time },
    { label: t.end, time: sheet.end_time },
  ]
  const contact = [sheet.contact_name, sheet.contact_phone].filter(
    (part) => part !== null,
  )
  return {
    venue: sheet.venue ?? texts.gigSheet.open.title,
    day: formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale),
    address: sheet.address,
    contact: contact.length === 0 ? null : contact.join(', '),
    times: times.flatMap(({ label, time }) =>
      time === null ? [] : [{ label, time: hourAndMinute(time) }],
    ),
    bands: sheet.bands.map((band) => band.name),
  }
}

// The gig sheet that its link opens. Whoever has the link reads it without
// identifying themselves.
export function GigSheetScreen() {
  const { link } = useParams<{ link: string }>()
  const read = useGigSheet(link)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  return (
    <GigSheetView
      sheet={read.data === undefined ? null : shownOf(read.data)}
      loading={read.isPending}
      failed={read.isError}
      onTryAgain={() => void read.refetch()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
