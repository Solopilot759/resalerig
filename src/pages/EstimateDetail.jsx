import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Columns2, Printer, RefreshCw, Trash2 } from 'lucide-react'
import EstimateReport from '../components/estimate/EstimateReport'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import Notice from '../components/ui/Notice'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/toastContext'
import { getDemoEstimates } from '../config/demoData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { formatDate } from '../utils/format'
import { deviceName } from '../utils/specs'

export default function EstimateDetail() {
  const { id } = useParams()
  const { estimates, remove } = useEstimates()
  const demo = useMemo(() => getDemoEstimates(), [])
  const record = estimates.find((r) => r.id === id) ?? demo.find((r) => r.id === id)
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  useDocumentTitle(record ? deviceName(record.input) : 'Estimate not found')

  if (!record) {
    return (
      <EmptyState title="Estimate not found" actions={<Link to="/history" className="btn btn-primary">Go to history</Link>}>
        It may have been deleted from this browser.
      </EmptyState>
    )
  }

  const onDelete = () => {
    if (remove(record.id)) {
      toast('Estimate deleted.')
      navigate('/history', { replace: true })
    } else toast('Could not delete. Browser storage is blocked.', 'error')
    setConfirming(false)
  }

  return (
    <>
      <Link to={record.isDemo ? '/' : '/history'} className="back-link no-print"><ArrowLeft size={16} />{record.isDemo ? 'Back to dashboard' : 'Back to history'}</Link>
      <PageHeader
        title={record.isDemo ? 'Demo estimate' : 'Saved estimate'}
        description={record.isDemo ? 'A sample record for preview purposes.' : `Saved estimate from ${formatDate(record.createdAt)}.`}
        actions={<>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={17} />Print Estimate</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/estimate', { state: { prefill: record.input } })}><RefreshCw size={16} />Estimate again</button>
          {!record.isDemo && <>
            <Link to={`/compare?a=${record.id}`} className="btn btn-secondary"><Columns2 size={16} />Compare</Link>
            <button type="button" className="btn btn-danger-quiet" onClick={() => setConfirming(true)}><Trash2 size={16} />Delete</button>
          </>}
        </>}
      />
      {record.isDemo && <Notice>This is demo data. It is not one of your saved estimates.</Notice>}
      <EstimateReport record={record} />
      <ConfirmDialog open={confirming} title="Delete this estimate?" confirmLabel="Delete estimate" onConfirm={onDelete} onCancel={() => setConfirming(false)}>
        {deviceName(record.input)} will be removed from this browser. This cannot be undone.
      </ConfirmDialog>
    </>
  )
}
