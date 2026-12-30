import type { MetadataRoute } from 'next'
import { texts } from '@/shared/texts/es'

// The drawing leaves room around the symbol, so the same file is also the one
// Android may cut to its own shape.
const icons = [192, 512].flatMap((side) =>
  (['any', 'maskable'] as const).map((purpose) => ({
    src: `/app-icon-${String(side)}.png`,
    sizes: `${String(side)}x${String(side)}`,
    type: 'image/png',
    purpose,
  })),
)

// What lets the web be installed on the phone, to open it from the home
// screen and read without signal what was opened. Without `start_url`, the
// installed web opens the page it was installed from: the gig sheet of its
// link. Its scope is the whole web, so that going from the day or the load
// list back to the sheet, or anywhere else, stays in the installed web.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: texts.brand.name,
    short_name: texts.brand.name,
    lang: 'es',
    display: 'standalone',
    scope: '/',
    // The background of the icon, seen while the web opens. A manifest takes a
    // single one, for day and night.
    background_color: '#16181d', // primitive.color.road
    icons,
  }
}
