import { CircleX } from 'lucide-react'

/** The one close button every pop-up uses: a circled cross, top right. */
export function CloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button className={`close-btn${className ? ' ' + className : ''}`} onClick={onClick} aria-label="Close" title="Close">
      <CircleX size={30} strokeWidth={1.75} />
    </button>
  )
}
