import { texts } from '@/shared/texts/es'

// The card of contract-photo/wanted-card/wanted-card.md: the image that is
// seen when the link of the page is shared. It is drawn by the image renderer,
// not by a browser, so it takes its measures in pixels of the image and its
// two colours from the primitive layer: it has no themes.
const PAPER = '#ffa400' // primitive.color.amber
const INK = '#16181d' // primitive.color.road

export const CARD_SIZE = { width: 1200, height: 630 }

interface WantedCardViewProps {
  piece: string
  city: string | null
  // «Sábado 19 de diciembre»
  day: string
  // The size of each text, already fitted to the width.
  sizes: { piece: number; city: number; day: number }
}

const WORK = 'Atkinson Hyperlegible Next'
const CITY = 'Barlow Condensed'

function at(left: number, top: number) {
  return {
    position: 'absolute' as const,
    left,
    top,
    display: 'flex',
    lineHeight: 1.05,
    whiteSpace: 'nowrap' as const,
  }
}

export function WantedCardView({
  piece,
  city,
  day,
  sizes,
}: WantedCardViewProps) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: CARD_SIZE.width,
        height: CARD_SIZE.height,
        background: PAPER,
        color: INK,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 24,
          width: 1152,
          height: 582,
          border: `6px solid ${INK}`,
          boxSizing: 'border-box',
        }}
      />
      <div
        style={{
          ...at(72, 62),
          fontFamily: WORK,
          fontWeight: 700,
          fontSize: 48,
          letterSpacing: 3,
        }}
      >
        {texts.wantedPublic.wanted.toLocaleUpperCase('es')}
      </div>
      <div
        style={{
          ...at(72, 122),
          fontFamily: WORK,
          fontWeight: 700,
          fontSize: sizes.piece,
        }}
      >
        {piece}
      </div>
      {city === null ? null : (
        <div
          style={{
            ...at(72, 268),
            fontFamily: CITY,
            fontWeight: 700,
            fontSize: sizes.city,
          }}
        >
          {city}
        </div>
      )}
      <div
        style={{
          ...at(72, 378),
          fontFamily: WORK,
          fontWeight: 700,
          fontSize: sizes.day,
        }}
      >
        {day}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 496,
          width: 64,
          height: 64,
          borderRadius: 8,
          background: INK,
        }}
      />
      <div
        style={{
          ...at(152, 488),
          fontFamily: CITY,
          fontWeight: 500,
          fontSize: 76,
        }}
      >
        {texts.brand.name}
      </div>
    </div>
  )
}
