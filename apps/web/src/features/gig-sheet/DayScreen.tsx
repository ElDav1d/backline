'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import {
  formatDayAndMonth,
  formatDayOfWeek,
  formatTime,
} from '@/shared/texts/format'
import { texts } from '@/shared/texts/es'
import { useGigSheet, type GigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import { isSameDay } from './model/choices'
import { isDayBefore, mapLink, phoneInGroups, phoneLink } from './model/day'
import { dayOf, hourAndMinute } from './model/gig-sheet-form'
import { loadListOf } from './model/load-list'
import { DayView, type DayShown } from './views/DayView'

// When the data are from, as a person says it: «ayer», «hoy» or the day.
function whenOf(updated: Date, now: Date): string {
  const t = texts.gigSheet.day
  if (isSameDay(updated, now)) return t.today
  if (isDayBefore(updated, now)) return t.yesterday
  return t.on(formatDayAndMonth(updated, defaultLocale))
}

function shownOf(
  sheet: GigSheet,
  band: number,
  updatedAt: number,
  offline: boolean,
): DayShown {
  const t = texts.gigSheet.day
  const updated = new Date(updatedAt)
  const time = formatTime(updated, defaultLocale)
  const list = loadListOf(sheet.pieces, band)
  const contact = [
    sheet.contact_name,
    sheet.contact_phone === null ? null : phoneInGroups(sheet.contact_phone),
  ].filter((part): part is string => part !== null && part !== '')
  return {
    carry: list.carry.map(({ piece }) => piece.name),
    nothingToCarry:
      list.carry.length === 0 && list.uncovered === 0
        ? texts.gigSheet.loadList.nothing
        : null,
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    soundcheck:
      sheet.soundcheck_time === null
        ? null
        : hourAndMinute(sheet.soundcheck_time),
    gig: sheet.gig_time === null ? null : hourAndMinute(sheet.gig_time),
    address:
      sheet.address === null
        ? null
        : { text: sheet.address, mapHref: mapLink(sheet.address) },
    // Nobody is called without a number to call.
    contact:
      contact.length === 0
        ? null
        : {
            lines: contact,
            callHref:
              sheet.contact_phone === null
                ? null
                : phoneLink(sheet.contact_phone),
          },
    notice: offline
      ? {
          kind: 'tension',
          text: t.offline(whenOf(updated, new Date()), time),
        }
      : { kind: 'info', text: t.upToDate(time) },
  }
}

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

  return (
    <DayView
      title={
        sheet === undefined
          ? texts.gigSheet.open.toDay
          : texts.gigSheet.day.title(
              formatDayOfWeek(
                dayOf(sheet.gig_date),
                defaultLocale,
              ).toLocaleLowerCase(defaultLocale),
            )
      }
      day={
        sheet === undefined || identity === null
          ? null
          : shownOf(sheet, identity.band, read.dataUpdatedAt, kept)
      }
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
