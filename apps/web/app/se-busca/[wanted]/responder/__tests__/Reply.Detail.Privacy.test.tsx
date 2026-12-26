import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { openThePage } from './helpers'
import { today } from './mocks'

it('says next to the button who keeps what is written, and what for', async () => {
  render(await openThePage(today))

  const actionButton = await screen.findByRole('button', {
    name: /enviar la respuesta/i,
  })
  const line = screen.getByText(/david vivó, responsable de bookliner/i)

  expect(actionButton).toBeInTheDocument()
  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda tu correo para avisarte si te eligen. Puedes pedir verlo, corregirlo o borrarlo.',
  )
})

it('links from there to what is done with the data', async () => {
  render(await openThePage(today))

  const link = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })

  expect(link).toHaveAttribute('href', '/privacidad')
})
