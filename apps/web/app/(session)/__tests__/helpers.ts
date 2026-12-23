import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { screen } from '@/testing/render'
import { server } from './setupTests'

export const withTheGigs = (list: object) => {
  server.use(http.get(`${API_BASE}/gig-sheets`, () => HttpResponse.json(list)))
}

export const withTheReadFailingOnce = (list: object) => {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets`, () => {
      if (!failing) return HttpResponse.json(list)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

export const clickTryAgain = async () => {
  const user = userEvent.setup()
  const tryAgainButton = await screen.findByRole('button', {
    name: /volver a intentarlo/i,
  })
  await user.click(tryAgainButton)
}

export const clickGig = async (name: string) => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', { name })
  await user.click(link)
}
