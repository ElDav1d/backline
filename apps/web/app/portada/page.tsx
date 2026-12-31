import { CoverScreen } from '@/features/prototype/public'

// PROTOTYPE (#563), not to be merged. The cover for whoever has no session.
// It lives here and not at the start: the start, without a session, asks to
// identify oneself, and its tests say so.
export default function CoverPage() {
  return <CoverScreen />
}
