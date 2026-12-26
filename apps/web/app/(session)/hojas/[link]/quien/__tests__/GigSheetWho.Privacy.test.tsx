import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { linkMock } from './mocks'

it('says next to the button who keeps what is written, and what for', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  const nameField = await screen.findByRole('textbox', { name: /tu nombre/i })
  const line = screen.getByText(/david vivó, responsable de bookliner/i)

  expect(nameField).toBeInTheDocument()
  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda tu nombre y tu papel para que se sepa quién dijo qué. Puedes pedir verlos, corregirlos o borrarlos.',
  )
})

it('links from there to what is done with the data', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  const link = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })

  expect(link).toHaveAttribute('href', '/privacidad')
})
