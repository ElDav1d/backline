// The API does not know who asks: they have no session.
export class NotSignedIn extends Error {}

// The API does not let whoever asks read it: they have no session, or they are
// not who it is for.
export class NotAllowed extends Error {}

// What every read of the data role does first with an answer: the ones that
// refuse are told apart from the ones that did not arrive.
export function throwIfRefused(answer: Response): void {
  if (answer.status === 401) throw new NotSignedIn()
  if (answer.status === 403) throw new NotAllowed()
}

export function isRefusal(error: unknown): boolean {
  return error instanceof NotSignedIn || error instanceof NotAllowed
}

// A read is tried again when it did not arrive, not when the API said it does
// not know who asks, or that they may not read it: those answers do not change
// by waiting.
export function retryRead(failures: number, error: Error): boolean {
  if (isRefusal(error)) return false
  return failures < 3
}
