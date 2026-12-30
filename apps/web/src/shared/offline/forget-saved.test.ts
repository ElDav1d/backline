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

// The addresses Serwist keeps, as the browser gives them: the answer to opening
// them arrives later.
function withTheSavedAddresses(addresses: string[] | null) {
  const undone = vi.fn()
  vi.stubGlobal('caches', { keys: () => Promise.resolve([]) })
  vi.stubGlobal('indexedDB', {
    open: () => {
      const opening: Record<string, unknown> = {
        transaction: { abort: undone },
        // eslint-disable-next-line backline/vocabulary -- es el nombre que le da el navegador
        result: {
          close: () => undefined,
          transaction: () => {
            const emptying: Record<string, unknown> = {
              objectStore: () => ({
                clear: () => addresses?.splice(0),
              }),
            }
            queueMicrotask(() => {
              ;(emptying.oncomplete as () => void)()
            })
            return emptying
          },
        },
      }
      queueMicrotask(() => {
        const heard = addresses === null ? 'onupgradeneeded' : 'onsuccess'
        ;(opening[heard] as () => void)()
      })
      return opening
    },
  })
  return undone
}

it('deletes the addresses of the pages, which carry the link of each gig sheet', async () => {
  const addresses = ['/hojas/link-a', '/tratos/1']
  withTheSavedAddresses(addresses)

  await forgetWhatWasSaved()

  expect(addresses).toEqual([])
  vi.unstubAllGlobals()
})

it('leaves no empty database behind when no address was saved', async () => {
  const undone = withTheSavedAddresses(null)

  await forgetWhatWasSaved()

  expect(undone).toHaveBeenCalledOnce()
  vi.unstubAllGlobals()
})
