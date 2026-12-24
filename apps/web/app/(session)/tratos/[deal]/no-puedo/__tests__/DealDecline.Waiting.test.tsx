import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { dealMock } from './mocks'

function withTheLinkUnanswered() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, async () => {
      await delay('infinite')
      return HttpResponse.json(dealMock)
    }),
  )
}

// The link does not open, and counts how many times it was tried.
function withTheLinkFailing() {
  const tries: number[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () => {
      tries.push(tries.length + 1)
      return HttpResponse.json(
        { code: 'internal_server_error' },
        { status: 500 },
      )
    }),
  )
  return tries
}

function withTheLinkAnswering(status: number, body: object) {
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () =>
      HttpResponse.json(body, { status }),
    ),
  )
}

function withTheOrganizerUnnamed() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () =>
      HttpResponse.json({
        ...dealMock,
        terms: { ...dealMock.terms, organizer_name: null },
      }),
    ),
  )
}

function expectNoFailureSaid() {
  const notice = screen.queryByText(/no se ha podido cargar el trato/i)
  expect(notice).not.toBeInTheDocument()
}

function expectNothingToDecline() {
  const sentence = screen.queryByText(/le avisaremos/i)
  const warning = screen.queryByText(/no se puede deshacer/i)
  const decline = screen.queryByRole('button', { name: 'No puedo llevarla' })
  expect(sentence).not.toBeInTheDocument()
  expect(warning).not.toBeInTheDocument()
  expect(decline).not.toBeInTheDocument()
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('waits for the deal without writing its sentences', async () => {
  withTheLinkUnanswered()
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'El trato',
  })
  expect(title).toBeInTheDocument()
  expectNoFailureSaid()
  expectNothingToDecline()
})

it('says the deal could not be opened when the link fails', async () => {
  withTheLinkFailing()
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
  expectNothingToDecline()
})

it('opens the link again when asked to try again', async () => {
  const tries = withTheLinkFailing()
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })
  const before = tries.length

  await clickTryAgain()

  await waitFor(() => {
    expect(tries).toHaveLength(before + 1)
  })
})

it('says the deal could not be opened when it cannot be declined any more', async () => {
  withTheLinkAnswering(403, {
    code: 'deal_declined',
    deal_gone: {
      gig_date: '2026-12-19',
      venue: 'Venue A',
      city: 'City A',
      piece: 'pantalla de bajo',
      specs: '4×10, a 8 Ω. Con ruedas.',
    },
  })
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
  expectNothingToDecline()
})

it('says the deal could not be opened when the link is closed', async () => {
  withTheLinkAnswering(404, { code: 'not_found' })
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})

it('writes the name of whoever organizes only once it is read', async () => {
  render(<Page />)

  const said = await screen.findByText(/^Le avisaremos a Organizer A, que /)
  expect(said).toBeInTheDocument()
  expectNoFailureSaid()
})

it('does not leave a gap when whoever organizes has no name', async () => {
  withTheOrganizerUnnamed()
  render(<Page />)

  const said = await screen.findByText(/^Le avisaremos a Quien organiza, que /)
  expect(said).toBeInTheDocument()
})
