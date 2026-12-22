'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth, formatDayOfWeek } from '@/shared/texts/format'
import { texts } from '@/shared/texts/es'
import { useGigSheet, type GigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import { dayOf } from './model/gig-sheet-form'
import { dayInVenue } from './model/wanted-form'
import { admitsReplies, countUncovered, statusOf } from './model/pieces'
import {
  GigSheetView,
  type GigSheetShown,
  type PieceShown,
} from './views/GigSheetView'

type PlanB = NonNullable<GigSheet['pieces'][number]['wanted']>['plan_b']

function planBShown(
  planB: PlanB,
  bandName: (id: number | null) => string,
): string {
  const t = texts.gigSheet.pieces.planB
  if (planB === null) return t.none
  if (planB.provided_by === 'band') return t.providedBy(bandName(planB.band))
  if (planB.provided_by === 'venue') return t.providedByVenue
  return t.playedWith(planB.played_with ?? '')
}

function shownOf(sheet: GigSheet): GigSheetShown {
  const t = texts.gigSheet.pieces
  const bandName = (id: number | null) =>
    sheet.bands.find((band) => band.id === id)?.name ?? ''
  const pieces = sheet.pieces.map((piece): PieceShown => {
    const bringsOwn = piece.decisions.find(
      ({ decision }) => decision === 'brings_own',
    )
    const asked = admitsReplies(piece.wanted?.state)
    // Once the deadline passed with no deal, the plan B enters.
    const planBEnters =
      piece.provided_by === null && piece.wanted?.state === 'expired'
    const status = statusOf({
      provided: piece.provided_by !== null,
      someoneBringsOwn: bringsOwn !== undefined,
      asked,
      unanswered: planBEnters && piece.wanted?.replied === false,
    })
    const datum = () => {
      if (piece.provided_by === 'venue') return t.providedByVenue
      if (piece.provided_by === 'band')
        return t.providedBy(bandName(piece.band))
      if (asked && piece.wanted !== null) {
        const day = dayOf(dayInVenue(new Date(piece.wanted.deadline)))
        return t.until(formatDayAndMonth(day, defaultLocale))
      }
      if (planBEnters && piece.wanted !== null) {
        return t.planBEnters(planBShown(piece.wanted.plan_b, bandName))
      }
      if (bringsOwn === undefined) return t.nobodyYet
      return t.bringsOwn(bandName(bringsOwn.band))
    }
    return {
      id: piece.id,
      name: piece.name,
      datum: datum(),
      status,
      tense: piece.wanted?.tense ?? false,
      href: `/hojas/${sheet.link}/piezas/${String(piece.id)}`,
    }
  })
  const missing = countUncovered(pieces.map(({ status }) => status))
  const sentence = () => {
    if (pieces.length === 0) return ''
    if (missing === 0) return t.allSolved
    return t.missing(missing, pieces.length)
  }
  const addHref = () => {
    if (!sheet.actions.includes('edit_piece')) return null
    return `/hojas/${sheet.link}/piezas/nueva`
  }
  return {
    venue: sheet.venue ?? texts.gigSheet.open.title,
    day: formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale),
    sentence: sentence(),
    uncovered: pieces.filter(
      ({ status }) =>
        status === 'uncovered' ||
        status === 'wanted' ||
        status === 'unanswered',
    ),
    solved: pieces.filter(
      ({ status }) =>
        status !== 'uncovered' &&
        status !== 'wanted' &&
        status !== 'unanswered',
    ),
    dayHref: `/hojas/${sheet.link}/dia`,
    loadListHref: `/hojas/${sheet.link}/lista-de-carga`,
    chooseHref: `/hojas/${sheet.link}/nos-vale`,
    addHref: addHref(),
  }
}

// The gig sheet that its link opens. Whoever has the link reads it without
// signing in, once they have said who they are.
export function GigSheetScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const [identity] = useState(() => recallIdentity(link))
  // Whoever has not said who they are on this device says it before anything.
  useEffect(() => {
    if (identity === null) router.replace(`/hojas/${link}/quien`)
  }, [identity, router, link])
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)

  const shown = () => {
    if (read.data === undefined || identity === null) return null
    return shownOf(read.data)
  }

  return (
    <GigSheetView
      sheet={shown()}
      loading={read.isPending || identity === null}
      failed={read.isError}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
