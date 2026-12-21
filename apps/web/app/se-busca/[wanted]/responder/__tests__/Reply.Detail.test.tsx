import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import {
  clickSend,
  openThePage,
  paste,
  tickThatTheyKnowMe,
  withNoWanted,
  withTheSendWorkingAgain,
  withTheWantedClosed,
  withTheWantedClosedWhileWriting,
  withTheSendFailing,
  withTheSendPending,
  withWhatIsSentNotedIn,
  write,
  writeEverything,
} from './helpers'
import { today } from './mocks'
import { navigation } from './setupTests'

it('says what the reply is for, and asks for the piece, how it is, the price and an address', async () => {
  render(await openThePage(today))

  const title = screen.getByRole('heading', { level: 1, name: /responder/i })
  const whatFor = screen.getByText(
    'Para el sábado 19 de diciembre, en La sala, Vitoria-Gasteiz. Piden: 4×10, a 8 Ω.',
  )
  const piece = screen.getByRole('textbox', { name: /qué pieza tienes/i })
  const specs = screen.getByRole('textbox', { name: /especificaciones/i })
  const price = screen.getByRole('textbox', { name: /cuánto pides/i })
  const email = screen.getByRole('textbox', { name: /tu correo/i })
  const send = screen.getByRole('button', { name: /enviar la respuesta/i })
  expect(title).toBeInTheDocument()
  expect(whatFor).toBeInTheDocument()
  expect(piece).toHaveAttribute(
    'placeholder',
    'Por ejemplo, pantalla de bajo 4×10',
  )
  expect(specs).toHaveAttribute('placeholder', 'Modelo, medidas y estado')
  expect(price).toHaveAttribute('placeholder', '40')
  expect(email).toHaveAttribute('type', 'email')
  expect(send).toBeInTheDocument()
})

it('does not ask who whoever replies is', async () => {
  render(await openThePage(today))

  const name = screen.queryByRole('textbox', {
    name: /nombre|teléfono|contraseña/i,
  })
  const signIn = screen.queryByRole('link', { name: /entrar|identific/i })
  expect(name).not.toBeInTheDocument()
  expect(signIn).not.toBeInTheDocument()
})

it('says what the address is for, and that nobody is shown it', async () => {
  render(await openThePage(today))

  const email = screen.getByRole('textbox', {
    name: 'Tu correo',
    description:
      'Solo es para avisarte si te eligen. No se lo enseñamos a nadie.',
  })
  expect(email).toBeInTheDocument()
})

it('puts the focus on the title when it opens', async () => {
  render(await openThePage(today))

  const title = screen.getByRole('heading', { level: 1, name: /responder/i })
  expect(title).toHaveFocus()
})

it('goes back to the public page of the wanted', async () => {
  render(await openThePage(today))

  const back = screen.getByRole('link', { name: /se busca pantalla de bajo/i })
  expect(back).toHaveAttribute('href', '/se-busca/7')
})

it('sends what was written, without saying whether anybody knows them if nobody does', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await writeEverything()

  await clickSend()

  await waitFor(() => {
    expect(sent).toEqual([
      {
        wanted: '7',
        body: {
          email: 'ana@correo.es',
          piece: 'Pantalla de bajo 4×10',
          specs: 'Ampeg, 4×10 a 8 Ω',
          price: '40.5',
          vouched: false,
        },
      },
    ])
  })
})

it('says that somebody of the lineup knows them', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await writeEverything()
  await tickThatTheyKnowMe()

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { vouched: true } }])
  })
})

it('says the reply was sent, with the address that was written, and leads back to the wanted', async () => {
  render(await openThePage(today))
  await writeEverything()

  await clickSend()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: /respuesta enviada/i,
  })
  const thanks = screen.getByText('Gracias por echar un cable.')
  const next = screen.getByText(/te avisamos en/i)
  const back = screen.getByRole('link', { name: /volver al «se busca»/i })
  expect(title).toHaveFocus()
  expect(thanks).toBeInTheDocument()
  expect(next).toHaveTextContent('ana@correo.es')
  expect(back).toHaveAttribute('href', '/se-busca/7')
})

it('says what is missing in each field, and puts the focus on the first', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))

  await clickSend()

  const piece = await screen.findByRole('textbox', {
    name: 'Qué pieza tienes',
    description: 'Escribe qué pieza tienes.',
  })
  const specs = screen.getByRole('textbox', {
    name: 'Especificaciones',
    description: 'Escribe cómo es: modelo, medidas y estado.',
  })
  const price = screen.getByRole('textbox', {
    name: 'Cuánto pides',
    description: 'Escribe cuánto pides, en euros.',
  })
  const email = screen.getByRole('textbox', {
    name: 'Tu correo',
    description:
      'Solo es para avisarte si te eligen. No se lo enseñamos a nadie. A ese correo le falta algo. Escríbelo entero, como nombre@correo.es.',
  })
  expect(piece).toHaveFocus()
  expect(specs).toBeInvalid()
  expect(price).toBeInvalid()
  expect(email).toBeInvalid()
  expect(sent).toEqual([])
})

it('puts the focus on the first field with an error, wherever it is', async () => {
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, 'gratis')
  await write(/tu correo/i, 'ana')

  await clickSend()

  const price = await screen.findByRole('textbox', { name: /cuánto pides/i })
  await waitFor(() => {
    expect(price).toHaveFocus()
  })
})

it('does not say anything is wrong while it is being written', async () => {
  render(await openThePage(today))

  await write(/tu correo/i, 'ana')

  const problem = screen.queryByText(/le falta algo/i)
  expect(problem).not.toBeInTheDocument()
})

it('says it cannot send, keeps what was written and puts the focus on the notice', async () => {
  withTheSendFailing()
  render(await openThePage(today))
  await writeEverything()

  await clickSend()

  const notice = await screen.findByRole('alert')
  expect(notice).toHaveTextContent(
    'No se ha podido enviar la respuesta. Lo escrito sigue aquí: vuelve a intentarlo.',
  )
  const piece = screen.getByRole('textbox', { name: /qué pieza tienes/i })
  const email = screen.getByRole('textbox', { name: /tu correo/i })
  expect(piece).toHaveValue('Pantalla de bajo 4×10')
  expect(email).toHaveValue('ana@correo.es')
  await waitFor(() => {
    expect(notice.parentElement).toHaveFocus()
  })
})

it('sends again after a failure', async () => {
  withTheSendFailing()
  render(await openThePage(today))
  await writeEverything()
  await clickSend()
  await screen.findByRole('alert')
  withTheSendWorkingAgain()

  await clickSend()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: /respuesta enviada/i,
  })
  expect(title).toBeInTheDocument()
})

it('says it is sending, and cannot be pressed again meanwhile', async () => {
  withTheSendPending()
  render(await openThePage(today))
  await writeEverything()

  await clickSend()

  const sending = await screen.findByRole('button', { name: /enviando/i })
  expect(sending).toHaveAttribute('aria-disabled', 'true')
})

it('sends the person to the page of the wanted if it no longer admits replies', async () => {
  withTheWantedClosed()

  await expect(openThePage(today)).rejects.toThrow('NEXT_REDIRECT /se-busca/7')
  expect(navigation.redirect).toHaveBeenCalledWith('/se-busca/7')
})

it('sends the person to the page of the wanted if its deadline has passed', async () => {
  await expect(openThePage(new Date('2026-12-16T12:00:00Z'))).rejects.toThrow(
    'NEXT_REDIRECT /se-busca/7',
  )
})

it('is not found if the wanted does not exist', async () => {
  withNoWanted()

  await expect(openThePage(today)).rejects.toThrow('NEXT_NOT_FOUND')
})

it('leads to the page of the wanted, which says why, if it closes while the person writes', async () => {
  withTheWantedClosedWhileWriting()
  render(await openThePage(today))
  await writeEverything()

  await clickSend()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/se-busca/7')
  })
  const notice = screen.queryByRole('alert')
  expect(notice).toBeEmptyDOMElement()
})

it('does not let more be written in the piece and the specs than the API takes', async () => {
  render(await openThePage(today))

  await paste(/qué pieza tienes/i, 'a'.repeat(250))
  await paste(/especificaciones/i, 'b'.repeat(1100))

  const piece = screen.getByRole('textbox', { name: /qué pieza tienes/i })
  const specs = screen.getByRole('textbox', { name: /especificaciones/i })
  expect(piece).toHaveValue('a'.repeat(200))
  expect(specs).toHaveValue('b'.repeat(1000))
})

it('does not take a price of zero', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '0')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /cuánto pides/i,
    description: /escribe cuánto pides/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take a price with more than two decimals', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40,123')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /cuánto pides/i,
    description: /escribe cuánto pides/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take a price with a currency written in it', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40 €')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /cuánto pides/i,
    description: /escribe cuánto pides/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('takes a piece of only blanks as nothing written', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, '  ')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /qué pieza tienes/i,
    description: /escribe qué pieza tienes/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('takes specs of only blanks as nothing written', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, '  ')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /especificaciones/i,
    description: /escribe cómo es/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take an address without anything after the at sign', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /tu correo/i,
    description: /le falta algo/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take an address without anything before the at sign', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, '@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /tu correo/i,
    description: /le falta algo/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take an address without a point after the at sign', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@correo')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /tu correo/i,
    description: /le falta algo/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('does not take an address with a blank in it', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'a na@correo.es')

  await clickSend()

  const field = await screen.findByRole('textbox', {
    name: /tu correo/i,
    description: /le falta algo/i,
  })
  expect(field).toBeInTheDocument()
  expect(sent).toEqual([])
})

it('sends a whole price as it was written', async () => {
  const sent: unknown[] = []
  withWhatIsSentNotedIn(sent)
  render(await openThePage(today))
  await write(/qué pieza tienes/i, 'Pantalla')
  await write(/especificaciones/i, 'Ampeg')
  await write(/cuánto pides/i, '40')
  await write(/tu correo/i, 'ana@correo.es')

  await clickSend()

  await waitFor(() => {
    expect(sent).toMatchObject([{ body: { price: '40' } }])
  })
})
