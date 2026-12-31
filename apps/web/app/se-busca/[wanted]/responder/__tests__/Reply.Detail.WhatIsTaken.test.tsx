import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import {
  clickSend,
  openThePage,
  paste,
  withTheWanted,
  withWhatIsSentNotedIn,
  write,
} from './helpers'
import { openWantedMock, today } from './mocks'

it('takes a price with two decimals', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40,50')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { price: '40.50' } }])
  })
})

it('takes a price of less than a euro', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '0,50')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { price: '0.50' } }])
  })
})

it('takes a price with blanks around it', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, ' 40 ')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { price: '40' } }])
  })
})

it('takes an address pasted with a non-breaking space after it', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await paste(/tu correo/i, 'ana@correo.es\u00a0')

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { email: 'ana@correo.es' } }])
  })
})

it('does not take two addresses', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@correo.es luis@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /tu correo/i,
    description: /le falta algo/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('says what the reply is for with the city alone when the sheet has no venue', async () => {
  withTheWanted({ ...openWantedMock, venue: null })
  render(await openThePage(today))

  const whatFor = screen.getByText(
    'Para el sábado 19 de diciembre, en Vitoria-Gasteiz. Piden: 4×10, a 8 Ω.',
  )
  expect(whatFor).toBeInTheDocument()
})

it('says what the reply is for with the day alone when the sheet does not say where', async () => {
  withTheWanted({ ...openWantedMock, venue: null, city: null })
  render(await openThePage(today))

  const whatFor = screen.getByText(
    'Para el sábado 19 de diciembre. Piden: 4×10, a 8 Ω.',
  )
  expect(whatFor).toBeInTheDocument()
})
