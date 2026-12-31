import type { Ref } from 'react'
import { Link } from 'ui/link'
import { PageHeader } from 'ui/page-header'
import { PRIVACY_PATH } from '@/shared/privacy/privacy-path'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import { PATHS } from '../model/paths'
import { ButtonLink } from '../ui/ButtonLink'
import { PrototypeMark } from '../views/PrototypeMark'
import { ReputationSaid } from '../views/ReputationSaid'
import { SearchForm } from '../views/SearchForm'
import styles from '../views/prototype-page.module.css'
import { CoverHero } from './CoverHero'

interface CoverViewProps {
  city: string
  piece: string
  onCityChange: (city: string) => void
  onPieceChange: (piece: string) => void
  onSearch: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

const STATES = ['trusted', 'unknown', 'questioned'] as const

// The cover: what the product is, for whoever has no session, and its two
// doors: entering or registering, and the list of wanted with its search.
export function CoverView({
  city,
  piece,
  onCityChange,
  onPieceChange,
  onSearch,
  onGo,
  titleRef,
}: CoverViewProps) {
  const t = texts.prototype.cover
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.tabTitle} />
        <div className={styles.body} data-width="wide">
          <PrototypeMark />
          <CoverHero titleRef={titleRef} />
          <div className={styles.blocks}>
            <section className={styles.block}>
              <h2 className={styles.sectionTitle}>{t.account.title}</h2>
              <p className={styles.text}>{t.account.text}</p>
              <div className={styles.actions}>
                <ButtonLink
                  primary
                  href={PATHS.enter}
                  onGo={() => {
                    onGo(PATHS.enter)
                  }}
                >
                  {t.account.go}
                </ButtonLink>
              </div>
            </section>
            <section className={styles.block}>
              <h2 className={styles.sectionTitle}>{t.lineup.title}</h2>
              <p className={styles.text}>{t.lineup.text}</p>
              <div className={styles.links}>
                <Link
                  href={PATHS.withCode}
                  onGo={() => {
                    onGo(PATHS.withCode)
                  }}
                >
                  {t.lineup.go}
                </Link>
              </div>
            </section>
          </div>
          <section className={styles.block}>
            <h2 className={styles.sectionTitle}>{t.board.title}</h2>
            <p className={styles.text}>{t.board.text}</p>
            <SearchForm
              city={city}
              piece={piece}
              onCityChange={onCityChange}
              onPieceChange={onPieceChange}
              onSearch={onSearch}
              searching={false}
            />
            <div className={styles.links}>
              <Link
                href={PATHS.board}
                onGo={() => {
                  onGo(PATHS.board)
                }}
              >
                {t.board.go}
              </Link>
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t.how.title}</h2>
            <ol className={styles.list}>
              {t.how.steps.map((step) => (
                <li key={step.lead}>
                  <strong className={styles.lead}>{step.lead}</strong>
                  {step.rest}
                </li>
              ))}
            </ol>
          </section>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t.reputation.title}</h2>
            <p className={styles.text}>{t.reputation.text}</p>
            <div className={styles.blocks}>
              {STATES.map((state) => (
                <ReputationSaid
                  key={state}
                  state={state}
                  word={texts.prototype.reputation[state].word}
                  lines={[texts.prototype.reputation[state].brief]}
                />
              ))}
            </div>
          </section>
          <div className={styles.links}>
            <Link
              href={PRIVACY_PATH}
              onGo={() => {
                onGo(PRIVACY_PATH)
              }}
            >
              {texts.privacy.link}
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
