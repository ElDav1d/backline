import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { clickPrivacyLink } from './helpers'
import { linkMock } from './mocks'

it('says next to the button who keeps what is written, and what for', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  const line = await screen.findByText(/^david vivó, responsable/i)

  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda tu nombre y tu papel para que se sepa quién dijo qué. Puedes pedir verlos, corregirlos o borrarlos.',
  )
})

it('goes from there to what is done with the data', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  await clickPrivacyLink()

  expect(navigation.push).toHaveBeenCalledWith('/privacidad')
})
