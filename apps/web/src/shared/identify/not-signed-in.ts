// The API does not know who asks: they have no session.
export class NotSignedIn extends Error {}

// The API does not let whoever asks read it: they have no session, or they are
// not who it is for.
export class NotAllowed extends Error {}

// A read is tried again when it did not arrive, not when the API said it does
// not know who asks, or that they may not read it: those answers do not change
// by waiting.
export function retryRead(failures: number, error: Error): boolean {
  if (error instanceof NotSignedIn) return false
  if (error instanceof NotAllowed) return false
  return failures < 3
}
