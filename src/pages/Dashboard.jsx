import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Calculator, ChevronRight, Eye } from 'lucide-react'
import ValueChart from '../components/dashboard/ValueChart'
import EmptyState from '../components/ui/EmptyState'
import Notice from '../components/ui/Notice'
import { getDemoEstimates } from '../config/demoData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { usePreferences } from '../hooks/usePreferences'
import { formatDate, formatNaira } from '../utils/format'
import { deviceName, shortSpecs } from '../utils/specs'
import hero from '../assets/images/hero.webp'

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const { estimates, issue } = useEstimates()
  const [{ showDemo }, update] = usePreferences()
  const demo = useMemo(() => getDemoEstimates(), [])
  const isDemo = estimates.length === 0 && showDemo
  const records = isDemo ? demo : estimates

  const values = records.map((r) => r.result.estimate)
  const highest = records.reduce((best, r) => (!best || r.result.estimate > best.result.estimate ? r : best), null)
  const average = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0
  const recent = [...records].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  return (
    <>
      {issue && <Notice tone="warn">{issue}</Notice>}
      <section className="hero">
        <div className="hero-copy">
          <h1>Welcome to ResaleRig</h1>
          <p>Find out what a used laptop could resell for, based on its specifications, age and condition.</p>
          <div className="button-row">
            <Link to="/estimate" className="btn btn-primary btn-lg"><Calculator size={18} />Estimate a Laptop</Link>
            <Link to="/converter" className="btn btn-ghost btn-lg"><ArrowLeftRight size={18} />Convert a price</Link>
          </div>
        </div>
        <img src={hero} alt="Illustration of an open laptop showing a resale estimate" />
      </section>

      {isDemo && (
        <Notice action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => update({ showDemo: false })}>Hide demo data</button>}>
          You are viewing demo records. They are samples, not your estimates, and are not saved to your history.
        </Notice>
      )}

      <dl className="stats card">
        <div>
          <dt>Laptops evaluated</dt>
          <dd>{records.length}</dd>
          <p>{isDemo ? 'Demo records' : 'Saved estimates'}</p>
        </div>
        <div>
          <dt>Average estimated value</dt>
          <dd>{records.length ? formatNaira(average) : '—'}</dd>
          <p>{records.length ? `Across ${records.length} ${records.length === 1 ? 'laptop' : 'laptops'}` : 'No estimates yet'}</p>
        </div>
        <div>
          <dt>Highest estimated value</dt>
          <dd className="positive">{highest ? formatNaira(highest.result.estimate) : '—'}</dd>
          <p>{highest ? deviceName(highest.input) : 'No estimates yet'}</p>
        </div>
      </dl>

      {records.length === 0 ? (
        <EmptyState
          title="No saved estimates yet"
          actions={<>
            <Link to="/estimate" className="btn btn-primary">Estimate a Laptop</Link>
            <button type="button" className="btn btn-secondary" onClick={() => update({ showDemo: true })}><Eye size={17} />Preview with demo data</button>
          </>}
        >
          Save your first estimate to see totals, recent records and a value chart here.
        </EmptyState>
      ) : (
        <div className="dashboard-grid">
          <section className="card panel">
            <h2>Estimated values over time</h2>
            <p className="muted">Each point is one {isDemo ? 'demo record' : 'saved estimate'}, in order of date.</p>
            <ValueChart records={records} />
          </section>
          <section className="card panel">
            <div className="panel-head">
              <h2>Recent estimates</h2>
              {!isDemo && <Link to="/history" className="text-link">View all</Link>}
            </div>
            <ul className="recent">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link to={`/history/${r.id}`}>
                    <div>
                      <strong>{deviceName(r.input)} {r.isDemo && <span className="badge badge-demo">Demo</span>}</strong>
                      <span>{shortSpecs(r.input)}</span>
                    </div>
                    <div className="recent-value">
                      <strong>{formatNaira(r.result.estimate)}</strong>
                      <span>{formatDate(r.createdAt)}</span>
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  )
}
