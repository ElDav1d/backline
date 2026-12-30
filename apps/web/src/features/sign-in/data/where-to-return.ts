import { WHERE_TO_RETURN_KEY } from '@/shared/data-cache/data-cache-key'

// What was being done when the person had to identify themselves, kept on the
// device: the link of the email opens in another tab, or even another
// window, and has to know where to go back to. It is an address of this web,
// not a secret.
const KEY = WHERE_TO_RETURN_KEY

export function rememberWhereToReturn(path: string): void {
  localStorage.setItem(KEY, path)
}

export function recallWhereToReturn(): string | null {
  return localStorage.getItem(KEY)
}

export function takeWhereToReturn(): string | null {
  const path = localStorage.getItem(KEY)
  localStorage.removeItem(KEY)
  return path
}
