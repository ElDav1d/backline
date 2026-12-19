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
    sendingAnother: false,
    slow: false,
    resent: false,
    failed: null,
    locked: false,
    titleRef: { current: null },
    codeRef: { current: null },
    failedRef: { current: null },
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

export const Incomplete: Story = {
  args: { code: '4820', error: texts.signIn.code.incomplete },
}

export const Expired: Story = {
  args: { code: '482051', error: texts.signIn.code.expired },
}

export const Waiting: Story = { args: { code: '482015', waiting: true } }

export const SendingAnother: Story = {
  args: { code: '482015', sendingAnother: true },
}

export const Resent: Story = { args: { resent: true } }

export const Failed: Story = {
  args: { code: '482015', failed: texts.signIn.code.enterFailed },
}

export const SendAnotherFailed: Story = {
  args: { code: '482015', failed: texts.signIn.code.sendAnotherFailed },
}

export const Locked: Story = { args: { locked: true } }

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
      const enter = canvas.getByRole('button', {
        name: texts.signIn.code.enter,
      })
      const another = canvas.getByRole('button', {
        name: texts.signIn.code.sendAnother,
      })
      window.scrollTo(0, document.documentElement.scrollHeight)

      // The bar is the last thing of the page and fixed to the window: both
      // actions are inside it, the main one above.
      const bar = canvas.getByRole('group', { name: texts.pageBar.actions })
      await expect(bar).toContainElement(another)
      await expect(enter.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        another.getBoundingClientRect().top,
      )

      // Every stop of the keyboard before the actions is above the bar.
      const barTop = bar.getBoundingClientRect().top
      for (let stops = 0; stops < 10; stops++) {
        await userEvent.tab()
        const focused = document.activeElement
        if (focused === enter) break
        await expect(
          focused?.getBoundingClientRect().bottom,
        ).toBeLessThanOrEqual(barTop)
      }
      await expect(enter).toHaveFocus()
      await userEvent.tab()
      await expect(another).toHaveFocus()
    } finally {
      document.documentElement.style.fontSize = ''
    }
  },
}
