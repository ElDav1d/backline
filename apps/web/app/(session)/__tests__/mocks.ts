import type { components } from '@/shared/api/schema'

type GigList = components['schemas']['GigSheetListResponse']
type GigListed = components['schemas']['GigSheetListedResponse']

export const coveredGigMock = {
  link: 'link-covered',
  gig_date: '2027-01-08',
  venue: 'Venue A',
  city: 'City A',
  pieces: 5,
  resolved: 5,
  to_mark: null,
} satisfies GigListed

export const missingGigMock = {
  link: 'link-missing',
  gig_date: '2027-01-15',
  venue: 'Venue B',
  city: 'City B',
  pieces: 5,
  resolved: 4,
  to_mark: null,
} satisfies GigListed

export const pastGigMock = {
  link: 'link-past',
  gig_date: '2026-12-11',
  venue: 'Venue C',
  city: 'City C',
  pieces: 5,
  resolved: 5,
  to_mark: null,
} satisfies GigListed

export const gigListMock = {
  upcoming: [coveredGigMock, missingGigMock],
  past: [pastGigMock],
} satisfies GigList

export const noGigsMock = { upcoming: [], past: [] } satisfies GigList
