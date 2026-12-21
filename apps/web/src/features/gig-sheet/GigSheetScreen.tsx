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
    const datum =
      piece.provided_by === 'venue'
        ? t.providedByVenue
        : piece.provided_by === 'band'
          ? t.providedBy(bandName(piece.band))
          : asked && piece.wanted !== null
            ? t.until(
                formatDayAndMonth(
                  dayOf(dayInVenue(new Date(piece.wanted.deadline))),
                  defaultLocale,
                ),
              )
            : planBEnters && piece.wanted !== null
              ? t.planBEnters(planBShown(piece.wanted.plan_b, bandName))
              : bringsOwn === undefined
                ? t.nobodyYet
                : t.bringsOwn(bandName(bringsOwn.band))
    return {
      id: piece.id,
      name: piece.name,
      datum,
      status,
      tense: piece.wanted?.tense ?? false,
      href: `/hojas/${sheet.link}/piezas/${String(piece.id)}`,
    }
  })
  const missing = countUncovered(pieces.map(({ status }) => status))
  return {
    venue: sheet.venue ?? texts.gigSheet.open.title,
    day: formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale),
    sentence:
      pieces.length === 0
        ? ''
        : missing === 0
          ? t.allSolved
          : t.missing(missing, pieces.length),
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
    addHref: sheet.actions.includes('edit_piece')
      ? `/hojas/${sheet.link}/piezas/nueva`
      : null,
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

  return (
    <GigSheetView
      sheet={
        read.data === undefined || identity === null ? null : shownOf(read.data)
      }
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
