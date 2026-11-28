import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Columns2, Eye, Plus, Search, Trash2 } from 'lucide-react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import Notice from '../components/ui/Notice'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/toastContext'
import { BRANDS, CONDITIONS, labelOf } from '../config/options'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { formatDate, formatNaira } from '../utils/format'
import { deviceName, shortSpecs } from '../utils/specs'

const SORTS = {
  newest: { label: 'Newest first', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  oldest: { label: 'Oldest first', fn: (a, b) => new Date(a.createdAt) - new Date(b.createdAt) },
  high: { label: 'Price: high to low', fn: (a, b) => b.result.estimate - a.result.estimate },
  low: { label: 'Price: low to high', fn: (a, b) => a.result.estimate - b.result.estimate },
}

export default function History() {
  useDocumentTitle('Estimate History')
  const { estimates, remove, clear, issue } = useEstimates()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [pending, setPending] = useState(null) // a record to delete, or 'all'

  const query = params.get('q') ?? ''
  const brand = BRANDS.includes(params.get('brand')) ? params.get('brand') : ''
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'newest'
  // Filters live in the address so they survive opening a record and going back.
  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const rows = estimates
    .filter((r) => !brand || r.input.brand === brand)
    .filter((r) => {
      const haystack = [deviceName(r.input), r.input.brand, shortSpecs(r.input), r.input.notes, labelOf(CONDITIONS, r.input.condition)].join(' ').toLowerCase()
      return words.every((w) => haystack.includes(w))
    })
    .sort(SORTS[sort].fn)

  const confirm = () => {
    const ok = pending === 'all' ? clear() : remove(pending.id)
    if (ok) toast(pending === 'all' ? 'History cleared.' : 'Estimate deleted.')
    else toast('Could not update history. Browser storage is blocked.', 'error')
    setPending(null)
  }

  return (
    <>
      <PageHeader
        title="Estimate history"
        description="Every estimate you have saved in this browser."
        actions={<>
          {estimates.length > 0 && <button type="button" className="btn btn-danger-quiet" onClick={() => setPending('all')}><Trash2 size={16} />Clear history</button>}
          <Link to="/estimate" className="btn btn-primary"><Plus size={17} />New estimate</Link>
        </>}
      />
      {issue && <Notice tone="warn">{issue}</Notice>}

      {estimates.length === 0 ? (
        <EmptyState title="Your history is empty" actions={<Link to="/estimate" className="btn btn-primary">Estimate a Laptop</Link>}>
          Saved estimates appear here, ready to search, compare and print.
        </EmptyState>
      ) : (
        <>
          <div className="toolbar">
            <label className="search">
              <Search size={17} />
              <span className="sr-only">Search estimates</span>
              <input type="search" className="input" placeholder="Search by model, processor, storage or notes" value={query} onChange={(e) => setParam('q', e.target.value)} />
            </label>
            <label>
              <span className="sr-only">Filter by brand</span>
              <select className="input" value={brand} onChange={(e) => setParam('brand', e.target.value)}>
                <option value="">All brands</option>
                {BRANDS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Sort estimates</span>
              <select className="input" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
              </select>
            </label>
          </div>
          <p className="result-count" role="status">Showing {rows.length} of {estimates.length} saved</p>

          {rows.length === 0 ? (
            <EmptyState title="No matching estimates" actions={<button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button>}>
              Try a different search term or brand.
            </EmptyState>
          ) : (
            <div className="card table-card">
              <table className="table">
                <thead><tr><th>Laptop</th><th>Condition</th><th>Date saved</th><th className="num">Estimate</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="cell-name"><Link to={`/history/${r.id}`}>{deviceName(r.input)}</Link><span>{shortSpecs(r.input)}</span></td>
                      <td data-label="Condition">{labelOf(CONDITIONS, r.input.condition)}</td>
                      <td data-label="Saved">{formatDate(r.createdAt)}</td>
                      <td data-label="Estimate" className="num price">{formatNaira(r.result.estimate)}</td>
                      <td className="cell-actions">
                        <Link className="icon-btn" to={`/history/${r.id}`} aria-label={`View ${deviceName(r.input)}`} title="View"><Eye size={17} /></Link>
                        <Link className="icon-btn" to={`/compare?a=${r.id}`} aria-label={`Compare ${deviceName(r.input)}`} title="Compare"><Columns2 size={17} /></Link>
                        <button type="button" className="icon-btn danger" onClick={() => setPending(r)} aria-label={`Delete ${deviceName(r.input)}`} title="Delete"><Trash2 size={17} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <ConfirmDialog open={pending !== null} title={pending === 'all' ? 'Clear all history?' : 'Delete this estimate?'} confirmLabel={pending === 'all' ? 'Clear history' : 'Delete estimate'} onConfirm={confirm} onCancel={() => setPending(null)}>
        {pending === 'all'
          ? `All ${estimates.length} saved estimates will be removed from this browser, including any hidden by filters. This cannot be undone.`
          : pending && `${deviceName(pending.input)} will be removed from this browser. This cannot be undone.`}
      </ConfirmDialog>
    </>
  )
}
