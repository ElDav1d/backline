import { API_BASE } from '@/shared/api/api-base'
import { forgetWhatWasSaved } from '@/shared/offline/forget-saved'

// Closes the session, and deletes what the device saved of it. Nothing is
// deleted if the API did not close the session, or if there was no signal to
// ask it: the person is still signed in.
export async function signOut(): Promise<boolean> {
  if (!(await closeSession())) return false
  await forgetWhatWasSaved()
  return true
}

async function closeSession(): Promise<boolean> {
  try {
    const answer = await fetch(`${API_BASE}/session`, { method: 'DELETE' })
    return answer.ok
  } catch {
    return false
  }
}
