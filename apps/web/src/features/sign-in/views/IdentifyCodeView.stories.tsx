import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { texts } from '@/shared/texts/es'
import { IdentifyCodeView } from './IdentifyCodeView'

const meta = {
  component: IdentifyCodeView,
  args: {
    back: { href: '/sign-in', name: texts.signIn.title },
    email: 'ana@correo.es',
    code: '',
    onCodeChange: fn(),
    onEnter: fn(),
    onSendAnother: fn(),
    error: null,
    waiting: false,
    slow: false,
    resent: false,
    titleRef: { current: null },
    codeRef: { current: null },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IdentifyCodeView>

export default meta

type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const Filled: Story = { args: { code: '482015' } }

export const Wrong: Story = {
  args: { code: '482051', error: texts.signIn.code.wrong(4) },
}

export const Expired: Story = {
  args: { code: '482051', error: texts.signIn.code.expired },
}

export const Waiting: Story = { args: { code: '482015', waiting: true } }

export const Resent: Story = { args: { resent: true } }

// The sample of 320 px with the text at 200 %: the bar at the bottom
// covers nothing, and everything can be reached with the keyboard.
export const Sample320: Story = {
  args: { code: '482051', error: texts.signIn.code.wrong(4) },
  parameters: {
    viewport: {
      options: {
        narrow: {
          name: '320 px',
          styles: { width: '320px', height: '568px' },
        },
      },
    },
  },
  globals: { viewport: { value: 'narrow' } },
  play: async ({ canvas, userEvent }) => {
    await expect(window.innerWidth).toBe(320)
    document.documentElement.style.fontSize = '200%'
    try {
      const last = canvas.getByRole('button', {
        name: texts.signIn.code.sendAnother,
      })
      const enter = canvas.getByRole('button', {
        name: texts.signIn.code.enter,
      })
      window.scrollTo(0, document.documentElement.scrollHeight)

      const barTop = enter
        .closest('.page-bar-bottom')
        ?.getBoundingClientRect().top
      await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        barTop ?? 0,
      )

      // Every stop of the keyboard is above the bar, but the bar's own.
      const bar = barTop ?? 0
      for (let stops = 0; stops < 10; stops++) {
        await userEvent.tab()
        const focused = document.activeElement
        if (focused === enter) break
        await expect(
          focused?.getBoundingClientRect().bottom,
        ).toBeLessThanOrEqual(bar)
      }
      await expect(enter).toHaveFocus()
    } finally {
      document.documentElement.style.fontSize = ''
    }
  },
}
