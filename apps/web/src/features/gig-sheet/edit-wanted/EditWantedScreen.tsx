'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useEditWanted, useGigSheet, useReplies } from '../data/gig-sheet'
import { VENUE, whoOf, whoOfBand } from '../model/piece-form'
import {
  deadlineOf,
  editedDeadline,
  editedPlanB,
  editedPlayedWith,
  editedWho,
  hasWantedProblems,
  todayOf,
  wantedChangesOf,
  wantedFormOf,
  wantedProblemsOf,
  type WantedForm,
  type WantedProblems,
} from '../model/wanted-form'
import { WantedEditView } from './WantedEditView'

// Changes until when a published wanted admits replies, or its plan B, with or
// without replies. The piece and its specs are not changed here.
export function EditWantedScreen() {
  const { link, wanted } = useParams<{ link: string; wanted: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const replies = useReplies(link, Number(wanted))
  const edit = useEditWanted(link, Number(wanted))
  // What the person changed: what is not here is what is published.
  const [changed, setChanged] = useState<Partial<WantedForm>>({})
  // What is wrong, once the person has tried to save.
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

  const sheet = read.data
  const piece = sheet?.pieces.find(
    ({ wanted: asked }) => String(asked?.id) === wanted,
  )
  const back = `/hojas/${link}/se-busca/${wanted}`
  // Whether it may be changed is what the API says, with its replies: it
  // refuses whoever does not organize, and a wanted that expired or closed.
  const editable = () => {
    const asked = piece?.wanted
    if (asked === undefined || asked === null) return null
    if (!replies.data?.actions.includes('edit_wanted_deadline')) return null
    return asked
  }
  const published = editable()
  const formOf = (): WantedForm | null => {
    if (published === null) return null
    return { ...wantedFormOf(published), ...changed }
  }
  const form = formOf()

  async function send() {
    if (edit.isPending || sheet === undefined) return
    if (form === null || published === null) return
    const found = wantedProblemsOf(form, todayOf(new Date()), sheet.gig_date)
    setProblems(found)
    if (hasWantedProblems(found)) return
    setFailed(false)
    const changes = wantedChangesOf(form, published)
    const planB = () => {
      if (!changes.planB) return null
      if (form.planB === 'other') {
        return { kind: 'other' as const, playedWith: form.playedWith }
      }
      return { kind: 'provides' as const, who: whoOf(form.who) }
    }
    const deadline = () => {
      if (!changes.deadline) return null
      return deadlineOf(form.deadline)
    }
    if (!changes.deadline && !changes.planB) {
      router.push(back)
      return
    }
    const outcome = await edit.mutateAsync({
      deadline: deadline(),
      planB: planB(),
    })
    if (outcome.kind === 'edited') {
      router.push(back)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  const unavailable = (): 'failed' | 'loading' | null => {
    if (form !== null) return null
    if (read.isError || replies.isError) return 'failed'
    // Both were read and it cannot be changed.
    if (sheet !== undefined && replies.data !== undefined) return 'failed'
    return 'loading'
  }
  const change = (part: Partial<WantedForm>) => {
    setChanged((current) => ({ ...current, ...part }))
  }

  return (
    <WantedEditView
      back={{
        href: back,
        name: piece?.name ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
      deadline={editedDeadline(form)}
      planB={editedPlanB(form)}
      who={editedWho(form)}
      whoOptions={[
        ...(sheet?.bands ?? []).map((band) => ({
          value: whoOfBand(band.id),
          label: band.name,
        })),
        { value: VENUE, label: texts.gigSheet.piece.venue },
      ]}
      playedWith={editedPlayedWith(form)}
      problems={problems}
      waiting={edit.isPending}
      failed={failed}
      onDeadlineChange={(deadline) => {
        change({ deadline })
      }}
      onPlanBChange={(planB) => {
        change({ planB })
      }}
      onWhoChange={(who) => {
        change({ who })
      }}
      onPlayedWithChange={(playedWith) => {
        change({ playedWith })
      }}
      onSave={() => void send()}
      titleRef={titleRef}
      failedRef={failedRef}
      deadlineRef={deadlineRef}
      planBRef={planBRef}
      whoRef={whoRef}
      playedWithRef={playedWithRef}
    />
  )
}
