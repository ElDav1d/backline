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

function nothingToCarryOf(list: ReturnType<typeof loadListOf>): string | null {
  if (list.carry.length === 0 && list.uncovered === 0) {
    return texts.gigSheet.loadList.nothing
  }
  return null
}

function soundcheckOf(sheet: GigSheet): string | null {
  if (sheet.soundcheck_time === null) return null
  return hourAndMinute(sheet.soundcheck_time)
}

function gigOf(sheet: GigSheet): string | null {
  if (sheet.gig_time === null) return null
  return hourAndMinute(sheet.gig_time)
}

function addressOf(sheet: GigSheet): DayShown['address'] {
  if (sheet.address === null) return null
  return { text: sheet.address, mapHref: mapLink(sheet.address) }
}

function phoneOf(sheet: GigSheet): string | null {
  if (sheet.contact_phone === null) return null
  return phoneInGroups(sheet.contact_phone)
}

function callHrefOf(sheet: GigSheet): string | null {
  if (sheet.contact_phone === null) return null
  return phoneLink(sheet.contact_phone)
}

// Nobody is called without a number to call.
function contactOf(sheet: GigSheet): DayShown['contact'] {
  const lines = [sheet.contact_name, phoneOf(sheet)].filter(
    (part): part is string => part !== null && part !== '',
  )
  if (lines.length === 0) return null
  return { lines, callHref: callHrefOf(sheet) }
}

function noticeOf(offline: boolean, updated: Date): DayShown['notice'] {
  const t = texts.gigSheet.day
  const time = formatTime(updated, defaultLocale)
  if (offline) {
    return {
      kind: 'tension',
      text: t.offline(whenOf(updated, new Date()), time),
    }
  }
  return { kind: 'info', text: t.upToDate(time) }
}

function shownOf(
  sheet: GigSheet,
  band: number,
  updatedAt: number,
  offline: boolean,
): DayShown {
  const list = loadListOf(sheet.pieces, band)
  return {
    carry: list.carry.map(({ piece }) => piece.name),
    nothingToCarry: nothingToCarryOf(list),
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    soundcheck: soundcheckOf(sheet),
    gig: gigOf(sheet),
    address: addressOf(sheet),
    contact: contactOf(sheet),
    notice: noticeOf(offline, new Date(updatedAt)),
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

  const title = () => {
    if (sheet === undefined) return texts.gigSheet.open.toDay
    const weekday = formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale)
    return texts.gigSheet.day.title(weekday.toLocaleLowerCase(defaultLocale))
  }
  const day = () => {
    if (sheet === undefined || identity === null) return null
    return shownOf(sheet, identity.band, read.dataUpdatedAt, kept)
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
