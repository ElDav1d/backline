import { DATA_CACHE_KEY } from '@/shared/data-cache/data-cache-key'

// Deletes what was saved on the device to read without a network: the copy of
// each page and the data the screens read. It runs when the session closes,
// so that whoever uses the device next finds nothing of the previous person.
export async function forgetWhatWasSaved(): Promise<void> {
  const saved = await caches.keys()
  await Promise.all(saved.map((name) => caches.delete(name)))
  localStorage.removeItem(DATA_CACHE_KEY)
}
