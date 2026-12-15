import './Link.css'

interface LinkProps {
  href: string
  children: string
}

export function Link({ href, children }: LinkProps) {
  return (
    <a className="link" href={href}>
      {children}
    </a>
  )
}
