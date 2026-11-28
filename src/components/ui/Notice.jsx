import { Info } from 'lucide-react'

export default function Notice({ children, action, tone = 'info' }) {
  return (
    <div className={`notice notice-${tone} no-print`} role="note">
      <Info size={18} />
      <p>{children}</p>
      {action}
    </div>
  )
}
