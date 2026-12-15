import { API_BASE } from '@/shared/api/api-base'
import { forgetWhatWasSaved } from '@/shared/offline/forget-saved'

// Closes the session, and deletes what the device saved of it. Nothing is
// deleted if the API did not close the session: the person is still signed in.
export async function signOut(): Promise<boolean> {
  const answer = await fetch(`${API_BASE}/session`, { method: 'DELETE' })
  if (!answer.ok) return false
  await forgetWhatWasSaved()
  return true
}
