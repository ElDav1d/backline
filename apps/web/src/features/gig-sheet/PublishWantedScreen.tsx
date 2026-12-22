'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { formatDayOfWeek } from '@/shared/texts/format'
import { defaultLocale } from '@/shared/texts/locale'
import { texts } from '@/shared/texts/es'
import {
  useGigSheet,
  usePublishWanted,
  type WantedToPublish,
} from './data/gig-sheet'
import { dayOf } from './model/gig-sheet-form'
import { VENUE, whoOf, whoOfBand } from './model/piece-form'
import {
  deadlineOf,
  emptyWantedForm,
  hasWantedProblems,
  todayOf,
  wantedProblemsOf,
  type WantedForm,
  type WantedProblems,
} from './model/wanted-form'
import { PublishWantedView } from './views/PublishWantedView'

// Publishes a wanted for a piece of the gig sheet that nobody provides. The
// piece, the day and the place are read from the sheet and not asked again.
export function PublishWantedScreen() {
  const { link, piece } = useParams<{ link: string; piece: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const publish = usePublishWanted(link, Number(piece))
  const [form, setForm] = useState<WantedForm>(emptyWantedForm)
  // What is wrong, once the person has tried to publish.
  const [problems, setProblems] = useState<WantedProblems | null>(null)
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const deadlineRef = useRef<HTMLInputElement>(null)
  const planBRef = useRef<HTMLInputElement>(null)
  const whoRef = useRef<HTMLSelectElement>(null)
  const playedWithRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)
  // With errors the focus goes to the first field that has one, each time the
  // person tries.
  useEffect(() => {
    if (problems === null || !hasWantedProblems(problems)) return
    if (problems.deadline !== null) deadlineRef.current?.focus()
    else if (problems.planB) planBRef.current?.focus()
    else if (problems.who) whoRef.current?.focus()
    else playedWithRef.current?.focus()
  }, [problems])

  const t = texts.gigSheet.publish
  const sheet = read.data
  const asked = sheet?.pieces.find(({ id }) => String(id) === piece)
  const back = `/hojas/${link}/piezas/${piece}`

  async function send() {
    if (publish.isPending || sheet === undefined) return
    const found = wantedProblemsOf(form, todayOf(new Date()), sheet.gig_date)
    setProblems(found)
    if (hasWantedProblems(found)) return
    setFailed(false)
    const planB = (): WantedToPublish['planB'] => {
      if (form.planB === 'other') {
        return { kind: 'other', playedWith: form.playedWith }
      }
      return { kind: 'provides', who: whoOf(form.who) }
    }
    const outcome = await publish.mutateAsync({
      deadline: deadlineOf(form.deadline),
      planB: planB(),
    })
    if (outcome.kind === 'published') {
      router.push(`/hojas/${link}`)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  const pieceAsked = () => {
    if (sheet === undefined || asked === undefined) return null
    const place = [sheet.venue, sheet.city]
      .filter((part) => part !== null && part !== '')
      .join(', ')
    return {
      name: asked.name,
      specs: asked.specs,
      where: t.where(
        formatDayOfWeek(dayOf(sheet.gig_date), defaultLocale),
        place,
      ),
    }
  }
  const unavailable = (): 'failed' | 'loading' | null => {
    if (asked !== undefined) return null
    if (read.isError || sheet !== undefined) return 'failed'
    return 'loading'
  }

  return (
    <PublishWantedView
      piece={pieceAsked()}
      back={{
        href: back,
        name: asked?.name ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
      deadline={form.deadline}
      planB={form.planB}
      who={form.who}
      whoOptions={[
        ...(sheet?.bands ?? []).map((band) => ({
          value: whoOfBand(band.id),
          label: band.name,
        })),
        { value: VENUE, label: texts.gigSheet.piece.venue },
      ]}
      playedWith={form.playedWith}
      problems={problems}
      waiting={publish.isPending}
      failed={failed}
      onDeadlineChange={(deadline) => {
        setForm((current) => ({ ...current, deadline }))
      }}
      onPlanBChange={(planB) => {
        setForm((current) => ({ ...current, planB }))
      }}
      onWhoChange={(who) => {
        setForm((current) => ({ ...current, who }))
      }}
      onPlayedWithChange={(playedWith) => {
        setForm((current) => ({ ...current, playedWith }))
      }}
      onPublish={() => void send()}
      titleRef={titleRef}
      failedRef={failedRef}
      deadlineRef={deadlineRef}
      planBRef={planBRef}
      whoRef={whoRef}
      playedWithRef={playedWithRef}
    />
  )
}
