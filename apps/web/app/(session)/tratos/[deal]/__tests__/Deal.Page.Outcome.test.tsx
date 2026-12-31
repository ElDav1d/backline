import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import {
  chooseOutcome,
  clickMark,
  tickReason,
  writeWhatHappened,
} from './helpers'
import {
  afterGigChangedMock,
  afterGigMock,
  afterGigUnconfirmedMock,
  markedFailedManyMock,
  markedFailedMock,
  markedFailedOnlyOtherMock,
  markedFailedOtherFirstMock,
  markedFailedWithNoteMock,
  markedFulfilledMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// Marking works: what the page sends is kept, and from then the deal is read
// as it says.
function withMarking(read: object) {
  const sent: unknown[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, async ({ request }) => {
      sent.push(await request.json())
      withDeal(read)
      return HttpResponse.json(read)
    }),
  )
  return sent
}

function withMarkingPending() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, async () => {
      await delay('infinite')
      return HttpResponse.json(markedFulfilledMock)
    }),
  )
}

function withMarkingFailing() {
  server.use(
    http.post(
      `${API_BASE}/deals/:deal/outcome`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

// The first time it fails, and the second one it works.
function withMarkingFailingOnce() {
  let attempts = 0
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, () => {
      attempts += 1
      if (attempts === 1) return new HttpResponse(null, { status: 500 })
      withDeal(markedFulfilledMock)
      return HttpResponse.json(markedFulfilledMock)
    }),
  )
}

// The page is read: it asks the question about the lineup.
async function pageIsRead() {
  return screen.findByRole('heading', {
    level: 2,
    name: '¿Cumplió el cartel con lo acordado?',
  })
}

// What was marked is told, once it is saved and the deal is read again.
async function theMarkedSentenceIs(text: string) {
  await waitFor(() => {
    const sentence = screen.getByText(text)
    expect(sentence).toBeInTheDocument()
  })
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(afterGigMock)
})

it('asks whether the lineup fulfilled the deal', async () => {
  render(<Page />)

  const question = await pageIsRead()
  expect(question).toBeInTheDocument()
})

it('says what fulfilling is for whoever rents the piece', async () => {
  render(<Page />)

  await pageIsRead()
  const whatIs = screen.getByText(
    'Te pagaron los 40 € en mano y recogiste tu pantalla de bajo tal como estaba.',
  )
  expect(whatIs).toBeInTheDocument()
})

it('gives the two options, unchosen, in a group that says the question', async () => {
  render(<Page />)

  const group = await screen.findByRole('group', {
    name: '¿Cumplió el cartel con lo acordado?',
  })
  const fulfilled = within(group).getByRole('radio', { name: 'Sí, cumplió' })
  const failed = within(group).getByRole('radio', { name: 'No, falló' })
  expect(fulfilled).not.toBeChecked()
  expect(failed).not.toBeChecked()
})

it('promises that nobody else sees it and that it is not changed', async () => {
  render(<Page />)

  await pageIsRead()
  const promise = screen.getByText(
    'Se guarda con el trato. Ana no lo ve, ni nadie de fuera. No se puede cambiar después.',
  )
  expect(promise).toBeInTheDocument()
})

it('marks it with a button, without a screen to confirm', async () => {
  render(<Page />)

  const mark = await screen.findByRole('button', {
    name: 'Marcar el resultado',
  })
  expect(mark).toBeEnabled()
})

it('says the deal is reconfirmed', async () => {
  render(<Page />)

  await pageIsRead()
  const label = screen.getByText('Reconfirmado')
  expect(label).toBeInTheDocument()
})

it('says the deal was not reconfirmed, when it never was', async () => {
  withDeal(afterGigUnconfirmedMock)
  render(<Page />)

  await pageIsRead()
  const label = screen.getByText('Sin reconfirmar')
  expect(label).toBeInTheDocument()
})

it('says what the gig was and the deal, whether it was reconfirmed or not', async () => {
  withDeal(afterGigUnconfirmedMock)
  render(<Page />)

  await pageIsRead()
  const gig = screen.getByText(
    'El concierto fue el sábado 19 de diciembre, en La sala. El trato: llevar tu pantalla de bajo y cobrar 40 € en mano.',
  )
  expect(gig).toBeInTheDocument()
})

it('has no times to read the day after the gig', async () => {
  render(<Page />)

  await pageIsRead()
  const delivery = screen.queryByText('Entregas a las')
  expect(delivery).not.toBeInTheDocument()
})

it('has nothing for the day the day after the gig', async () => {
  render(<Page />)

  await pageIsRead()
  const forTheDay = screen.queryByRole('region', { name: 'Para el día' })
  expect(forTheDay).not.toBeInTheDocument()
})

it('tells to choose one of the two when it is sent without choosing', async () => {
  withMarking(markedFulfilledMock)
  render(<Page />)

  await clickMark()

  const message = await screen.findByText('Elige una de las dos.')
  expect(message).toBeInTheDocument()
})

it('sends nothing when it is sent without choosing', async () => {
  const sent = withMarking(markedFulfilledMock)
  render(<Page />)

  await clickMark()

  const message = await screen.findByText('Elige una de las dos.')
  expect(message).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('sends that it was fulfilled', async () => {
  const sent = withMarking(markedFulfilledMock)
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  expect(sent).toEqual([{ outcome: 'fulfilled', reasons: [], note: '' }])
})

it('says what was marked, with the day', async () => {
  withDeal(markedFulfilledMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
})

it('has no options once it was marked', async () => {
  withDeal(markedFulfilledMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  const option = screen.queryByRole('radio')
  expect(option).not.toBeInTheDocument()
})

it('has no button once it was marked', async () => {
  withDeal(markedFulfilledMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  const mark = screen.queryByRole('button', { name: 'Marcar el resultado' })
  expect(mark).not.toBeInTheDocument()
})

it('does not show the reasons until it is chosen that it failed', async () => {
  render(<Page />)

  await pageIsRead()
  const reason = screen.queryByRole('checkbox')
  expect(reason).not.toBeInTheDocument()
})

it('does not show the reasons when it is chosen that it was fulfilled', async () => {
  render(<Page />)

  await chooseOutcome('Sí, cumplió')

  const reason = screen.queryByRole('checkbox')
  expect(reason).not.toBeInTheDocument()
})

it('asks what failed, with the reasons of whoever rents the piece', async () => {
  render(<Page />)

  await chooseOutcome('No, falló')

  const group = await screen.findByRole('group', {
    name: '¿Qué falló? Marca todo lo que pasó.',
  })
  const paid = within(group).getByRole('checkbox', {
    name: 'No me pagaron lo acordado',
  })
  const damaged = within(group).getByRole('checkbox', {
    name: 'Me devolvieron la pieza dañada',
  })
  const onTime = within(group).getByRole('checkbox', {
    name: 'No estaban a la hora acordada',
  })
  const other = within(group).getByRole('checkbox', { name: 'Otro motivo' })
  const boxes = within(group).getAllByRole('checkbox')
  expect(boxes).toEqual([paid, damaged, onTime, other])
})

it('lets tell what happened, if they want', async () => {
  render(<Page />)

  await chooseOutcome('No, falló')

  const field = await screen.findByRole('textbox', {
    name: 'Si quieres, cuenta qué pasó',
  })
  expect(field).toBeInTheDocument()
})

it('asks for at least one reason when it failed, and the text is not enough', async () => {
  withMarking(markedFailedMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await writeWhatHappened('Nos dejaron esperando')
  await clickMark()

  const message = await screen.findByText('Marca al menos un motivo.')
  expect(message).toBeInTheDocument()
})

it('sends nothing when it failed without a reason', async () => {
  const sent = withMarking(markedFailedMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await clickMark()

  const message = await screen.findByText('Marca al menos un motivo.')
  expect(message).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('sends the reasons ticked and what was written', async () => {
  const sent = withMarking(markedFailedManyMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await tickReason('No me pagaron lo acordado')
  await tickReason('No estaban a la hora acordada')
  await writeWhatHappened('Nos dejaron esperando')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado, no estaban a la hora acordada y algo más.',
  )
  expect(sent).toEqual([
    {
      outcome: 'failed',
      reasons: ['not_paid', 'not_on_time'],
      note: 'Nos dejaron esperando',
    },
  ])
})

it('does not send a reason that was ticked and unticked', async () => {
  const sent = withMarking(markedFailedMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await tickReason('Otro motivo')
  await tickReason('Otro motivo')
  await tickReason('No me pagaron lo acordado')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado.',
  )
  expect(sent).toEqual([{ outcome: 'failed', reasons: ['not_paid'], note: '' }])
})

it('sends no reasons when it was fulfilled after choosing that it failed', async () => {
  const sent = withMarking(markedFulfilledMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await tickReason('Otro motivo')
  await writeWhatHappened('Algo pasó')
  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  expect(sent).toEqual([{ outcome: 'fulfilled', reasons: [], note: '' }])
})

it('says what was marked when it failed, with its reason', async () => {
  withDeal(markedFailedMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado.',
  )
})

it('says every reason that was marked when there are several', async () => {
  withDeal(markedFailedManyMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado, no estaban a la hora acordada y algo más.',
  )
})

it('ends the sentence with «algo más» although «Otro motivo» was ticked first', async () => {
  withDeal(markedFailedOtherFirstMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado y algo más.',
  )
})

it('ends the sentence in the day when «Otro motivo» is the only reason', async () => {
  withDeal(markedFailedOnlyOtherMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre.',
  )
})

it('says the text that was written, in quotes, under the sentence', async () => {
  withMarking(markedFailedWithNoteMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await tickReason('No me pagaron lo acordado')
  await writeWhatHappened('Me dieron 30 € en vez de 40.')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado.',
  )
  const sentence = screen.getByText(/Marcaste que el cartel falló/)
  expect(sentence.nextElementSibling).toHaveTextContent(
    'Escribiste: «Me dieron 30 € en vez de 40.»',
  )
})

it('has no paragraph for the text when nothing was written', async () => {
  withDeal(markedFailedMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que el cartel falló, el domingo 20 de diciembre: no te pagaron lo acordado.',
  )
  const written = screen.queryByText(/Escribiste/)
  expect(written).not.toBeInTheDocument()
})

it('says it is saving while it waits', async () => {
  withMarkingPending()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  const waiting = await screen.findByRole('button', { name: 'Guardando…' })
  expect(waiting).toBeInTheDocument()
})

it('says it could not save, and keeps what was chosen', async () => {
  withMarkingFailing()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  const notice = await screen.findByText(
    'No se ha podido guardar el resultado. Vuelve a intentarlo.',
  )
  const fulfilled = screen.getByRole('radio', { name: 'Sí, cumplió' })
  expect(notice).toBeInTheDocument()
  expect(fulfilled).toBeChecked()
})

it('can try again after it could not save', async () => {
  withMarkingFailingOnce()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()
  const notice = await screen.findByText(/No se ha podido guardar el resultado/)
  expect(notice).toBeInTheDocument()
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
})

it('gives the focus to the first option when it is sent without choosing', async () => {
  withMarking(markedFulfilledMock)
  render(<Page />)

  await clickMark()

  const fulfilled = await screen.findByRole('radio', { name: 'Sí, cumplió' })
  await waitFor(() => {
    expect(fulfilled).toHaveFocus()
  })
})

it('gives the focus to the first reason when it failed without one', async () => {
  withMarking(markedFailedMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await clickMark()

  const firstReason = await screen.findByRole('checkbox', {
    name: 'No me pagaron lo acordado',
  })
  await waitFor(() => {
    expect(firstReason).toHaveFocus()
  })
})

it('gives the focus to the notice when it could not save', async () => {
  withMarkingFailing()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
})

// Marking fails, but the deal that is read again says it was marked: by
// another tab, or the answer got lost.
function withMarkingLostButMarked() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, () => {
      withDeal(markedFulfilledMock)
      return new HttpResponse(null, { status: 409 })
    }),
  )
}

function withDealRefused() {
  server.use(
    http.get(
      `${API_BASE}/deals/:deal`,
      () => new HttpResponse(null, { status: 403 }),
    ),
  )
}

// The session ran out: marking is refused, and so is reading the deal again.
function withTheSessionLost() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, () => {
      withDealRefused()
      return new HttpResponse(null, { status: 403 })
    }),
  )
}

it('does not say it could not save when the deal says it was marked', async () => {
  withMarkingLostButMarked()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  const notice = screen.queryByText(/No se ha podido guardar el resultado/)
  expect(notice).not.toBeInTheDocument()
})

it('gives the focus to the sentence when the deal says it was marked although the answer got lost', async () => {
  withMarkingLostButMarked()
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  const sentence = screen.getByText(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  await waitFor(() => {
    expect(sentence).toHaveFocus()
  })
})

it('gives the focus to the sentence that says what was marked', async () => {
  withMarking(markedFulfilledMock)
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  const sentence = screen.getByText(
    'Marcaste que el cartel cumplió, el domingo 20 de diciembre. Gente seria.',
  )
  await waitFor(() => {
    expect(sentence).toHaveFocus()
  })
})

it('takes away «Elige una de las dos.» once one is chosen', async () => {
  render(<Page />)
  await clickMark()
  await screen.findByRole('group', {
    name: '¿Cumplió el cartel con lo acordado?',
    description: 'Elige una de las dos.',
  })

  await chooseOutcome('Sí, cumplió')

  const message = screen.queryByText('Elige una de las dos.')
  expect(message).not.toBeInTheDocument()
})

it('takes away «Marca al menos un motivo.» once a reason is ticked', async () => {
  render(<Page />)
  await chooseOutcome('No, falló')
  await clickMark()
  await screen.findByRole('group', {
    name: '¿Qué falló? Marca todo lo que pasó.',
    description: 'Marca al menos un motivo.',
  })

  await tickReason('No me pagaron lo acordado')

  const message = screen.queryByText('Marca al menos un motivo.')
  expect(message).not.toBeInTheDocument()
})

it('brings the message of a reason missing into view', async () => {
  const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView')
  render(<Page />)
  await chooseOutcome('No, falló')

  await clickMark()

  const message = await screen.findByText('Marca al menos un motivo.')
  await waitFor(() => {
    expect(scrolled.mock.contexts).toContain(message.parentElement)
  })
})

it('sends whoever lost the session to identify themselves without waiting', async () => {
  withTheSessionLost()
  render(<Page />)
  await chooseOutcome('Sí, cumplió')

  await clickMark()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(
      '/sign-in?volver=%2Ftratos%2F1%3Fidentificado',
    )
  })
})

it('says the deal was not reconfirmed when a time changed and nobody reconfirmed it again', async () => {
  withDeal(afterGigChangedMock)
  render(<Page />)

  await pageIsRead()
  const label = screen.getByText('Sin reconfirmar')
  expect(label).toBeInTheDocument()
})

it('still asks for a reason after going to «Sí, cumplió» and back without ticking one', async () => {
  render(<Page />)
  await chooseOutcome('No, falló')
  await clickMark()
  await screen.findByRole('group', {
    name: '¿Qué falló? Marca todo lo que pasó.',
    description: 'Marca al menos un motivo.',
  })

  await chooseOutcome('Sí, cumplió')
  await chooseOutcome('No, falló')

  const message = await screen.findByText('Marca al menos un motivo.')
  expect(message).toBeInTheDocument()
})
