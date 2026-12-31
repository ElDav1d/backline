import { Button } from 'ui/button'
import { TextField } from 'ui/text-field'
import { texts } from '@/shared/texts/es'
import styles from './prototype-page.module.css'

interface SearchFormProps {
  city: string
  piece: string
  onCityChange: (city: string) => void
  onPieceChange: (piece: string) => void
  onSearch: () => void
  searching: boolean
}

// The search of the list of wanted: by city and by piece. What is left blank
// is not searched for.
export function SearchForm({
  city,
  piece,
  onCityChange,
  onPieceChange,
  onSearch,
  searching,
}: SearchFormProps) {
  const t = texts.prototype.search
  return (
    <form
      className={styles.fields}
      role="search"
      aria-label={t.title}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSearch()
      }}
    >
      <div className={styles.blocks}>
        <TextField
          label={t.city}
          placeholder={t.cityExample}
          value={city}
          onChange={onCityChange}
        />
        <TextField
          label={t.piece}
          placeholder={t.pieceExample}
          value={piece}
          onChange={onPieceChange}
        />
      </div>
      <div className={styles.actions}>
        <Button
          variant="primary"
          type="submit"
          waiting={searching}
          waitingLabel={t.going}
        >
          {t.go}
        </Button>
      </div>
    </form>
  )
}
