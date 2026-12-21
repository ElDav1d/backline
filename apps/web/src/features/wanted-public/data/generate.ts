// Asks the web's server for the page of a wanted, so that it is saved before
// anyone else asks: the web's address is the one the call came in through.
export async function generateWantedPage(
  wanted: number,
  web: string,
): Promise<boolean> {
  const generated = await fetch(new URL(`/se-busca/${String(wanted)}`, web))
  return generated.ok
}
