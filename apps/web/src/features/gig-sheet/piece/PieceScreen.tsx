'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import {
  useGigSheet,
  useSaveNewPiece,
  useSaveChangedPiece,
} from '../data/gig-sheet'
import {
  admitsReplies,
  hasAWantedToRead,
  pieceTitleOf,
  wantedIdOf,
  whoProvidesIsFixed,
} from '../model/pieces'
import {
  NOBODY,
  VENUE,
  bandOptionsOf,
  nameIsMissing,
  pieceFormOf,
  type PieceForm,
  selectedWho,
  whoOf,
} from '../model/piece-form'
import { pieceShownOf } from '../model/piece-shown'
import { sheetBackNameOf } from '../model/sheet-read'
import { PieceView } from './PieceView'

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
  const pieceBeingEdited = () => {
    if (isNew) return undefined
    return sheet?.pieces.find(({ id }) => String(id) === piece)
  }
  const existing = pieceBeingEdited()
  const currentWho = () => {
    if (existing === undefined) return NOBODY
    return selectedWho(existing.provided_by, existing.band)
  }
  const current = currentWho()
  const who = chosen ?? current
  const bands = bandOptionsOf(sheet)
  const form: PieceForm = { ...pieceFormOf(existing), ...written }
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
  const wantedHref = `${back}/se-busca/${String(wantedIdOf(existing))}`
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
    const changedPiece = () => {
      if (existing === undefined) return 0
      return existing.id
    }
    const saveThePiece = () => {
      if (isNew) {
        return saveNew.mutateAsync({
          piece: { name: form.name, specs: form.specs, who: whoOf(who) },
          added: added.current,
        })
      }
      return saveChanged.mutateAsync({
        piece: changedPiece(),
        change: { name: form.name, specs: form.specs, who: whoOf(who) },
        // When it covers a wanted, who provides it waits for the confirmation.
        whoChanged: whoChanged && !covers,
      })
    }
    const outcome = await saveThePiece()
    if (outcome.kind === 'saved') {
      const whereTo = () => {
        if (!covers) return back
        return `${back}/piezas/${String(existing.id)}/cerrar-se-busca?quien=${encodeURIComponent(who)}`
      }
      router.push(whereTo())
      return
    }
    if (outcome.added !== null) added.current = outcome.added
    setFailed(true)
    setFailures((count) => count + 1)
  }

  const nobodyLabel = () => {
    if (existing === undefined) return t.nobody
    return pieceShownOf(existing).nobody
  }
  const search = () => {
    if (existing === undefined) return null
    if (!pieceShownOf(existing).searchOffered) return null
    const href = `${back}/piezas/${String(existing.id)}/se-busca`
    return {
      href,
      unsaved,
      onGo: () => {
        router.push(href)
      },
    }
  }
  const unavailable = (): 'failed' | 'loading' | null => {
    if (isNew || existing !== undefined) return null
    if (read.isError || sheet !== undefined) return 'failed'
    return 'loading'
  }

  return (
    <PieceView
      title={pieceTitleOf(existing)}
      name={form.name}
      specs={form.specs}
      who={who}
      whoOptions={[
        { value: NOBODY, label: nobodyLabel() },
        ...bands,
        { value: VENUE, label: t.venue },
      ]}
      whoDisabled={whoProvidesIsFixed(existing)}
      search={search()}
      wanted={{
        visible: seesWanted,
        href: wantedHref,
        onGo: () => {
          router.push(wantedHref)
        },
      }}
      back={{
        href: back,
        name: sheetBackNameOf(sheet),
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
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
