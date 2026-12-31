import { useQuery } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'

// PROTOTYPE (#563). The public list of the wanted that admit replies.
export type WantedList = components['schemas']['WantedListResponse']

interface Search {
  city: string
  piece: string
}

async function readBoard({ city, piece }: Search): Promise<WantedList> {
  const search = new URLSearchParams()
  if (city !== '') search.set('city', city)
  if (piece !== '') search.set('piece', piece)
  const answer = await fetch(
    `${API_BASE}/prototype/wanted?${search.toString()}`,
  )
  if (!answer.ok) throw new Error('The board could not be read')
  return (await answer.json()) as WantedList
}

// With `asked` false nothing is read: the panel of whoever organizes has no
// zone to look in.
export function useBoard(search: Search, asked = true) {
  return useQuery({
    queryKey: ['prototype-board', search.city, search.piece],
    queryFn: () => readBoard(search),
    enabled: asked,
  })
}
