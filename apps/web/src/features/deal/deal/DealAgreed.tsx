import type { AgreedShown } from '../model/deal-agreed'
import { Disclosure } from '../ui/Disclosure'
import { DealAgreedBlock } from './DealAgreedBlock'

interface DealAgreedProps {
  agreed: AgreedShown
}

// «Todo lo acordado»: the whole deal, in its blocks, closed until asked for.
export function DealAgreed({ agreed }: DealAgreedProps) {
  return (
    <Disclosure title={agreed.title} hint={agreed.hint}>
      {agreed.blocks.map((block) => (
        <DealAgreedBlock
          key={block.title}
          title={block.title}
          paragraphs={block.paragraphs}
        />
      ))}
    </Disclosure>
  )
}
