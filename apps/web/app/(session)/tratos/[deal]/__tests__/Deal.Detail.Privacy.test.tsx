import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('says next to the button who keeps what is written, and what for', async () => {
  navigation.params = { deal: '1' }
  render(<Page />)

  const line = await screen.findByText(/^david vivó, responsable/i)

  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda tu nombre y tu teléfono para este trato. Puedes pedir verlos, corregirlos o borrarlos.',
  )
})

it('links from there to what is done with the data', async () => {
  navigation.params = { deal: '1' }
  render(<Page />)

  const link = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })

  expect(link).toHaveAttribute('href', '/privacidad')
})
