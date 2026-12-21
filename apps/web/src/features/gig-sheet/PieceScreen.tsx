'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import {
  useGigSheet,
  useSaveNewPiece,
  useSaveChangedPiece,
} from './data/gig-sheet'
import { admitsReplies, hasAWantedToRead } from './model/pieces'
import {
  NOBODY,
  VENUE,
  nameIsMissing,
  type PieceForm,
  selectedWho,
  whoOf,
  whoOfBand,
} from './model/piece-form'
import { PieceView } from './views/PieceView'

// Adds a piece to the gig sheet, or changes one the sheet has.
export function PieceScreen() {
  const { link, piece } = useParams<{ link: string; piece?: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const saveNew = useSaveNewPiece(link)
  const saveChanged = useSaveChangedPiece(link)
  // What the person wrote: until then it is what the sheet says.
  const [written, setWritten] = useState<Partial<PieceForm>>({})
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
  const form: PieceForm = {
    name: written.name ?? existing?.name ?? '',
    specs: written.specs ?? existing?.specs ?? '',
  }
  // Who provides it changes only if the person chose someone else.
  const whoChanged = who !== current
  // A piece that is asked for, covered by someone, closes its wanted: the
  // person confirms it before anything of that is saved.
  const covers =
    existing !== undefined &&
    whoChanged &&
    who !== NOBODY &&
    admitsReplies(existing.wanted?.state)
  const unsaved =
    existing !== undefined &&
    (whoChanged ||
      form.name !== existing.name ||
      form.specs !== (existing.specs ?? ''))
  const waiting = saveNew.isPending || saveChanged.isPending || read.isPending
  const back = `/hojas/${link}`
  // Whoever organizes reads the wanted of the piece: the sheet says who can.
  const wantedHref = `${back}/se-busca/${String(existing?.wanted?.id)}`
  const seesWanted =
    sheet?.actions.includes('edit_gig_sheet') === true &&
    hasAWantedToRead(existing?.wanted?.state)

  async function save() {
    if (waiting) return
    // Without the sheet, it is not known which pieces it had before this one.
    if (sheet === undefined) {
      setFailed(true)
      setFailures((count) => count + 1)
      return
    }
    if (nameIsMissing(form)) {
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
      : await saveChanged.mutateAsync({
          piece: existing?.id ?? 0,
          change: { name: form.name, specs: form.specs, who: whoOf(who) },
          // When it covers a wanted, who provides it waits for the confirmation.
          whoChanged: whoChanged && !covers,
        })
    if (outcome.kind === 'saved') {
      router.push(
        covers
          ? `${back}/piezas/${String(existing.id)}/cerrar-se-busca?quien=${encodeURIComponent(who)}`
          : back,
      )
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
      specs={form.specs}
      who={who}
      whoOptions={[
        { value: NOBODY, label: t.nobody },
        ...bands,
        { value: VENUE, label: t.venue },
      ]}
      whoDisabled={
        existing !== undefined && !existing.actions.includes('set_who_provides')
      }
      search={
        existing !== undefined &&
        current === NOBODY &&
        existing.actions.includes('publish_wanted')
          ? {
              href: `${back}/piezas/${String(existing.id)}/se-busca`,
              unsaved,
              onGo: () => {
                router.push(`${back}/piezas/${String(existing.id)}/se-busca`)
              },
            }
          : null
      }
      wanted={{
        visible: seesWanted,
        href: wantedHref,
        onGo: () => {
          router.push(wantedHref)
        },
      }}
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
        setWritten((current) => ({ ...current, name }))
      }}
      onSpecsChange={(specs) => {
        setWritten((current) => ({ ...current, specs }))
      }}
      onWhoChange={setChosen}
      onSave={() => void save()}
      titleRef={titleRef}
      failedRef={failedRef}
      nameRef={nameRef}
    />
  )
}
