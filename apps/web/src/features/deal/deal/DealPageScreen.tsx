'use client'

import { useSearchParams } from 'next/navigation'
import { DealAcceptScreen } from '../deal-accept/DealAcceptScreen'
import { DealScreen } from './DealScreen'

// What the address of a deal opens: with the token of the email «Te han
// elegido», accepting it; without it, the page of the deal.
export function DealPageScreen() {
  const token = useSearchParams().get('token') ?? ''
  if (token === '') return <DealScreen />
  return <DealAcceptScreen />
}
