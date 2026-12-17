import type { Ref } from 'react'
import { texts } from '@/shared/texts/es'
import { Button } from 'ui/button'
import { Notice } from 'ui/notice'
import { PageBarTop } from 'ui/page-bar'
import { PageHeader } from 'ui/page-header'
import './gig-sheet-page.css'

// What the sheet shows, already written for the screen.
export interface GigSheetShown {
  venue: string
  day: string
  address: string | null
  contact: string | null
  times: { label: string; time: string }[]
  bands: string[]
}

interface GigSheetViewProps {
  // `null` while it is read or when it could not be.
  sheet: GigSheetShown | null
  loading: boolean
  failed: boolean
  onTryAgain: () => void
  titleRef: Ref<HTMLHeadingElement>
  failedRef: Ref<HTMLDivElement>
}

export function GigSheetView({
  sheet,
  loading,
  failed,
  onTryAgain,
  titleRef,
  failedRef,
}: GigSheetViewProps) {
  const t = texts.gigSheet
  return (
    <div className="gig-sheet-screen">
      <PageHeader href="/" name={texts.brand.name} label={texts.brand.toGigs} />
      <PageBarTop title={sheet?.venue ?? t.open.title} titleRef={titleRef} />
      <div className="gig-sheet-body">
        <div className="gig-sheet-notice" ref={failedRef} tabIndex={-1}>
          <Notice kind="error">{failed ? t.open.failed : undefined}</Notice>
        </div>
        {loading ? <p className="gig-sheet-text">{t.open.loading}</p> : null}
        {failed ? (
          <div className="gig-sheet-actions">
            <Button variant="secondary" onPress={onTryAgain}>
              {t.open.tryAgain}
            </Button>
          </div>
        ) : null}
        {sheet === null ? null : (
          <>
            <p className="gig-sheet-text gig-sheet-text--strong">{sheet.day}</p>
            {sheet.address === null ? null : (
              <section aria-labelledby="gig-sheet-address">
                <h2 id="gig-sheet-address" className="gig-sheet-section__title">
                  {t.create.address}
                </h2>
                <p className="gig-sheet-text">{sheet.address}</p>
              </section>
            )}
            {sheet.contact === null ? null : (
              <section aria-labelledby="gig-sheet-contact">
                <h2 id="gig-sheet-contact" className="gig-sheet-section__title">
                  {t.create.contactSection}
                </h2>
                <p className="gig-sheet-text">{sheet.contact}</p>
              </section>
            )}
            {sheet.times.length === 0 ? null : (
              <section aria-labelledby="gig-sheet-times">
                <h2 id="gig-sheet-times" className="gig-sheet-section__title">
                  {t.create.timesSection}
                </h2>
                <ul className="gig-sheet-list">
                  {sheet.times.map(({ label, time }) => (
                    <li key={label} className="gig-sheet-text">
                      {t.open.labelled(label, time)}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="gig-sheet-bands">
              <h2 id="gig-sheet-bands" className="gig-sheet-section__title">
                {t.create.bandsSection}
              </h2>
              <ul className="gig-sheet-list">
                {sheet.bands.map((band, position) => (
                  <li key={position} className="gig-sheet-text">
                    {band}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
