'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { defaultLocale } from '@/shared/texts/locale'
import { formatDayAndMonth } from '@/shared/texts/format'
import { texts } from '@/shared/texts/es'
import { useGigSheet, useSaveChoices, type GigSheet } from './data/gig-sheet'
import { recallIdentity } from './data/identity'
import {
  changes,
  declaredAs,
  isSameDay,
  piecesToAnswer,
  saidBy,
  type Choice,
} from './model/choices'
import { ChoicesView, type PieceToChoose } from './views/ChoicesView'

function datumOf(piece: GigSheet['pieces'][number], sheet: GigSheet): string {
  const t = texts.gigSheet.choices
  const who =
    piece.provided_by === 'venue'
      ? t.providedByVenue
      : piece.provided_by === 'band'
        ? t.providedBy(
            sheet.bands.find((band) => band.id === piece.band)?.name ?? '',
          )
        : t.nobodyYet
  return piece.specs === null ? who : t.withSpecs(who, piece.specs)
}

// When a decision was said: «hoy», or the day.
function whenOf(declaredAt: string | null): string | null {
  const t = texts.gigSheet.choices
  if (declaredAt === null) return null
  const day = new Date(declaredAt)
  return isSameDay(day, new Date())
    ? t.today
    : t.on(formatDayAndMonth(day, defaultLocale))
}

// A band says, piece by piece, whether what there is fits it or it brings its
// own. Whoever says it is the one who declared who they are, on this device.
export function ChoicesScreen() {
  const { link } = useParams<{ link: string }>()
  const router = useRouter()
  const read = useGigSheet(link)
  const save = useSaveChoices(link)
  const [identity] = useState(() => recallIdentity(link))
  // What the person marked since they opened the screen.
  const [marked, setMarked] = useState<Record<number, Choice>>({})
  const [failures, setFailures] = useState(0)
  const [failed, setFailed] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const failedRef = useRef<HTMLDivElement>(null)
  useFocusOnMount(titleRef)
  useFocusWhen(failedRef, failures)

  const back = `/hojas/${link}`
  // Nobody answers without saying who they are.
  useEffect(() => {
    if (identity === null) router.replace(`${back}/quien`)
  }, [identity, router, back])

  const sheet = read.data
  const t = texts.gigSheet.choices
  const mine = identity?.band ?? 0
  const pieces: PieceToChoose[] =
    sheet === undefined
      ? []
      : piecesToAnswer(sheet.pieces, mine).map((piece) => {
          const said = saidBy(piece, mine)
          const when = said === undefined ? null : whenOf(said.declared_at)
          return {
            id: piece.id,
            name: piece.name,
            datum: datumOf(piece, sheet),
            chosen: marked[piece.id] ?? said?.decision ?? null,
            saidBy:
              said === undefined ? null : t.saidBy(declaredAs(said), when),
          }
        })

  async function submit() {
    if (save.isPending || sheet === undefined || identity === null) return
    setFailed(false)
    const outcome = await save.mutateAsync({
      band: mine,
      by: identity,
      answers: changes(sheet.pieces, mine, marked),
    })
    if (outcome.kind === 'saved') {
      router.push(back)
      return
    }
    setFailed(true)
    setFailures((count) => count + 1)
  }

  return (
    <ChoicesView
      title={t.title}
      answeringFor={t.answeringFor(
        sheet?.bands.find((band) => band.id === mine)?.name ?? '',
      )}
      pieces={pieces}
      back={{
        href: back,
        name: sheet?.venue ?? texts.gigSheet.open.title,
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={
        identity === null || read.isPending
          ? 'loading'
          : read.isError
            ? 'failed'
            : null
      }
      waiting={save.isPending}
      failed={failed}
      onChoose={(piece, choice) => {
        setMarked((current) => ({ ...current, [piece]: choice }))
      }}
      onSave={() => void submit()}
      titleRef={titleRef}
      failedRef={failedRef}
    />
  )
}
