// Gives what is written to whoever is looking: on a phone, to the share menu
// of the device; on a computer, or without that menu, to the clipboard. Says
// whether it was copied, which is the only thing the screen has to tell.
export async function shareOrCopy(
  shared: ShareData,
  written: string,
): Promise<boolean> {
  // Not every device offers a way to share.
  const device: Partial<Navigator> = navigator
  // On a computer it is copied even if the browser has a share menu: whoever is
  // there wants to paste it.
  const onComputer = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (device.share !== undefined && !onComputer()) {
    // Whoever cancels it has nothing more to see.
    await device.share(shared).catch(() => undefined)
    return false
  }
  // Copied or not, the screen says only what happened.
  return navigator.clipboard.writeText(written).then(
    () => true,
    () => false,
  )
}
