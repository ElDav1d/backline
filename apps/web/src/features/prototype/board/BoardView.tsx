import type { Ref } from 'react'
import { Button } from 'ui/button'
import { Link } from 'ui/link'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import { LoadingKnob } from '@/shared/loading/LoadingKnob'
import { TabTitle } from '@/shared/tab-title/TabTitle'
import { texts } from '@/shared/texts/es'
import type { BoardShown } from '../model/board-shown'
import { PATHS } from '../model/paths'
import { PrototypeMark } from '../views/PrototypeMark'
import { SearchForm } from '../views/SearchForm'
import styles from '../views/prototype-page.module.css'
import { BoardRows } from './BoardRows'

interface BoardViewProps {
  // `null` while it is read or when it could not be.
  board: BoardShown | null
  loading: boolean
  failed: string | undefined
  searching: boolean
  city: string
  piece: string
  onCityChange: (city: string) => void
  onPieceChange: (piece: string) => void
  onSearch: () => void
  onTryAgain: () => void
  onGo: (href: string) => void
  titleRef: Ref<HTMLHeadingElement>
}

// The public list of the wanted that admit replies, with its search by city
// and by piece. Anyone reads it, without identifying themselves.
export function BoardView({
  board,
  loading,
  failed,
  searching,
  city,
  piece,
  onCityChange,
  onPieceChange,
  onSearch,
  onTryAgain,
  onGo,
  titleRef,
}: BoardViewProps) {
  const t = texts.prototype.board
  const hasFailed = failed !== undefined
  return (
    <div className={styles.screen}>
      <PageHeader href={PATHS.gigs} label={texts.brand.toGigs} />
      <main className={styles.landmark}>
        <TabTitle bar={t.title} />
        <PageBarTop
          title={t.title}
          titleRef={titleRef}
          back={{
            href: PATHS.cover,
            name: t.back,
            onGo: () => {
              onGo(PATHS.cover)
            },
          }}
        />
        <div className={styles.body}>
          <PrototypeMark />
          <p className={styles.text}>{t.intro}</p>
          <SearchForm
            city={city}
            piece={piece}
            onCityChange={onCityChange}
            onPieceChange={onPieceChange}
            onSearch={onSearch}
            searching={false}
          />
          <div className={styles.notice}>
            <Notice kind="error">{failed}</Notice>
          </div>
          {loading && <LoadingKnob size="page">{t.loading}</LoadingKnob>}
          {hasFailed && (
            <div className={styles.actions}>
              <Button variant="secondary" onPress={onTryAgain}>
                {t.tryAgain}
              </Button>
            </div>
          )}
          {board !== null && <BoardRows board={board} onGo={onGo} />}
          {searching && (
            <div className={styles.links}>
              <Link
                href={PATHS.board}
                onGo={() => {
                  onGo(PATHS.board)
                }}
              >
                {t.seeAll}
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
