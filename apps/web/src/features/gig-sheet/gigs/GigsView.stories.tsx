import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { GigRowShown, GigsShown } from '../model/gigs-shown'
import { GigsView } from './GigsView'

const meta = {
  component: GigsView,
  args: {
    gigs: null,
    loading: false,
    failed: false,
    addHref: '/hojas/nueva',
    onTryAgain: fn(),
    onGo: fn(),
    signingOut: { waiting: false, failed: false, onSignOut: fn() },
    titleRef: { current: null },
    failedRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GigsView>

export default meta

type Story = StoryObj<typeof meta>

const covered: GigRowShown = {
  link: 'link-a',
  href: '/hojas/link-a',
  title: 'City A',
  titleVoice: 'city',
  day: 'Viernes 8 de enero',
  venue: 'Venue A',
  datum: '5 de 5 resueltas',
  label: { kind: 'solved', word: 'Todo resuelto' },
}
const missing: GigRowShown = {
  ...covered,
  link: 'link-b',
  href: '/hojas/link-b',
  title: 'City B',
  day: 'Viernes 15 de enero',
  venue: 'Venue B',
  datum: '4 de 5 resueltas',
  label: { kind: 'missing', word: 'Falta 1' },
}
const past: GigRowShown = {
  ...covered,
  link: 'link-c',
  href: '/hojas/link-c',
  title: 'City C',
  day: 'Viernes 11 de diciembre',
  venue: 'Venue C',
  label: null,
}

const withGigs: GigsShown = {
  upcoming: [covered, missing],
  past: [past],
  none: false,
}

export const WithGigs: Story = { args: { gigs: withGigs } }

export const Empty: Story = {
  args: { gigs: { upcoming: [], past: [], none: true } },
}

export const Loading: Story = { args: { loading: true } }

export const Failed: Story = { args: { failed: true } }

export const SigningOut: Story = {
  args: {
    gigs: withGigs,
    signingOut: { waiting: true, failed: false, onSignOut: fn() },
  },
}

export const SignOutFailed: Story = {
  args: {
    gigs: withGigs,
    signingOut: { waiting: false, failed: true, onSignOut: fn() },
  },
}
