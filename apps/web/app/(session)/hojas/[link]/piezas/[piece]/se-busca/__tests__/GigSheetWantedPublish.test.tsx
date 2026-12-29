import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import {
  chooseOption,
  chooseWhoProvides,
  clickBackToThePiece,
  clickPublish,
  clickWhilePublishing,
  typeDeadline,
  typePlayedWith,
} from './helpers'
import { gigSheetMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, piece: '1' }
  // Today is 10 December 2026; the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

// Notes in `sent` what the page asks the API to publish.
function withWhatIsPublishedSentTo(sent: unknown[]) {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/wanted`,
      async ({ params, request }) => {
        sent.push({ piece: params.piece, body: await request.json() })
        return HttpResponse.json({}, { status: 201 })
      },
    ),
  )
}

function withPublishFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/wanted`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withPublishPending() {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/pieces/:piece/wanted`, async () => {
      await delay('infinite')
      return HttpResponse.json({}, { status: 201 })
    }),
  )
}

// Notes in `regenerated` the wanted whose public page the web is asked to
// generate again, and the city whose board changes with it.
function withThePublicPageRegeneratedIn(regenerated: string[]) {
  server.use(
    http.post('/se-busca/:wanted/regenerar', ({ params, request }) => {
      const city = new URL(request.url).searchParams.get('ciudad')
      regenerated.push(`${String(params.wanted)} ${String(city)}`)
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

const title = /publicar un «se busca»/i

it('shows what the sheet already knows of the piece, and does not ask for it again', async () => {
  render(<Page />)

  const what = await screen.findByRole('region', { name: /lo que se busca/i })
  const pieceName = within(what).getByText('Bass cabinet')
  const specs = within(what).getByText('4×10, a 8 Ω')
  const where = within(what).getByText(
    /sábado 19 de diciembre, venue a, city a/i,
  )
  const whoSees = within(what).getByText(/nunca nombres ni teléfonos/i)
  const fields = screen.queryByRole('textbox')
  expect(pieceName).toBeInTheDocument()
  expect(specs).toBeInTheDocument()
  expect(where).toBeInTheDocument()
  expect(whoSees).toBeInTheDocument()
  expect(fields).not.toBeInTheDocument()
})

it('has no price to ask for', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: title })
  const priceField = screen.queryByLabelText(/precio|€/i)
  expect(priceField).not.toBeInTheDocument()
})

it('sends a plan B in which a band provides the piece', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/band b/i)

  await clickPublish()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    {
      piece: '1',
      body: {
        deadline: '2026-12-12T22:59:00.000Z',
        plan_b: { provided_by: 'band', band: 2 },
      },
    },
  ])
})

it('sends a plan B in which the venue provides the piece', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-19')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/la sala/i)

  await clickPublish()

  await waitFor(() => {
    expect(sent).toMatchObject([
      { body: { plan_b: { provided_by: 'venue', band: null } } },
    ])
  })
})

it('sends a plan B that says what it is played with', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-10')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('  El combo de la sala ')

  await clickPublish()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toMatchObject([
    { body: { plan_b: { played_with: 'El combo de la sala' } } },
  ])
})

it('shows the field of the plan B under the option that is marked', async () => {
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: title })
  const noWhoYet = screen.queryByRole('combobox')
  const noPlayedWithYet = screen.queryByRole('textbox')
  expect(noWhoYet).not.toBeInTheDocument()
  expect(noPlayedWithYet).not.toBeInTheDocument()

  await chooseOption(/la pone alguien del cartel o la sala/i)
  const whoField = screen.getByRole('combobox', { name: /quién la pone/i })
  const whoOptions = within(whoField).getAllByRole('option')
  const playedWithHidden = screen.queryByRole('textbox')
  expect(whoOptions.map((option) => option.textContent)).toEqual([
    'Elige quién la pone',
    'Band A',
    'Band B',
    'La sala',
  ])
  expect(playedWithHidden).not.toBeInTheDocument()

  await chooseOption(/se toca con otra cosa/i)
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  const whoHidden = screen.queryByRole('combobox')
  expect(playedWithField).toBeInTheDocument()
  expect(whoHidden).not.toBeInTheDocument()
})

it('does not publish without a deadline and a plan B, and says what is missing', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  render(<Page />)

  await clickPublish()

  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  const planB = screen.getByRole('group', {
    name: /¿qué pasa con la pieza si no hay trato\?/i,
  })
  expect(deadlineField).toBeInvalid()
  expect(deadlineField).toHaveFocus()
  expect(deadlineField).toHaveAccessibleDescription(
    'Elige hasta cuándo se puede responder.',
  )
  expect(planB).toHaveAccessibleDescription('Elige el plan B.')
  expect(sent).toEqual([])
  expect(navigation.push).not.toHaveBeenCalled()
})

it('puts the focus on the plan B when only it is missing', async () => {
  render(<Page />)
  await typeDeadline('2026-12-12')

  await clickPublish()

  const firstOption = await screen.findByRole('radio', {
    name: /la pone alguien del cartel o la sala/i,
  })
  await waitFor(() => {
    expect(firstOption).toHaveFocus()
  })
})

it('asks who provides the piece under the option that is marked', async () => {
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/la pone alguien del cartel o la sala/i)

  await clickPublish()

  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  await waitFor(() => {
    expect(whoField).toHaveFocus()
  })
  expect(whoField).toBeInvalid()
  expect(whoField).toHaveAccessibleDescription('Elige quién pone la pieza.')
})

it('asks what it is played with under the option that is marked', async () => {
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/se toca con otra cosa/i)

  await clickPublish()

  const playedWithField = await screen.findByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(playedWithField).toHaveFocus()
  })
  expect(playedWithField).toBeInvalid()
  expect(playedWithField).toHaveAccessibleDescription(
    'Escribe con qué se toca.',
  )
})

it.each(['2026-12-09', '2026-12-20'])(
  'does not publish with a deadline on %s, which is out of the days between today and the gig',
  async (day) => {
    const sent: unknown[] = []
    withWhatIsPublishedSentTo(sent)
    render(<Page />)
    await typeDeadline(day)
    await chooseOption(/se toca con otra cosa/i)
    await typePlayedWith('El combo de la sala')

    await clickPublish()

    const deadlineField = await screen.findByLabelText(/fecha límite/i)
    await waitFor(() => {
      expect(deadlineField).toHaveAccessibleDescription(
        'Elige un día entre hoy y el del concierto.',
      )
    })
    expect(sent).toEqual([])
  },
)

it('keeps what was written and says it could not publish when the API fails', async () => {
  withPublishFailing()
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')

  await clickPublish()

  const notice = await screen.findByRole('alert')
  const deadlineField = screen.getByLabelText(/fecha límite/i)
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido publicar/i)
  })
  expect(notice.parentElement).toHaveFocus()
  expect(deadlineField).toHaveValue('2026-12-12')
  expect(playedWithField).toHaveValue('El combo de la sala')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says it is publishing, and does not let it be pressed again', async () => {
  withPublishPending()
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')
  await clickPublish()

  const publishingButton = await screen.findByRole('button', {
    name: /publicando…/i,
  })
  expect(publishingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhilePublishing(publishingButton)
  const stillPublishingButton = screen.getByRole('button', {
    name: /publicando…/i,
  })
  expect(stillPublishingButton).toHaveAttribute('aria-disabled', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('goes back to the piece without publishing anything', async () => {
  render(<Page />)

  await clickBackToThePiece()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/piezas/1`)
})

it('says it could not open the sheet when it does not arrive, and offers nothing to publish', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const publishButton = screen.queryByRole('button', { name: /publicar/i })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  expect(publishButton).not.toBeInTheDocument()
})

it('has the public page of the wanted generated once it is published', async () => {
  const generated: string[] = []
  withThePublicPageRegeneratedIn(generated)
  render(<Page />)
  await typeDeadline('2026-12-19')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/la sala/i)

  await clickPublish()

  await waitFor(() => {
    expect(generated).toEqual(['7 City A'])
  })
})

// The gig is on `day`, and today is the first of that month, at noon.
function withTheGigOn(day: string) {
  vi.setSystemTime(new Date(`${day.slice(0, 8)}01T12:00:00Z`))
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({ ...gigSheetMock, gig_date: day }),
    ),
  )
}

it('does not publish when what it is played with is only blanks', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  render(<Page />)
  await typeDeadline('2026-12-12')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('   ')

  await clickPublish()

  const playedWithField = await screen.findByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(playedWithField).toBeInvalid()
  })
  expect(sent).toEqual([])
})

it('puts the deadline in summer at the end of that day at the venue', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  withTheGigOn('2030-07-20')
  render(<Page />)
  await typeDeadline('2030-07-20')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/la sala/i)

  await clickPublish()

  await waitFor(() => {
    expect(sent).toMatchObject([
      { body: { deadline: '2030-07-20T21:59:00.000Z' } },
    ])
  })
})

it('puts the deadline on the last day of winter time at the end of that day at the venue', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  withTheGigOn('2030-03-31')
  render(<Page />)
  await typeDeadline('2030-03-31')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/la sala/i)

  await clickPublish()

  await waitFor(() => {
    expect(sent).toMatchObject([
      { body: { deadline: '2030-03-31T21:59:00.000Z' } },
    ])
  })
})

it('puts the deadline on the last day of summer time at the end of that day at the venue', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  withTheGigOn('2030-10-27')
  render(<Page />)
  await typeDeadline('2030-10-27')
  await chooseOption(/la pone alguien del cartel o la sala/i)
  await chooseWhoProvides(/la sala/i)

  await clickPublish()

  await waitFor(() => {
    expect(sent).toMatchObject([
      { body: { deadline: '2030-10-27T22:59:00.000Z' } },
    ])
  })
})

it('takes today as the day at the venue, which is already the next one late at night', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  vi.setSystemTime(new Date('2026-12-09T23:30:00Z'))
  render(<Page />)
  await typeDeadline('2026-12-09')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')

  await clickPublish()

  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  await waitFor(() => {
    expect(deadlineField).toHaveAccessibleDescription(
      'Elige un día entre hoy y el del concierto.',
    )
  })
  expect(sent).toEqual([])
})

it('takes today as the day at the venue, which is still the same one at half past ten at night', async () => {
  const sent: unknown[] = []
  withWhatIsPublishedSentTo(sent)
  vi.setSystemTime(new Date('2026-12-09T22:30:00Z'))
  render(<Page />)
  await typeDeadline('2026-12-09')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')

  await clickPublish()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toHaveLength(1)
})
