import { expect, it, vi } from 'vitest'
import { forgetWhatWasSaved } from './forget-saved'

it('deletes every saved page and the saved data', async () => {
  const deleted: string[] = []
  vi.stubGlobal('caches', {
    keys: () => Promise.resolve(['pages', 'files']),
    delete: (name: string) => {
      deleted.push(name)
      return Promise.resolve(true)
    },
  })
  localStorage.setItem('REACT_QUERY_OFFLINE_CACHE', '{"data":1}')

  await forgetWhatWasSaved()

  expect(deleted).toEqual(['pages', 'files'])
  expect(localStorage.getItem('REACT_QUERY_OFFLINE_CACHE')).toBeNull()
  vi.unstubAllGlobals()
})
