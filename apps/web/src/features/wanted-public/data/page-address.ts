// The whole address of the page of a wanted, which a chat asks for before it
// shows the card. Next completes the address of the image on its own, but not
// this one. The domain is the one Vercel gives; there is none in local.
export function wantedPageAddress(wanted: number): string | undefined {
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (!domain) return undefined
  return `https://${domain}/se-busca/${String(wanted)}`
}
