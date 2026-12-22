import { texts } from '@/shared/texts/es'
import { PageBarBottom } from 'ui/page-bar'
import { ButtonLink } from '../ui/ButtonLink'

interface GigSheetChooseBarProps {
  // Where a band says what fits it.
  chooseHref: string
  onGo: (href: string) => void
}

// The bar of the bottom of the sheet, with the way to say what fits each band.
export function GigSheetChooseBar({
  chooseHref,
  onGo,
}: GigSheetChooseBarProps) {
  return (
    <PageBarBottom label={texts.pageBar.actions}>
      <ButtonLink
        primary
        href={chooseHref}
        onGo={() => {
          onGo(chooseHref)
        }}
      >
        {texts.gigSheet.choices.action}
      </ButtonLink>
    </PageBarBottom>
  )
}
