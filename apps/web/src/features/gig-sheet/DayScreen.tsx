'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayOfWeek } from '@/shared/texts/format'
import { texts } from '@/shared/texts/es'
import { useGigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import { isSameDay } from './model/choices'
import { dayShownOf } from './model/day-shown'
import { dayOf } from './model/gig-sheet-form'
import { DayView } from './views/DayView'

// What a person looks at on the day of the gig: what to load, at what time,
// where to go and whom to call. Without signal it shows what the device kept,
// and says from when it is.
export function DayScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const [identity] = useState(() => recallIdentity(link))
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  const back = `/hojas/${link}`
  // Nobody sees what they load without saying who they are.
  useEffect(() => {
    if (identity === null) router.replace(`${back}/quien`)
  }, [identity, router, back])

  const sheet = read.data
  // A read that does not arrive, or that waits for the signal, leaves the
  // last data on the screen.
  const withoutSignal = read.isError || read.fetchStatus === 'paused'
  // Data of another day are not «up to date» while they are read again.
  const kept =
    withoutSignal ||
    (sheet !== undefined &&
      !isSameDay(new Date(read.dataUpdatedAt), new Date()))

  const title = () => {
    if (sheet === undefined) return texts.gigSheet.open.toDay
    const weekday = formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale)
    return texts.gigSheet.day.title(weekday.toLocaleLowerCase(defaultLocale))
  }
  const day = () => {
    if (sheet === undefined || identity === null) return null
    return dayShownOf(sheet, identity.band, read.dataUpdatedAt, kept)
  }

  return (
    <DayView
      title={title()}
      day={day()}
      loading={(read.isPending && !withoutSignal) || identity === null}
      failed={sheet === undefined && withoutSignal}
      back={{
        href: back,
        name: sheet?.venue ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      onGo={(href) => {
        router.push(href)
      }}
      onTryAgain={() => void read.refetch()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
