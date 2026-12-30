// Where Serwist writes down the address of each page and file it saved, to know
// when to drop it. The names are its own: it gives no way to empty it.
const DATABASE = 'serwist-expiration'
const ADDRESSES = 'cache-entries'

// Deletes the addresses, among them the link of each gig sheet that was opened,
// which is enough to read it. The database itself stays, empty: the service
// worker keeps it open, and deleting it would wait for as long as it does.
export function forgetSavedAddresses(): Promise<void> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE)
    // There is none: the opening is undone, or an empty one would be left and
    // Serwist could not write in it.
    opening.onupgradeneeded = () => {
      opening.transaction?.abort()
      resolve()
    }
    opening.onerror = () => {
      reject(new Error('The saved addresses could not be opened'))
    }
    opening.onsuccess = () => {
      const database = opening.result
      const emptying = database.transaction(ADDRESSES, 'readwrite')
      emptying.objectStore(ADDRESSES).clear()
      emptying.oncomplete = () => {
        database.close()
        resolve()
      }
      emptying.onabort = () => {
        database.close()
        reject(new Error('The saved addresses could not be deleted'))
      }
    }
  })
}
