import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { chooseOption, clearDeadline, clickSave, typeDeadline } from './helpers'
import { linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  // Today is 10 December 2026; the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

// Notes in `sent` what the page asks the API to change.
function withWhatIsChangedSentTo(sent: unknown[]) {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`,
      async ({ request }) => {
        sent.push(await request.json())
        return HttpResponse.json({})
      },
    ),
  )
}

it('does not save without a deadline, and says it is missing', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  await clearDeadline()

  await clickSave()

  await waitFor(() => {
    expect(deadlineField).toHaveAccessibleDescription(
      'Elige hasta cuándo se puede responder.',
    )
  })
  expect(deadlineField).toBeInvalid()
  expect(deadlineField).toHaveFocus()
  expect(sent).toEqual([])
})

it.each(['2026-12-09', '2026-12-20'])(
  'does not save with a deadline on %s, which is out of the days between today and the gig',
  async (day) => {
    const sent: unknown[] = []
    withWhatIsChangedSentTo(sent)
    render(<Page />)
    await typeDeadline(day)

    await clickSave()

    const deadlineField = await screen.findByLabelText(/fecha límite/i)
    await waitFor(() => {
      expect(deadlineField).toHaveAccessibleDescription(
        'Elige un día entre hoy y el del concierto.',
      )
    })
    expect(sent).toEqual([])
  },
)

it('asks what it is played with when that plan B is marked and left empty', async () => {
  render(<Page />)
  await chooseOption(/se toca con otra cosa/i)

  await clickSave()

  const playedWithField = await screen.findByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(playedWithField).toHaveFocus()
  })
  expect(playedWithField).toHaveAccessibleDescription(
    'Escribe con qué se toca.',
  )
})
