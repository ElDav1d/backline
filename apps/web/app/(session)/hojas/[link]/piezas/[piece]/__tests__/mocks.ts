import type { components } from '@/shared/api/schema'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceResponse = components['schemas']['PieceResponse']

export const linkMock = 'Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v'

export const gigSheetMock = {
  link: linkMock,
  gig_date: '2026-12-19',
  venue: 'Venue A',
  city: 'City A',
  address: 'Calle Mayor, 12',
  contact_name: 'Contact A',
  contact_phone: '600000000',
  soundcheck_time: '17:00:00',
  gig_time: '21:30:00',
  end_time: null,
  bands: [
    { id: 1, name: 'Band A' },
    { id: 2, name: 'Band B' },
  ],
  pieces: [],
  actions: ['read_gig_sheet'],
} satisfies GigSheetResponse

export const bassCabinetMock = {
  id: 1,
  name: 'Bass cabinet',
  provided_by: null,
  band: null,
  specs: '4×10, a 8 Ω',
  decisions: [],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

export const guitarComboMock = {
  id: 2,
  name: 'Guitar combo',
  provided_by: null,
  band: null,
  specs: null,
  decisions: [
    {
      band: 2,
      decision: 'brings_own',
      declared_by: 'Declarer A',
      declared_role: 'Role A',
      declared_at: '2026-12-12T10:00:00Z',
    },
  ],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

export const drumKitMock = {
  id: 3,
  name: 'Drum kit',
  provided_by: 'band',
  band: 1,
  specs: null,
  decisions: [],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

export const stageMonitorsMock = {
  id: 4,
  name: 'Stage monitors',
  provided_by: 'venue',
  band: null,
  specs: null,
  decisions: [],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

export const microphoneStandMock = {
  id: 5,
  name: 'Microphone stand',
  provided_by: null,
  band: null,
  specs: null,
  decisions: [],
  wanted: null,
  actions: ['set_who_provides', 'publish_wanted'],
} satisfies PieceResponse

// A gig sheet the person may add pieces to and say who provides them.
export const gigSheetWithPiecesMock = {
  ...gigSheetMock,
  pieces: [
    bassCabinetMock,
    guitarComboMock,
    drumKitMock,
    stageMonitorsMock,
    microphoneStandMock,
  ],
  actions: ['read_gig_sheet', 'edit_piece', 'set_who_provides'],
} satisfies GigSheetResponse

// A piece that is asked for: the link alone cannot change who provides it.
export const askedBassCabinetMock = {
  ...bassCabinetMock,
  wanted: {
    id: 7,
    state: 'open',
    deadline: '2026-12-12T22:59:00Z',
    replied: false,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'venue', band: null, played_with: null },
    plan_b_enters: false,
  },
  actions: [],
} satisfies PieceResponse
