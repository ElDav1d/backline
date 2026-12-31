import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, waitFor } from '@/testing/render'
import Page from '../page'
import {
  chooseOption,
  chooseWhoProvides,
  clickSave,
  typeDeadline,
  typePlayedWith,
} from './helpers'
import { linkMock, otherSheetMock, venueSheetMock } from './mocks'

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

function withTheSheetOf(sheet: components['schemas']['GigSheetResponse']) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

// Notes in `regenerated` the wanted whose public page the web is asked to
// generate again.
function withThePublicPageRegeneratedIn(regenerated: string[]) {
  server.use(
    http.post('/se-busca/:wanted/regenerar', ({ params }) => {
      regenerated.push(String(params.wanted))
      return new HttpResponse(null, { status: 204 })
    }),
  )
}

it('changes only the deadline, and goes back to the wanted', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-16')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([{ deadline: '2026-12-16T22:59:00.000Z' }])
})

it('changes only the plan B to another band', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await chooseWhoProvides(/band a/i)

  await clickSave()

  await waitFor(() => {
    expect(sent).toEqual([
      { deadline: null, plan_b: { provided_by: 'band', band: 1 } },
    ])
  })
})

it('changes the plan B to what it is played with', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('  El combo de la sala ')

  await clickSave()

  await waitFor(() => {
    expect(sent).toEqual([
      { deadline: null, plan_b: { played_with: 'El combo de la sala' } },
    ])
  })
})

it('changes the deadline and the plan B together, in one request', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-19')
  await chooseWhoProvides(/la sala/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([
    {
      deadline: '2026-12-19T22:59:00.000Z',
      plan_b: { provided_by: 'venue', band: null },
    },
  ])
})

it('changes it before anybody has replied', async () => {
  const sent: unknown[] = []
  withTheSheetOf(venueSheetMock)
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-10')

  await clickSave()

  await waitFor(() => {
    expect(sent).toEqual([{ deadline: '2026-12-10T22:59:00.000Z' }])
  })
})

it('sends nothing when nothing was changed, and goes back to the wanted', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([])
})

it('has the public page of the wanted generated again once it is changed', async () => {
  const generated: string[] = []
  withThePublicPageRegeneratedIn(generated)
  render(<Page />)
  await typeDeadline('2026-12-16')

  await clickSave()

  await waitFor(() => {
    expect(generated).toEqual(['7'])
  })
})

it('changes what it is played with', async () => {
  const sent: unknown[] = []
  withTheSheetOf(otherSheetMock)
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typePlayedWith('El combo de la sala')

  await clickSave()

  await waitFor(() => {
    expect(sent).toEqual([
      { deadline: null, plan_b: { played_with: 'El combo de la sala' } },
    ])
  })
})

it('does not send what it is played with when only the deadline changes', async () => {
  const sent: unknown[] = []
  withTheSheetOf(otherSheetMock)
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-16')

  await clickSave()

  await waitFor(() => {
    expect(sent).toEqual([{ deadline: '2026-12-16T22:59:00.000Z' }])
  })
})

it('sends nothing when what it is played with only gets blanks around it', async () => {
  const sent: unknown[] = []
  withTheSheetOf(otherSheetMock)
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await typePlayedWith(' Una pantalla prestada ')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([])
})
