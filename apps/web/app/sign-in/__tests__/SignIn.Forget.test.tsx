import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickEnter, clickSend, typeCode, typeEmail } from './helpers'
import { codeMock, emailMock, linkExpiredMock, wrongCodeMock } from './mocks'

function withWrongCode() {
  server.use(
    http.post(`${API_BASE}/sign-in/code`, () =>
      HttpResponse.json(wrongCodeMock, { status: 400 }),
    ),
  )
}

function withExpiredLink() {
  server.use(
    http.post(`${API_BASE}/sign-in/link`, () =>
      HttpResponse.json(linkExpiredMock, { status: 400 }),
    ),
  )
}

const DEAL_OF_ANOTHER = '{"clientState":{"queries":["the deal of another"]}}'

// What whoever used the device before left in it.
function withWhatAnotherPersonLeft() {
  localStorage.setItem('REACT_QUERY_OFFLINE_CACHE', DEAL_OF_ANOTHER)
  localStorage.setItem('declared-identity:link-a', '{"name":"Ana"}')
}

// The screens of a test save too, and with nothing read they save nothing.
function savedOfAnother() {
  const saved = localStorage.getItem('REACT_QUERY_OFFLINE_CACHE') ?? ''
  return saved.includes('the deal of another')
}

it('deletes what the device had saved when somebody identifies with the code', async () => {
  withWhatAnotherPersonLeft()
  render(<Page />)
  await typeEmail(emailMock)
  await clickSend()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  expect(savedOfAnother()).toBe(false)
  expect(localStorage.getItem('declared-identity:link-a')).toBeNull()
})

it('deletes what the device had saved when somebody identifies with the link', async () => {
  withWhatAnotherPersonLeft()
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<Page />)

  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  expect(savedOfAnother()).toBe(false)
  expect(localStorage.getItem('declared-identity:link-a')).toBeNull()
})

it('keeps the form half written of whoever identifies', async () => {
  localStorage.setItem('gig-sheet-draft', '{"venue":"Venue A"}')
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<Page />)

  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  expect(localStorage.getItem('gig-sheet-draft')).toBe('{"venue":"Venue A"}')
})

// Ana filled the form in, asked for her email and left. Juan comes to identify
// himself on his own: what she left would be sent as if it were his.
it('forgets the form of another person, and where they were going, when somebody asks for their email from nowhere', async () => {
  localStorage.setItem('gig-sheet-draft', '{"venue":"Venue A"}')
  localStorage.setItem('sign-in-return', '/hojas/nueva?identificado=1')
  const asked = render(<Page />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  asked.unmount()
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<Page />)

  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
  expect(localStorage.getItem('gig-sheet-draft')).toBeNull()
})

it('keeps the form of whoever asks for their email to go on with it', async () => {
  localStorage.setItem('gig-sheet-draft', '{"venue":"Venue A"}')
  navigation.searchParams = new URLSearchParams({
    volver: '/hojas/nueva?identificado=1',
  })
  render(<Page />)

  await typeEmail(emailMock)
  await clickSend()

  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
  expect(localStorage.getItem('gig-sheet-draft')).toBe('{"venue":"Venue A"}')
})

it('asks for another link without losing what the person was doing', async () => {
  withExpiredLink()
  localStorage.setItem('sign-in-return', '/hojas/nueva?identificado=1')
  navigation.searchParams = new URLSearchParams('token=abc')
  render(<Page />)

  await clickEnter()

  const askAnother = await screen.findByRole('link', {
    name: 'Pedir otro enlace',
  })
  expect(askAnother).toHaveAttribute(
    'href',
    '/sign-in?volver=%2Fhojas%2Fnueva%3Fidentificado%3D1',
  )
})

it('deletes nothing when the code is wrong', async () => {
  withWrongCode()
  localStorage.setItem('declared-identity:link-a', '{"name":"Ana"}')
  render(<Page />)
  await typeEmail(emailMock)
  await clickSend()

  await typeCode(codeMock)
  await clickEnter()

  const codeField = await screen.findByRole('textbox', {
    name: /código de 6 cifras/i,
  })
  await waitFor(() => {
    expect(codeField).toBeInvalid()
  })
  expect(localStorage.getItem('declared-identity:link-a')).toBe(
    '{"name":"Ana"}',
  )
})
