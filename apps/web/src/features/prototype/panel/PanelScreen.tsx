'use client'

import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { useFocusOnMount } from '@/shared/focus/useFocusWhen'
import { NotSignedIn } from '@/shared/identify/not-signed-in'
import {
  NoAccount,
  useAccount,
  useOrganizerGigs,
  useSignOut,
} from '../data/account'
import { useBoard } from '../data/board'
import { zoneShownOf } from '../model/board-shown'
import {
  gigsFailedOf,
  gigsShownOf,
  hasZone,
  mustEnter,
  organizes,
  panelShownOf,
  panelStateOf,
  waitingFor,
  zoneFailedOf,
  zoneSearchOf,
} from '../model/panel-shown'
import { PATHS } from '../model/paths'
import { PanelView } from './PanelView'
import { useEnterWhen } from './useEnterWhen'

// PROTOTYPE (#563). The panel of whoever organizes or rents, where they land
// after entering or registering.
export function PanelScreen() {
  const router = useRouter()
  const read = useAccount()
  const gigs = useOrganizerGigs(organizes(read.data))
  const zone = useBoard(zoneSearchOf(read.data), hasZone(read.data))
  const leave = useSignOut()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useFocusOnMount(titleRef)
  const state = panelStateOf(
    read,
    read.error instanceof NotSignedIn,
    read.error instanceof NoAccount,
  )
  useEnterWhen(mustEnter(state))

  async function signOutAndLeave() {
    if (leave.isPending) return
    const left = await leave.mutateAsync()
    if (left) router.replace(PATHS.cover)
  }

  return (
    <PanelView
      state={state}
      panel={panelShownOf(read.data)}
      gigs={gigsShownOf(gigs.data)}
      gigsLoading={waitingFor(gigs)}
      gigsFailed={gigsFailedOf(gigs)}
      zone={zoneShownOf(zone.data)}
      zoneLoading={waitingFor(zone)}
      zoneFailed={zoneFailedOf(zone)}
      signingOut={leave.isPending}
      onSignOut={() => void signOutAndLeave()}
      onTryAgain={() => void read.refetch()}
      onGo={(href) => {
        router.push(href)
      }}
      titleRef={titleRef}
    />
  )
}
