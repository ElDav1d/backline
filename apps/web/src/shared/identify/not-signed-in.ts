// The API does not know who asks: they have no session.
export class NotSignedIn extends Error {}

// A read is tried again when it did not arrive, not when the API said it does
// not know who asks: that answer does not change by waiting.
export function retryRead(failures: number, error: Error): boolean {
  if (error instanceof NotSignedIn) return false
  return failures < 3
}
