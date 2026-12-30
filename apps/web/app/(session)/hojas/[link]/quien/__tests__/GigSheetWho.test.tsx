import { navigation } from './setupTests'
import { Activity } from 'react'
import { expect, it } from 'vitest'
import { cleanup, render, screen } from '@/testing/render'
import Page from '../page'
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
  render(<Page />)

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
  render(<Page />)

  const title = await screen.findByRole('heading', { level: 1 })
  expect(title).toHaveFocus()
})

it('says what is missing next to each field, and goes to the first one', async () => {
  withTheLink()
  render(<Page />)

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
  render(<Page />)
  await fillIn()

  await clickSeeTheSheet()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
})

it('remembers who they said they were the next time it opens', async () => {
  withTheLink()
  render(<Page />)
  await fillIn()
  await clickSeeTheSheet()
  cleanup()

  render(<Page />)

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveValue('Ana')
  expect(band).toHaveDisplayValue('Band A')
  expect(role).toHaveValue('batería')
})

it('does not go on when only the name is missing', async () => {
  withTheLink()
  render(<Page />)
  await chooseBand(/band a/i)
  await typeIn(/tu papel en la banda/i, 'batería')

  await clickSeeTheSheet()

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  expect(name).toHaveAccessibleDescription('Escribe tu nombre.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('does not go on when only the band is missing', async () => {
  withTheLink()
  render(<Page />)
  await typeIn(/tu nombre/i, 'Ana')
  await typeIn(/tu papel en la banda/i, 'batería')

  await clickSeeTheSheet()

  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  expect(band).toHaveAccessibleDescription('Elige tu banda.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('does not go on when only the role is missing', async () => {
  withTheLink()
  render(<Page />)
  await typeIn(/tu nombre/i, 'Ana')
  await chooseBand(/band a/i)

  await clickSeeTheSheet()

  const role = await screen.findByRole('textbox', {
    name: /tu papel en la banda/i,
  })
  expect(role).toHaveAccessibleDescription('Escribe qué haces en la banda.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('opens with nothing written when nobody said who they are', async () => {
  withTheLink()
  render(<Page />)

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveValue('')
  expect(band).toHaveDisplayValue('Elige una banda')
  expect(role).toHaveValue('')
})

it('takes blanks as nothing written in the name and the role', async () => {
  withTheLink()
  render(<Page />)
  await typeIn(/tu nombre/i, '  ')
  await chooseBand(/band b/i)
  await typeIn(/tu papel en la banda/i, '  ')

  await clickSeeTheSheet()

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = screen.getByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveAccessibleDescription('Escribe tu nombre.')
  expect(band).not.toHaveAccessibleDescription('Elige tu banda.')
  expect(role).toHaveAccessibleDescription('Escribe qué haces en la banda.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('remembers the name and the role without the blanks around them', async () => {
  withTheLink()
  render(<Page />)
  await typeIn(/tu nombre/i, ' Ana ')
  await chooseBand(/band b/i)
  await typeIn(/tu papel en la banda/i, ' batería ')
  await clickSeeTheSheet()
  cleanup()

  render(<Page />)

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  const role = screen.getByRole('textbox', { name: /tu papel en la banda/i })
  expect(name).toHaveValue('Ana')
  expect(band).toHaveDisplayValue('Band B')
  expect(role).toHaveValue('batería')
})

it('does not go on when the band was chosen and then taken back', async () => {
  withTheLink()
  render(<Page />)
  await typeIn(/tu nombre/i, 'Ana')
  await chooseBand(/band a/i)
  await chooseBand(/elige una banda/i)
  await typeIn(/tu papel en la banda/i, 'batería')

  await clickSeeTheSheet()

  const band = await screen.findByRole('combobox', { name: /tu banda/i })
  expect(band).toHaveAccessibleDescription('Elige tu banda.')
  expect(navigation.push).not.toHaveBeenCalled()
})

// Next.js keeps the screen it leaves, hidden, with what was written in it.
it('does not show the name of another person once somebody identifies in this tab', async () => {
  withTheLink()
  const { rerender } = render(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )
  await typeIn(/tu nombre/i, 'Ana')
  rerender(
    <Activity mode="hidden">
      <Page />
    </Activity>,
  )
  localStorage.setItem('identified-at', '1798628400000')

  rerender(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )

  const name = await screen.findByRole('textbox', { name: /tu nombre/i })
  expect(name).toHaveValue('')
})
