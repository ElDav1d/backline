import './Example.css'

interface ExampleProps {
  label: string
  onPress: () => void
}

export function Example({ label, onPress }: ExampleProps) {
  return (
    <button type="button" className="example" onClick={onPress}>
      {label}
    </button>
  )
}
