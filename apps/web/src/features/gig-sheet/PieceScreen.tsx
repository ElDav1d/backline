'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import {
  useGigSheet,
  useSaveNewPiece,
  useSaveWhoProvides,
} from './data/gig-sheet'
import {
  NOBODY,
  VENUE,
  emptyPieceForm,
  nameIsMissing,
  selectedWho,
  whoOf,
  whoOfBand,
} from './model/piece-form'
import { PieceView } from './views/PieceView'

// Adds a piece to the gig sheet, or says who provides one the sheet has.
export function PieceScreen() {
  const { link, piece } = useParams<{ link: string; piece?: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const saveNew = useSaveNewPiece(link)
  const saveWho = useSaveWhoProvides(link)
  const [form, setForm] = useState(emptyPieceForm)
  // What the person chose, once they have chosen: until then it is what the
  // sheet says.
  const [chosen, setChosen] = useState<string | null>(null)
  const [nameMissing, setNameMissing] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  // The piece a failed try already added, so that trying again does not add it
  // twice.
  const added = useRef<number | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)
  useFocusWhen(nameRef, attempts)

  const t = texts.gigSheet.piece
  const sheet = read.data
  const isNew = piece === undefined
  const existing = isNew
    ? undefined
    : sheet?.pieces.find(({ id }) => String(id) === piece)
  const current =
    existing === undefined
      ? NOBODY
      : selectedWho(existing.provided_by, existing.band)
  const who = chosen ?? current
  const bands = (sheet?.bands ?? []).map((band) => ({
    value: whoOfBand(band.id),
    label: band.name,
  }))
  const nobody =
    existing?.provided_by == null ? [{ value: NOBODY, label: t.nobody }] : []
  const waiting = saveNew.isPending || saveWho.isPending || read.isPending
  const back = `/hojas/${link}`

  async function save() {
    if (waiting) return
    // Without the sheet, it is not known which pieces it had before this one.
    if (sheet === undefined) {
      setFailed(true)
      setFailures((count) => count + 1)
      return
    }
    // A piece nobody provides, left as it was: nothing to say.
    if (!isNew && whoOf(who).kind === 'nobody') {
      router.push(back)
      return
    }
    if (isNew && nameIsMissing(form)) {
      setNameMissing(true)
      setAttempts((count) => count + 1)
      return
    }
    setNameMissing(false)
    setFailed(false)
    const outcome = isNew
      ? await saveNew.mutateAsync({
          piece: { name: form.name, specs: form.specs, who: whoOf(who) },
          added: added.current,
        })
      : await saveWho.mutateAsync({
          piece: existing?.id ?? 0,
          who: whoOf(who),
        })
    if (outcome.kind === 'saved') {
      router.push(back)
      return
    }
    if (outcome.added !== null) added.current = outcome.added
    setFailed(true)
    setFailures((count) => count + 1)
  }

  return (
    <PieceView
      title={existing?.name ?? t.newTitle}
      name={form.name}
      specs={isNew ? form.specs : (existing?.specs ?? '')}
      isNew={isNew}
      who={who}
      whoOptions={[...nobody, ...bands, { value: VENUE, label: t.venue }]}
      back={{
        href: back,
        name: sheet?.venue ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={
        isNew || existing !== undefined
          ? null
          : read.isError || sheet !== undefined
            ? 'failed'
            : 'loading'
      }
      nameMissing={nameMissing}
      waiting={waiting}
      failed={failed}
      onNameChange={(name) => {
        setForm((current) => ({ ...current, name }))
      }}
      onSpecsChange={(specs) => {
        setForm((current) => ({ ...current, specs }))
      }}
      onWhoChange={setChosen}
      onSave={() => void save()}
      titleRef={titleRef}
      failedRef={failedRef}
      nameRef={nameRef}
    />
  )
}
