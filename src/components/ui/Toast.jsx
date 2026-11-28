import { useCallback, useRef, useState } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { ToastContext } from './toastContext'

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const show = useCallback((message, tone = 'success') => {
    clearTimeout(timer.current)
    setToast({ message, tone })
    timer.current = setTimeout(() => setToast(null), 4000)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className={`toast toast-${toast.tone}`}>
            {toast.tone === 'success' ? <CircleCheck size={18} /> : <CircleAlert size={18} />}
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
