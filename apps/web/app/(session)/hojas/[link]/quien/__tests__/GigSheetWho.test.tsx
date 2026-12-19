import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { cleanup, render, screen } from '@/testing/render'
import { WhoScreen } from '../WhoScreen'
import { chooseBand, clickSeeTheSheet, typeIn } from './helpers'
import { linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
}

async function fillIn() {
  await typeIn(/tu nombre/i, 'Ana')
  await chooseBand(/band a/i)
  await typeIn(/tu papel en la banda/i, 'batería')
}

it('asks for the name, the band and the role, without email or password', async () => {
  withTheLink()
  render(<WhoScreen />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: '¿Quién eres?',
  })
  const name = screen.getByRole('textbox', { name: /tu nombre/i })
  const band = await screen.findByRole('option', { name: 'Band B' })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  const credentials = screen.queryByLabelText(/correo|contraseña/i)
  expect(title).toBeInTheDocument()
  expect(name).toBeVisible()
  expect(band).toBeInTheDocument()
  expect(role).toBeVisible()
  expect(credentials).not.toBeInTheDocument()
})

it('puts the focus on the title when it opens', async () => {
  withTheLink()
  render(<WhoScreen />)

  const title = await screen.findByRole('heading', { level: 1 })
  expect(title).toHaveFocus()
})

it('says what is missing next to each field, and goes to the first one', async () => {
  withTheLink()
  render(<WhoScreen />)

  await clickSeeTheSheet()

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = screen.getByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveAccessibleDescription('Escribe tu nombre.')
  expect(name).toHaveFocus()
  expect(band).toHaveAccessibleDescription('Elige tu banda.')
  expect(role).toHaveAccessibleDescription('Escribe qué haces en la banda.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('goes to the gig sheet once the three are said', async () => {
  withTheLink()
  render(<WhoScreen />)
  await fillIn()

  await clickSeeTheSheet()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
})

it('remembers who they said they were the next time it opens', async () => {
  withTheLink()
  render(<WhoScreen />)
  await fillIn()
  await clickSeeTheSheet()
  cleanup()

  render(<WhoScreen />)

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveValue('Ana')
  expect(band).toHaveDisplayValue('Band A')
  expect(role).toHaveValue('batería')
})
