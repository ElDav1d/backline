import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { clickPrivacyLink } from './helpers'

it('says next to the button who keeps what is written, and what for', async () => {
  render(<Page />)

  const line = await screen.findByText(/^david vivó, responsable/i)

  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.',
  )
})

it('goes from there to what is done with the data', async () => {
  render(<Page />)

  await clickPrivacyLink()

  expect(navigation.push).toHaveBeenCalledWith('/privacidad')
})
