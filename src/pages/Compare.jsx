import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeftRight, Check } from 'lucide-react'
import CurrencySelect from '../components/ui/CurrencySelect'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { PRICING } from '../config/pricing'
import { AGES, BATTERIES, CONDITIONS, GRAPHICS, RAM, SCREENS, STORAGE, labelOf } from '../config/options'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { usePreferences } from '../hooks/usePreferences'
import { useRates } from '../hooks/useRates'
import { formatCurrency, formatDate, formatNaira } from '../utils/format'
import { deviceName, generationKey, generationLabel, processorName, usesGeneration } from '../utils/specs'
import pair from '../assets/images/pair.webp'

const rank = (list, value) => list.length - list.findIndex((o) => o.value === value)
const storageScore = (v) => (v.startsWith('ssd') ? 100000 : 0) + Number(v.split('-')[1])
const processorScore = (i) => (PRICING.processor[i.processor] ?? 0) + (PRICING.generation[i.processorBrand]?.[generationKey(i)] ?? 0)

// "score" decides which side is marked as stronger. Rows without it are informational.
const ROWS = [
  { label: 'Estimated resale value', value: (r) => formatNaira(r.result.estimate), score: (r) => r.result.estimate, strong: 'Higher', main: true },
  { label: 'Price range', value: (r) => `${formatNaira(r.result.min)} to ${formatNaira(r.result.max)}` },
  { label: 'Processor', value: (r) => processorName(r.input), sub: (r) => (usesGeneration(r.input) ? generationLabel(r.input) : ''), score: (r) => processorScore(r.input) },
  { label: 'RAM', value: (r) => labelOf(RAM, r.input.ram), score: (r) => Number(r.input.ram) },
  { label: 'Storage', value: (r) => labelOf(STORAGE, r.input.storage), score: (r) => storageScore(r.input.storage) },
  { label: 'Condition', value: (r) => labelOf(CONDITIONS, r.input.condition), score: (r) => rank(CONDITIONS, r.input.condition) },
  { label: 'Battery health', value: (r) => labelOf(BATTERIES, r.input.battery), score: (r) => rank(BATTERIES, r.input.battery) },
  { label: 'Graphics', value: (r) => labelOf(GRAPHICS, r.input.graphics), score: (r) => (r.input.graphics === 'dedicated' ? 1 : 0) },
  { label: 'Screen size', value: (r) => labelOf(SCREENS, r.input.screen) },
  { label: 'Age', value: (r) => labelOf(AGES, r.input.age), score: (r) => rank(AGES, r.input.age), strong: 'Newer' },
]

export default function Compare() {
  useDocumentTitle('Compare Laptops')
  const { estimates } = useEstimates()
  const [params, setParams] = useSearchParams()
  const [{ currency }, update] = usePreferences()
  const { convert } = useRates()
  const code = currency === 'NGN' ? 'USD' : currency

  if (estimates.length < 2) {
    return (
      <>
        <PageHeader title="Compare laptops" description="Put two saved estimates side by side." />
        <EmptyState image={pair} title={estimates.length ? 'Save one more estimate' : 'Save two estimates to compare'} actions={<Link to="/estimate" className="btn btn-primary">Estimate a Laptop</Link>}>
          {estimates.length ? 'You have 1 saved laptop. A comparison needs two.' : 'A comparison needs two saved laptops.'}
        </EmptyState>
      </>
    )
  }

  const find = (id) => estimates.find((r) => r.id === id)
  const a = find(params.get('a')) ?? estimates[0]
  const requestedB = find(params.get('b'))
  const b = requestedB && requestedB.id !== a.id ? requestedB : estimates.find((r) => r.id !== a.id)
  const choose = (aId, bId) => setParams({ a: aId, b: bId }, { replace: true })
  const optionLabel = (r) => `${deviceName(r.input)}, ${formatNaira(r.result.estimate)} (${formatDate(r.createdAt)})`
  const difference = Math.abs(a.result.estimate - b.result.estimate)
  const leader = a.result.estimate >= b.result.estimate ? a : b

  return (
    <>
      <PageHeader title="Compare laptops" description="Put two saved estimates side by side." />

      <div className="compare-banner">
        <div>
          <h2>{difference === 0 ? 'Both laptops have the same estimate' : `${deviceName(leader.input)} is estimated ${formatNaira(difference)} higher`}</h2>
          {difference > 0 && <p>About {formatCurrency(convert(difference, 'NGN', code), code)} at the {code} rate in your converter.</p>}
        </div>
        <img src={pair} alt="" />
      </div>

      <div className="compare-pickers card">
        <label><span>First laptop</span>
          <select className="input" value={a.id} onChange={(e) => choose(e.target.value, b.id)}>
            {estimates.map((r) => <option key={r.id} value={r.id} disabled={r.id === b.id}>{optionLabel(r)}</option>)}
          </select>
        </label>
        <button type="button" className="icon-btn bordered" onClick={() => choose(b.id, a.id)} aria-label="Swap laptops" title="Swap laptops"><ArrowLeftRight size={17} /></button>
        <label><span>Second laptop</span>
          <select className="input" value={b.id} onChange={(e) => choose(a.id, e.target.value)}>
            {estimates.map((r) => <option key={r.id} value={r.id} disabled={r.id === a.id}>{optionLabel(r)}</option>)}
          </select>
        </label>
      </div>

      <div className="card compare-card">
        <table className="compare-table">
          <thead>
            <tr>
              <th><span className="sr-only">Feature</span></th>
              {[a, b].map((r) => <th key={r.id} scope="col"><Link to={`/history/${r.id}`}>{deviceName(r.input)}</Link></th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const scores = row.score ? [row.score(a), row.score(b)] : []
              return (
                <tr key={row.label} className={row.main ? 'main' : ''}>
                  <th scope="row">{row.label}</th>
                  {[a, b].map((r, i) => {
                    const wins = row.score && scores[i] > scores[1 - i]
                    return (
                      <td key={r.id} className={wins ? 'wins' : ''}>
                        <strong>{row.value(r)}</strong>
                        {row.sub?.(r) && <small>{row.sub(r)}</small>}
                        {row.main && <small>{formatCurrency(convert(r.result.estimate, 'NGN', code), code)}</small>}
                        {wins && <span className="tag"><Check size={12} strokeWidth={3} />{row.strong ?? 'Stronger'}</span>}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="compare-foot">
        <p className="fine">Markers follow ResaleRig's pricing rules. They are not performance benchmarks.</p>
        <label className="compact-select"><span>Show also in</span><CurrencySelect value={code} onChange={(c) => update({ currency: c })} exclude={['NGN']} /></label>
      </div>
    </>
  )
}
