import { useLayoutEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  title: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
}

export function Dialog({ title, children, onClose, busy }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby={id} onCancel={event => {
      event.preventDefault()
      if (!busy) onClose()
    }}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={id} className="text-xl font-semibold wrap-anywhere">{title}</h2>
        <button className="icon-button" aria-label="Close" disabled={busy} onClick={onClose}><X /></button>
      </div>
      {children}
    </dialog>
  )
}
