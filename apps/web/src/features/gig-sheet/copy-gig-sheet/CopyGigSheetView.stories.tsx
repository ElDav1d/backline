import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { emptyGig } from '../model/gig-sheet-form'
import { CopyGigSheetView } from './CopyGigSheetView'

const filled = {
  gigDate: '2026-12-26',
  venue: 'Venue B',
  city: 'City B',
  address: 'Calle Mayor, 12',
  contactName: 'Contact B',
  contactPhone: '600000000',
  soundcheckTime: '17:00',
  gigTime: '21:30',
  endTime: '23:00',
}

const meta = {
  component: CopyGigSheetView,
  args: {
    back: { href: '/hojas/link-a', name: 'Venue A', onGo: fn() },
    unavailable: null,
    form: emptyGig(),
    onFieldChange: fn(),
    onCopy: fn(),
    onGo: fn(),
    problems: {
      gigDate: false,
      venue: false,
      city: false,
      contactPhone: false,
    },
    waiting: false,
    failed: false,
    titleRef: { current: null },
    failedRef: { current: null },
    dateRef: { current: null },
    venueRef: { current: null },
    cityRef: { current: null },
    contactPhoneRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CopyGigSheetView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { form: filled } }

export const Error: Story = {
  args: {
    problems: { gigDate: true, venue: true, city: true, contactPhone: false },
  },
}

export const Waiting: Story = { args: { form: filled, waiting: true } }

export const Failed: Story = { args: { form: filled, failed: true } }

export const Opening: Story = { args: { unavailable: 'loading' } }

export const NotOpened: Story = { args: { unavailable: 'failed' } }

export const Refused: Story = { args: { unavailable: 'refused' } }
