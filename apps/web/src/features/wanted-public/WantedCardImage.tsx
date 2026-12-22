import { ImageResponse } from 'next/og'
import { readCardFonts } from './data/card-fonts'
import { readWantedOnServer } from './data/wanted-on-server'
import { cardOf, fittedSize } from './model/wanted-page'
import { CARD_SIZE, WantedCardView } from './views/WantedCardView'

// The card of a wanted that admits replies, as a PNG image, or `null` when it
// has none: a wanted that does not exist or is closed.
export async function wantedCardImage(
  wanted: number,
  now: Date,
): Promise<Response | null> {
  const found = await readWantedOnServer(wanted)
  const cardFound = () => {
    if (found === null) return null
    return cardOf(found, now)
  }
  const card = cardFound()
  if (card === null) return null
  const { fonts, work, city } = await readCardFonts()
  const cityName = card.city
  const citySize = () => {
    if (cityName === null) return 96
    return fittedSize(96, city(cityName))
  }
  const sizes = {
    piece: fittedSize(120, work(card.piece)),
    city: citySize(),
    day: fittedSize(56, work(card.day)),
  }
  return new ImageResponse(
    <WantedCardView
      piece={card.piece}
      city={card.city}
      day={card.day}
      sizes={sizes}
    />,
    {
      ...CARD_SIZE,
      fonts: fonts.map((font) => ({ ...font, style: 'normal' })),
    },
  )
}
