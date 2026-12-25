import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { render } from '@/testing/render'
import Page from '../page'
import { clickPrivacyLink } from './helpers'

it('goes at its foot to what is done with the data', async () => {
  render(<Page />)

  await clickPrivacyLink()

  expect(navigation.push).toHaveBeenCalledWith('/privacidad')
})
