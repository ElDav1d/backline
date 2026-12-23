// Whoever is refused for want of a session identifies themselves and comes
// back. Back with one and still refused, the refusal is not for want of one,
// and they are not sent again.
export function mustIdentifyFor(
  refused: boolean,
  comesIdentified: boolean,
): boolean {
  return refused && !comesIdentified
}
