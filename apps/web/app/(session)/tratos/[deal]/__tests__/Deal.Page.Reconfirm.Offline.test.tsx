import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { act, render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickReconfirm, moveBack } from './helpers'
import { reconfirmedMock, toReconfirmMock } from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// Whoever reconfirms has the deal in front of them, and then the signal goes:
// nothing arrives, and the browser says so.
async function theSignalGoes() {
  await screen.findByRole('button', { name: 'Reconfirmar' })
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.error()),
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, () =>
      HttpResponse.error(),
    ),
  )
  act(() => {
    window.dispatchEvent(new Event('offline'))
  })
}

// The signal comes back, and reconfirming would work. Whoever organizes has
// changed the time of delivery since, which tells that the deal was read again.
function theSignalComesBack() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  withDeal({ ...toReconfirmMock, delivery_time: '16:30:00' })
  withReconfirming()
  act(() => {
    window.dispatchEvent(new Event('online'))
  })
}

function withReconfirming() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, () => {
      withDeal(reconfirmedMock)
      return HttpResponse.json(reconfirmedMock)
    }),
  )
}

// The signal goes while the reconfirmation is on its way: the browser still
// saw it when it was sent.
function withTheSignalGoingMidway() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
      act(() => {
        window.dispatchEvent(new Event('offline'))
      })
      return HttpResponse.error()
    }),
  )
}

// The browser says there is no signal, and the API answers.
function withReconfirmingRefused() {
  server.use(
    http.post(
      `${API_BASE}/deals/:deal/reconfirmation`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

// The reconfirmation arrives and its answer gets lost: the deal, read again,
// says it is reconfirmed.
function withTheAnswerLost() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/reconfirmation`, () => {
      withDeal(reconfirmedMock)
      return HttpResponse.error()
    }),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(toReconfirmMock)
})

it('says it is not reconfirmed yet when there is no signal', async () => {
  render(<Page />)
  await theSignalGoes()

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(
      'Sin conexión. Todavía no has reconfirmado: vuelve a intentarlo cuando la recuperes.',
    )
  })
})

it('moves the focus to the notice when there is no signal to reconfirm', async () => {
  render(<Page />)
  await theSignalGoes()

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
})

it('keeps the button to reconfirm active without signal', async () => {
  render(<Page />)
  await theSignalGoes()

  await clickReconfirm()

  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).not.toHaveAttribute('aria-disabled')
})

it('does not reconfirm on its own once the signal is back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()
  await screen.findByRole('button', { name: 'Reconfirmar' })

  theSignalComesBack()

  const delivery = await screen.findByText('Entregas a las')
  await waitFor(() => {
    expect(delivery.nextElementSibling).toHaveTextContent('16:30')
  })
  const label = screen.queryByText('Reconfirmado')
  expect(label).not.toBeInTheDocument()
})

it('stops saying there is no signal once the signal is back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/^Sin conexión\./)
  })

  theSignalComesBack()

  await waitFor(() => {
    expect(alert).toBeEmptyDOMElement()
  })
})

it('keeps the button to reconfirm active once the signal is back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()

  theSignalComesBack()

  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  expect(reconfirm).not.toHaveAttribute('aria-disabled')
})

it('moves the focus from the notice to the button to reconfirm once the signal is back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })

  theSignalComesBack()

  const reconfirm = await screen.findByRole('button', { name: 'Reconfirmar' })
  await waitFor(() => {
    expect(reconfirm).toHaveFocus()
  })
})

it('leaves the focus where it was, out of the notice, once the signal is back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
  await moveBack()

  theSignalComesBack()

  await waitFor(() => {
    expect(alert).toBeEmptyDOMElement()
  })
  const brand = screen.getByRole('link', { name: 'bookliner, tus conciertos' })
  expect(brand).toHaveFocus()
})

it('still says it could not reconfirm once the signal that went midway is back', async () => {
  withTheSignalGoingMidway()
  render(<Page />)
  await clickReconfirm()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/^No se ha podido reconfirmar\./)
  })

  theSignalComesBack()

  const delivery = await screen.findByText('Entregas a las')
  await waitFor(() => {
    expect(delivery.nextElementSibling).toHaveTextContent('16:30')
  })
  expect(alert).toHaveTextContent(
    'No se ha podido reconfirmar. Vuelve a intentarlo.',
  )
})

it('reconfirms when it is tried again with the signal back', async () => {
  render(<Page />)
  await theSignalGoes()
  await clickReconfirm()
  await screen.findByRole('button', { name: 'Reconfirmar' })
  theSignalComesBack()

  await clickReconfirm()

  const label = await screen.findByText('Reconfirmado')
  expect(label).toBeInTheDocument()
})

it('does not say it is not reconfirmed when the signal goes midway', async () => {
  withTheSignalGoingMidway()
  render(<Page />)

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(
      'No se ha podido reconfirmar. Vuelve a intentarlo.',
    )
  })
})

it('says it could not reconfirm when it is refused and the browser is wrong about the signal', async () => {
  render(<Page />)
  await theSignalGoes()
  withReconfirmingRefused()

  await clickReconfirm()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(
      'No se ha podido reconfirmar. Vuelve a intentarlo.',
    )
  })
})

it('does not say it could not reconfirm once the deal says it is reconfirmed', async () => {
  withTheAnswerLost()
  render(<Page />)

  await clickReconfirm()

  await screen.findByRole('region', { name: 'Para el día' })
  const alert = screen.getByRole('alert')
  expect(alert).toBeEmptyDOMElement()
})
