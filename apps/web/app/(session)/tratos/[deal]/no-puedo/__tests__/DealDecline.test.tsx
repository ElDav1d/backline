import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickDecline } from './helpers'
import { tokenMock } from './mocks'

function withDeclining() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/decline`, () => HttpResponse.json({})),
  )
}

function withDecliningFailing() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/decline`, () =>
      HttpResponse.json({ code: 'email_not_sent' }, { status: 503 }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('asks whether the piece cannot be brought', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: '¿No puedes llevar tu pantalla de bajo?',
  })
  expect(title).toBeInTheDocument()
})

it('says whoever organizes will be told', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Le avisaremos a Organizer A, que organiza, para que elija otra respuesta. Este trato dejará de valer para ti.',
  )
  expect(said).toBeInTheDocument()
})

it('goes back to the deal without saying anything', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Te han elegido' })
  expect(back).toHaveAttribute('href', `/tratos/1?token=${tokenMock}`)
})

it('says it cannot be brought and goes back to the deal', async () => {
  withDeclining()
  render(<Page />)

  await clickDecline()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/tratos/1?token=${tokenMock}`)
  })
})

it('says it could not tell whoever organizes when it fails', async () => {
  withDecliningFailing()
  render(<Page />)

  await clickDecline()

  const notice = await screen.findByText(
    'No se ha podido avisar a Organizer A. Vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})
