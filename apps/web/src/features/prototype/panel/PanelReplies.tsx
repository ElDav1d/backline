import { Check, Dash } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import { texts } from '@/shared/texts/es'
import type { ReplyShown } from '../model/panel-shown'
import { Row } from '../views/Row'
import styles from '../views/prototype-page.module.css'

interface PanelRepliesProps {
  replies: readonly ReplyShown[]
  none: boolean
  onGo: (href: string) => void
}

interface ReplyLabelProps {
  reply: ReplyShown
}

function ReplyLabel({ reply }: ReplyLabelProps) {
  if (reply.withDeal)
    return (
      <StatusLabel level="solved" pictogram={<Check />} word={reply.word} />
    )
  return <StatusLabel level="none" pictogram={<Dash />} word={reply.word} />
}

// What whoever rents replied: one with a deal leads to the deal, and one
// still to be chosen, to the public page of its wanted.
export function PanelReplies({ replies, none, onGo }: PanelRepliesProps) {
  const t = texts.prototype.panel.supplier.replies
  return (
    <section className={styles.block}>
      <h2 className={styles.sectionTitle}>{t.title}</h2>
      {none && <p className={styles.text}>{t.empty}</p>}
      {!none && (
        <ul className={styles.rows}>
          {replies.map((reply) => (
            <Row
              key={reply.key}
              title={reply.piece}
              href={reply.href}
              onGo={onGo}
              lines={[reply.where]}
              label={<ReplyLabel reply={reply} />}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
