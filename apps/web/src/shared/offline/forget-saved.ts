import {
  DATA_CACHE_KEY,
  DECLARED_IDENTITY_KEY_PREFIX,
  GIG_SHEET_DRAFT_KEY,
  WHERE_TO_RETURN_KEY,
} from '@/shared/data-cache/data-cache-key'
import {
  markIdentified,
  markSessionClosed,
  tellThisTab,
} from '@/shared/data-cache/session-changes'

// Deletes all that was saved on the device: the data the screens read, who the
// person said they were, what was written in a form, where they were going
// back to and the copy of each page. It runs when the session closes, so that
// whoever uses the device next finds nothing of the previous person.
export async function forgetWhatWasSaved(): Promise<void> {
  deleteWhatWasRead()
  localStorage.removeItem(GIG_SHEET_DRAFT_KEY)
  localStorage.removeItem(WHERE_TO_RETURN_KEY)
  markSessionClosed()
  await deletePages()
  // Last: this tab leaves the page when it hears it.
  tellThisTab()
}

// Deletes the data the screens read and who the person said they were. It runs
// when somebody identifies themselves: the device does not know whose they
// were. What was written in a form and where to go back to stay, as they are of
// whoever is identifying themselves, and so do the pages, which carry no data.
export function forgetWhatWasRead(): void {
  deleteWhatWasRead()
  markIdentified()
  tellThisTab()
}

function deleteWhatWasRead(): void {
  localStorage.removeItem(DATA_CACHE_KEY)
  Object.keys(localStorage)
    .filter((key) => key.startsWith(DECLARED_IDENTITY_KEY_PREFIX))
    .forEach((key) => {
      localStorage.removeItem(key)
    })
}

// The session is closed already, and the pages carry no data: if the browser
// does not let them be deleted, the person still has to be taken out.
async function deletePages(): Promise<void> {
  try {
    const saved = await caches.keys()
    await Promise.all(saved.map((name) => caches.delete(name)))
  } catch {
    return
  }
}
