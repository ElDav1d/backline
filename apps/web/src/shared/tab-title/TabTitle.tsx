import { texts } from '@/shared/texts/es'

// The title of the tab: what the bar at the top of the screen says, and the
// brand. A screen with no title in its bar gives none. React writes it in the
// head of the page, and takes it away with the screen.
export function TabTitle({ bar }: { bar?: string }) {
  const title = () => {
    if (bar === undefined) return texts.brand.name
    return `${bar} · ${texts.brand.name}`
  }
  return <title>{title()}</title>
}
