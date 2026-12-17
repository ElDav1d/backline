import { GIG_SHEET_DRAFT_KEY } from '@/shared/data-cache/data-cache-key'
import type { GigSheetForm } from '../model/gig-sheet-form'

// What was written in the form when the person had to identify themselves, kept
// on the device: the link of the email may open in another tab. It carries a
// phone number and an address, so it is deleted as soon as it is used, and
// also when the session closes, in shared/offline/forget-saved.ts.
const DRAFT_KEY = GIG_SHEET_DRAFT_KEY

export function rememberDraft(form: GigSheetForm): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
}

export function recallDraft(): GigSheetForm | null {
  const saved = localStorage.getItem(DRAFT_KEY)
  if (saved === null) return null
  try {
    return JSON.parse(saved) as GigSheetForm
  } catch {
    return null
  }
}

export function forgetDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}
