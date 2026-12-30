// A command that keeps the computer from sleeping while it runs. Only macOS
// has `caffeinate`, and `-i` stops only the sleep of an idle computer: closing
// the lid can still put it to sleep.
export function awake(platform: string, command: string[]): string[] {
  return platform === 'darwin' ? ['caffeinate', '-i', ...command] : command
}
