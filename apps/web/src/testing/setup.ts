import '@testing-library/jest-dom/vitest'

// jsdom lays nothing out, so it has no scrolling: a screen that scrolls to
// something finds the function and does nothing. Some tests have no DOM.
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = () => undefined
}
