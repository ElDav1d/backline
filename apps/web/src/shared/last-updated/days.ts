// Whether the day of a decision is the day of `today`, in the clock of the
// device.
export function isSameDay(day: Date, today: Date): boolean {
  return (
    day.getFullYear() === today.getFullYear() &&
    day.getMonth() === today.getMonth() &&
    day.getDate() === today.getDate()
  )
}

// Whether `day` is the day before `today`, in the clock of the device.
export function isDayBefore(day: Date, today: Date): boolean {
  const before = new Date(today)
  before.setDate(today.getDate() - 1)
  return (
    day.getFullYear() === before.getFullYear() &&
    day.getMonth() === before.getMonth() &&
    day.getDate() === before.getDate()
  )
}
