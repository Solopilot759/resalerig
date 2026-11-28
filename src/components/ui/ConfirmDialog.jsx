import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} className="dialog" onClose={() => open && onCancel()} onClick={(e) => e.target === ref.current && onCancel()} aria-labelledby="dialog-title">
      <div className="dialog-body">
        <h2 id="dialog-title">{title}</h2>
        <p>{children}</p>
        <div className="button-row end">
          <button type="button" className="btn btn-secondary" onClick={onCancel} autoFocus>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  )
}
