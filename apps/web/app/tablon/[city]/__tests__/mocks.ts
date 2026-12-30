import type { components } from '@/shared/api/schema'

// What the API answers about the board of a city.
export const boardMock = {
  key: 'vitoria-gasteiz',
  city: 'Vitoria-Gasteiz',
  wanted: [
    {
      id: 7,
      piece: 'Pantalla de bajo',
      gig_date: '2026-12-19',
      venue: 'La sala',
      deadline: '2026-12-12T22:59:00Z',
      actions: ['read_wanted', 'reply'],
    },
    {
      id: 4,
      piece: 'Combo',
      gig_date: '2026-12-30',
      deadline: '2026-12-20T22:59:00Z',
      actions: ['read_wanted', 'reply'],
    },
  ],
} satisfies components['schemas']['BoardResponse']

// Today is 10 December 2026, before every deadline.
export const today = new Date('2026-12-10T12:00:00Z')
