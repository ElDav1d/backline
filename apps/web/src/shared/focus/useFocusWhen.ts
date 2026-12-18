import { useEffect, type RefObject } from 'react'

// Moves the focus to an element every time `turn` changes, and on the first
// render if `turn` is above zero or `onMount` is set. A screen that shows an
// error moves the focus to it, so that a screen reader says it.
export function useFocusWhen(
  target: RefObject<HTMLElement | null>,
  turn: number,
): void {
  useEffect(() => {
    if (turn > 0) target.current?.focus()
  }, [target, turn])
}

export function useFocusOnMount(target: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    target.current?.focus()
  }, [target])
}
