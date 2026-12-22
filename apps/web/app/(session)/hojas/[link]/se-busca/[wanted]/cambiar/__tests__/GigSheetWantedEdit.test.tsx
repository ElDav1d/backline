import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  chooseOption,
  chooseWhoProvides,
  clickBackToTheWanted,
  clickSave,
  clearDeadline,
  clickWhileSaving,
  typeDeadline,
  typePlayedWith,
} from './helpers'
import {
  askedPieceMock,
  closedSheetMock,
  gigSheetMock,
  linkMock,
  otherSheetMock,
  venueSheetMock,
} from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  // Today is 10 December 2026; the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

// Notes in `sent` what the page asks the API to change, and where.
function withWhatIsChangedSentTo(sent: unknown[]) {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/:what`,
      async ({ params, request }) => {
        sent.push({ what: params.what, body: await request.json() })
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

function withSavingFailing() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/:what`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// The API keeps the deadline it is given: the sheet it answers next has it.
function withTheDeadlineKept() {
  let kept: string | null = null
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`,
      async ({ request }) => {
        kept = ((await request.json()) as { deadline: string }).deadline
        return HttpResponse.json({})
      },
    ),
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        pieces: [
          {
            ...askedPieceMock,
            wanted: {
              ...askedPieceMock.wanted,
              deadline: kept ?? askedPieceMock.wanted.deadline,
            },
          },
        ],
      }),
    ),
  )
}

function withThePlanBFailing() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/plan-b`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withSavingPending() {
  server.use(
    http.put(`${API_BASE}/gig-sheets/:link/wanted/:wanted/:what`, async () => {
      await delay('infinite')
      return HttpResponse.json({})
    }),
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

function withTheSheetFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

const title = /cambiar la fecha límite o el plan b/i

it('opens with the title of the screen, and the focus on it', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', { level: 1, name: title })
  await waitFor(() => {
    expect(heading).toHaveFocus()
  })
})

it('opens with the published deadline', async () => {
  render(<Page />)

  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  expect(deadlineField).toHaveValue('2026-12-14')
})

it('opens with the plan B in which a band provides the piece', async () => {
  render(<Page />)

  const option = await screen.findByRole('radio', {
    name: /la pone alguien del cartel o la sala/i,
  })
  const whoField = screen.getByRole('combobox', { name: /quién la pone/i })
  expect(option).toBeChecked()
  expect(whoField).toHaveDisplayValue('Band B')
})

it('opens with the plan B in which the venue provides the piece', async () => {
  withTheSheetOf(venueSheetMock)
  render(<Page />)

  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  expect(whoField).toHaveDisplayValue('La sala')
})

it('opens with the plan B that says what it is played with', async () => {
  withTheSheetOf(otherSheetMock)
  render(<Page />)

  const option = await screen.findByRole('radio', {
    name: /se toca con otra cosa/i,
  })
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  expect(option).toBeChecked()
  expect(playedWithField).toHaveValue('Una pantalla prestada')
})

it('does not ask for the piece or its specs', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: title })
  const fields = screen.queryByRole('textbox')
  expect(fields).not.toBeInTheDocument()
})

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
  expect(sent).toEqual([
    { what: 'deadline', body: { deadline: '2026-12-16T22:59:00.000Z' } },
  ])
})

it('changes only the plan B to another band', async () => {
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)
  render(<Page />)
  await chooseWhoProvides(/band a/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([
    { what: 'plan-b', body: { provided_by: 'band', band: 1 } },
  ])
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
      { what: 'plan-b', body: { played_with: 'El combo de la sala' } },
    ])
  })
})

it('changes the deadline and the plan B together', async () => {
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
    { what: 'deadline', body: { deadline: '2026-12-19T22:59:00.000Z' } },
    { what: 'plan-b', body: { provided_by: 'venue', band: null } },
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
    expect(sent).toEqual([
      { what: 'deadline', body: { deadline: '2026-12-10T22:59:00.000Z' } },
    ])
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

it('keeps what was written and says it could not save when the API fails', async () => {
  withSavingFailing()
  render(<Page />)
  await typeDeadline('2026-12-16')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')

  await clickSave()

  const notice = await screen.findByRole('alert')
  const deadlineField = screen.getByLabelText(/fecha límite/i)
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido guardar/i)
  })
  expect(notice.parentElement).toHaveFocus()
  expect(deadlineField).toHaveValue('2026-12-16')
  expect(playedWithField).toHaveValue('El combo de la sala')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('sends only the plan B when trying again after the deadline was saved', async () => {
  withTheDeadlineKept()
  withThePlanBFailing()
  render(<Page />)
  await typeDeadline('2026-12-16')
  await chooseWhoProvides(/band a/i)
  await clickSave()
  await screen.findByRole('alert')
  const sent: unknown[] = []
  withWhatIsChangedSentTo(sent)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7`,
    )
  })
  expect(sent).toEqual([
    { what: 'plan-b', body: { provided_by: 'band', band: 1 } },
  ])
})

it('says it is saving, and does not let it be pressed again', async () => {
  withSavingPending()
  render(<Page />)
  await typeDeadline('2026-12-16')
  await clickSave()

  const savingButton = await screen.findByRole('button', {
    name: /guardando…/i,
  })
  expect(savingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhileSaving(savingButton)
  const stillSavingButton = screen.getByRole('button', {
    name: /guardando…/i,
  })
  expect(stillSavingButton).toHaveAttribute('aria-disabled', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('goes back to the wanted without saving anything', async () => {
  render(<Page />)

  await clickBackToTheWanted()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/se-busca/7`)
})

it('says it could not open the sheet when it does not arrive, and offers nothing to save', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  expect(saveButton).not.toBeInTheDocument()
})

it('offers nothing to save in a wanted that was closed', async () => {
  withTheSheetOf(closedSheetMock)
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  expect(notice).toBeInTheDocument()
  expect(saveButton).not.toBeInTheDocument()
})
