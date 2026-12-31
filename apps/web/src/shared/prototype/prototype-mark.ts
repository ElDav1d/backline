// PROTOTYPE (#563), not to be merged. The mark that turns on what the
// prototype changes in a screen that already existed and has its tests: with
// `NEXT_PUBLIC_PROTOTYPE=1`, whoever opens the start without a session lands
// on the cover instead of being asked to identify themselves. Without it,
// the web behaves as its tests say.
export const COVER_PATH = '/portada'

export function coverInsteadOfIdentify(): string | null {
  if (process.env.NEXT_PUBLIC_PROTOTYPE !== '1') return null
  return COVER_PATH
}
