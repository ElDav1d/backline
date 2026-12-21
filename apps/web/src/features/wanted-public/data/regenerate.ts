// Asks the web's server to generate the page of a wanted again, right after
// it was published, edited or closed: the API is awake then for sure. Nothing
// waits for it, and if it fails the page regenerates in the background anyway.
export function regenerateWantedPage(wanted: number): void {
  void fetch(`/se-busca/${String(wanted)}/regenerar`, { method: 'POST' }).catch(
    () => undefined,
  )
}
