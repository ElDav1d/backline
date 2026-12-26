import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('says next to the button who keeps what is written, and what for', async () => {
  render(<Page />)

  const actionButton = await screen.findByRole('button', {
    name: /añadir un concierto/i,
  })
  const line = screen.getByText(/david vivó, responsable de bookliner/i)

  expect(actionButton).toBeInTheDocument()
  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.',
  )
})

it('links from there to what is done with the data', async () => {
  render(<Page />)

  const link = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })

  expect(link).toHaveAttribute('href', '/privacidad')
})
