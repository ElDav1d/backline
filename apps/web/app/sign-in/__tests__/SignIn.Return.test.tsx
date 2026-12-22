import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickEnter, clickSend, typeCode, typeEmail } from './helpers'
import { codeMock, emailMock } from './mocks'

async function openCodeStep() {
  render(<Page />)
  await typeEmail(emailMock)
  await clickSend()
  await screen.findByRole('heading', { level: 1, name: 'Mira tu correo' })
}

it('goes to the start when what the person was doing is on another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=https://example.test/hojas/nueva',
  )
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing is not an address', async () => {
  navigation.searchParams = new URLSearchParams('volver=http://')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing would be read as another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/.//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes back to what the person was doing with its query, as it was', async () => {
  navigation.searchParams = new URLSearchParams('volver=/hojas/nueva?paso=2')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/hojas/nueva?paso=2')
  })
})

it('goes to the start when what the person was doing is written without a scheme for another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a tab', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\t/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a line break', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\n/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing hides another site behind a carriage return', async () => {
  navigation.searchParams = new URLSearchParams('volver=/\r/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing goes up a folder to another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/..//example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('goes to the start when what the person was doing goes up a folder, written with percent signs, to another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=/%252e%252e//example.test/',
  )
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })
})

it('stays in this web when what the person was doing carries a tab written with a percent sign', async () => {
  navigation.searchParams = new URLSearchParams('volver=/%2509/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/%09/example.test/')
  })
})

it('stays in this web when what the person was doing carries a line break written with a percent sign', async () => {
  navigation.searchParams = new URLSearchParams('volver=/%250a/example.test/')
  await openCodeStep()

  await typeCode(codeMock)
  await clickEnter()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith('/%0a/example.test/')
  })
})

it('asks again from the start, not from another site, when what the person was doing is on another site', async () => {
  navigation.searchParams = new URLSearchParams(
    'volver=https://example.test/hojas/nueva',
  )
  await openCodeStep()

  const back = await screen.findByRole('link', { name: 'Identifícate' })
  expect(back).toHaveAttribute('href', '/sign-in?volver=%2F')
})

it('asks again from the start when what the person was doing would be read as another site', async () => {
  navigation.searchParams = new URLSearchParams('volver=/.//example.test/')
  await openCodeStep()

  const back = await screen.findByRole('link', { name: 'Identifícate' })
  expect(back).toHaveAttribute('href', '/sign-in?volver=%2F')
})
