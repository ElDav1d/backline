// The name of a band of the lineup. The lineup always has the band that
// provides a piece or that says something about it, so the empty text only
// keeps the type honest.
export function bandNameOf(
  bands: readonly { id: number; name: string }[],
  id: number | null,
): string {
  const found = bands.find((band) => band.id === id)
  // Stryker disable next-line StringLiteral -- no sheet names a band outside its lineup, so no page can show the empty text
  if (found === undefined) return ''
  return found.name
}

// The name of a band of the sheet, empty while the sheet is not read.
export function bandNameInSheet(
  sheet: { bands: readonly { id: number; name: string }[] } | undefined,
  id: number,
): string {
  if (sheet === undefined) return ''
  return bandNameOf(sheet.bands, id)
}
