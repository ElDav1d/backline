export type ThemeChoice = 'light' | 'dark' | 'system'

// `system` leaves the choice to the device: the tokens follow its preference
// whenever the root has no `data-theme`.
export function applyTheme(root: HTMLElement, choice: ThemeChoice): void {
  if (choice === 'system') {
    delete root.dataset.theme
  } else {
    root.dataset.theme = choice
  }
}
