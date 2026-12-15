import './PageHeader.css'

interface PageHeaderProps {
  href: string
  name: string
  label: string
}

export function PageHeader({ href, name, label }: PageHeaderProps) {
  return (
    <header className="page-header">
      <a className="page-header__brand" href={href} aria-label={label}>
        <span className="page-header__symbol" aria-hidden="true" />
        <span className="page-header__name">{name}</span>
      </a>
    </header>
  )
}
