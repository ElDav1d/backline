import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { emptyForm } from '../model/gig-sheet-form'
import { CreateGigSheetView } from './CreateGigSheetView'

const filled = {
  ...emptyForm(),
  gigDate: '2026-12-19',
  venue: 'Venue A',
  city: 'City A',
  address: 'Calle Mayor, 12',
  contactName: 'Contact A',
  contactPhone: '600000000',
  soundcheckTime: '17:00',
  gigTime: '21:30',
  endTime: '23:00',
  bands: ['Band A', 'Band B'],
}

const meta = {
  component: CreateGigSheetView,
  args: {
    form: emptyForm(),
    onFieldChange: fn(),
    onBandChange: fn(),
    onAddBand: fn(),
    onCreate: fn(),
    onGo: fn(),
    problems: {
      gigDate: false,
      venue: false,
      city: false,
      contactPhone: false,
      firstBand: false,
    },
    waiting: false,
    failed: false,
    titleRef: { current: null },
    failedRef: { current: null },
    dateRef: { current: null },
    venueRef: { current: null },
    cityRef: { current: null },
    contactPhoneRef: { current: null },
    bandRefs: { current: [] },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CreateGigSheetView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { form: filled } }

export const Error: Story = {
  args: {
    problems: {
      gigDate: true,
      venue: true,
      city: true,
      contactPhone: false,
      firstBand: true,
    },
  },
}

export const Waiting: Story = { args: { form: filled, waiting: true } }

export const Failed: Story = { args: { form: filled, failed: true } }
