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
  localStorage.setItem('gig-sheet-draft', '{"venue":"Venue A"}')

  await forgetWhatWasSaved()

  expect(deleted).toEqual(['pages', 'files'])
  expect(localStorage.getItem('REACT_QUERY_OFFLINE_CACHE')).toBeNull()
  expect(localStorage.getItem('gig-sheet-draft')).toBeNull()
  vi.unstubAllGlobals()
})

it('deletes who the person said they were in each gig sheet', async () => {
  vi.stubGlobal('caches', {
    keys: () => Promise.resolve([]),
    delete: () => Promise.resolve(true),
  })
  localStorage.setItem('declared-identity:link-a', '{"name":"Ana"}')
  localStorage.setItem('declared-identity:link-b', '{"name":"Luis"}')

  await forgetWhatWasSaved()

  expect(localStorage.getItem('declared-identity:link-a')).toBeNull()
  expect(localStorage.getItem('declared-identity:link-b')).toBeNull()
  vi.unstubAllGlobals()
})
