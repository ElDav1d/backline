// Asks the web's server to generate the page of a wanted again, and the board
// of its city, right after it was published, edited or closed: the API is awake
// then for sure. The city goes along because a closed wanted no longer says its
// own. Nothing waits for it, and if it fails both regenerate in the background
// anyway.
export function regenerateWantedPage(
  wanted: number,
  city: string | null,
): void {
  const ofCity = city === null ? '' : `?ciudad=${encodeURIComponent(city)}`
  void fetch(`/se-busca/${String(wanted)}/regenerar${ofCity}`, {
    method: 'POST',
  }).catch(() => undefined)
}
