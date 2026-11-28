import { Link, useNavigate } from 'react-router-dom'
import { Check, Pencil, Plus, Printer, Save } from 'lucide-react'
import EstimateReport from '../components/estimate/EstimateReport'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/toastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { useStore } from '../hooks/useStore'
import { draftStore } from '../utils/stores'

export default function Result() {
  useDocumentTitle('Your estimate')
  const draft = useStore(draftStore)
  const { estimates, save } = useEstimates()
  const navigate = useNavigate()
  const toast = useToast()

  if (!draft) {
    return (
      <EmptyState title="No estimate to show" actions={<Link to="/estimate" className="btn btn-primary">Estimate a Laptop</Link>}>
        Enter a laptop's details to calculate its resale value.
      </EmptyState>
    )
  }

  const saved = estimates.some((r) => r.id === draft.id)
  const onSave = () => {
    if (save(draft)) toast('Estimate saved to your history.')
    else toast('Could not save. Browser storage is full or blocked.', 'error')
  }
  const startNew = () => {
    draftStore.set(null, { keepOnFailure: true })
    navigate('/estimate')
  }

  return (
    <>
      <PageHeader
        title="Your estimate"
        description={saved ? 'Saved to your history.' : 'Not saved yet. Save it to keep it in your history.'}
        actions={<>
          {saved ? (
            <Link to="/history" className="btn btn-saved"><Check size={17} />Saved, view history</Link>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onSave}><Save size={17} />Save Estimate</button>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}><Printer size={17} />Print Estimate</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/estimate', { state: { prefill: draft.input } })}><Pencil size={16} />Edit details</button>
          <button type="button" className="btn btn-secondary" onClick={startNew}><Plus size={17} />Start New Estimate</button>
        </>}
      />
      <EstimateReport record={draft} />
    </>
  )
}
