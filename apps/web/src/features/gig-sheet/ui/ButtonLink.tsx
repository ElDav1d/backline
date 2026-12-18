import './ButtonLink.css'

interface ButtonLinkProps {
  children: string
  href: string
  onGo?: () => void
}

// A link that looks like the secondary button. Going to a page is a link, never
// a button; the photo draws this one as a button.
export function ButtonLink({ children, href, onGo }: ButtonLinkProps) {
  return (
    <a
      className="button-link"
      href={href}
      onClick={
        onGo === undefined
          ? undefined
          : (event) => {
              event.preventDefault()
              onGo()
            }
      }
    >
      {children}
    </a>
  )
}
