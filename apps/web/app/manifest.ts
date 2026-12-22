import type { MetadataRoute } from 'next'
import { texts } from '@/shared/texts/es'

// What lets the web be installed on the phone, to open it from the home
// screen and read without signal what was opened. Without `start_url`, the
// installed web opens the page it was installed from: the gig sheet of its
// link. Its scope is the whole web, so that going from the day or the load
// list back to the sheet, or anywhere else, stays in the installed web. It has
// no icons: the contract photo does not draw one yet.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: texts.brand.name,
    short_name: texts.brand.name,
    lang: 'es',
    display: 'standalone',
    scope: '/',
  }
}
