import type { components } from '@/shared/api/schema'

// What the API answers about an open wanted to whoever has no session.
export const openWantedMock = {
  id: 7,
  piece: 'Pantalla de bajo',
  specs: '4×10, a 8 Ω. Con ruedas.',
  gig_date: '2026-12-19',
  venue: 'La sala',
  city: 'Vitoria-Gasteiz',
  deadline: '2026-12-12T22:59:00Z',
  actions: ['read_wanted', 'reply'],
} satisfies components['schemas']['WantedPageResponse']

// Today is 10 December 2026, before the deadline.
export const today = new Date('2026-12-10T12:00:00Z')
