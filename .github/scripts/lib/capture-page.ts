// How the browser that paints a story is set up. Its language is Spanish, so
// that a date input reads dd/mm/yyyy and an hour reads in 24 hours, as the
// contract photo has them.

const LOCALE = 'es-ES'
const SYSTEM_LOCALE = 'es_ES.UTF-8'

// The options of each page: the locale its scripts see.
export function pageOptions(): { locale: string } {
  return { locale: LOCALE }
}

// The environment of the browser. Chromium takes the format of a date input
// from the system's locale (LANG), not from the page: a page in Spanish still
// shows 12/19/2026 and 09:30 PM when the system is in English. The rest of the
// environment stays as it is.
export function browserEnv(base: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return { ...base, LANG: SYSTEM_LOCALE, LC_ALL: SYSTEM_LOCALE }
}

// The viewport of a capture. Its width is the photo's. Its height is 1 px on
// purpose: the story's root takes its height from the window (see
// packages/ui/.storybook/preview.css), so a short window lets the capture
// stretch to the content of the story, and not to a minimum of 800 px. The
// full-page screenshot takes the rest.
export function viewportOf(width: number): { width: number; height: number } {
  return { width, height: 1 }
}
