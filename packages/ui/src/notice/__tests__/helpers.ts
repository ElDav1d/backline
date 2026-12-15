import { screen } from '@testing-library/react'

// The notice has no action of its own: the person only reads it. What it
// leaves to the test is to find its two regions.
export const findRegions = () => {
  const statusRegion = screen.getByRole('status')
  const alertRegion = screen.getByRole('alert')
  return { statusRegion, alertRegion }
}
