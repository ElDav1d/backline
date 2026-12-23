'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useFocusOnMount, useFocusWhen } from '@/shared/focus/useFocusWhen'
import { texts } from '@/shared/texts/es'
import { useGigSheet, useSaveChoices } from '../data/gig-sheet'
import { recallIdentity } from '../data/identity'
import { bandNameInSheet } from '../model/bands'
import { changes, type Choice } from '../model/choices'
import { piecesToChooseOf, type PieceToChoose } from '../model/choices-shown'
import { bandAnsweringOf } from '../model/identity'
import { sheetBackNameOf } from '../model/sheet-read'
import { ChoicesView } from './ChoicesView'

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
  const mine = bandAnsweringOf(identity)
  const piecesToChoose = (): PieceToChoose[] => {
    if (sheet === undefined) return []
    return piecesToChooseOf(sheet, mine, marked)
  }
  const unavailable = (): 'loading' | 'failed' | null => {
    if (identity === null || read.isPending) return 'loading'
    if (read.isError) return 'failed'
    return null
  }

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
      answeringFor={t.answeringFor(bandNameInSheet(sheet, mine))}
      pieces={piecesToChoose()}
      back={{
        href: back,
        name: sheetBackNameOf(sheet),
        onGo: () => {
          router.push(back)
        },
      }}
      unavailable={unavailable()}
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
