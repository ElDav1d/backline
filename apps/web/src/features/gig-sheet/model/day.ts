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
