// The screens that say from when their data are: the gig sheet, its day, its
// load list and the page of a deal. Only they show what was saved when the network is slow, and
// keep it for long: whoever reads them sees its date. Any other page, like the
// public one of a «se busca», carries its data inside and says nothing of
// when they are from, so it waits for the network.
const DATED_SCREEN =
  /^(\/hojas\/(?!nueva$)[^/]+(\/dia|\/lista-de-carga)?|\/tratos\/\d+)$/

export function isDatedScreen(address: URL): boolean {
  return DATED_SCREEN.test(address.pathname)
}
