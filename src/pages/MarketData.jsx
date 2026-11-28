import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import Statistics from '../components/market/Statistics'
import PageHeader from '../components/ui/PageHeader'
import { RAM, STORAGE, labelOf } from '../config/options'
import { PRICING } from '../config/pricing'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate, formatNaira } from '../utils/format'
import { CALIBRATION, DATASET, LISTINGS, median } from '../utils/market'
import { accuracy } from '../utils/stats'

const percent = (n) => `${Math.round(n * 100)}%`
const unique = (key) => [...new Set(LISTINGS.map((l) => l[key]))].sort()

export default function MarketData() {
  useDocumentTitle('Market Data')
  const [brand, setBrand] = useState('')
  const [processor, setProcessor] = useState('')
  const fit = accuracy()
  const rows = LISTINGS.filter((l) => (!brand || l.brand === brand) && (!processor || l.processor === processor)).sort((a, b) => a.price - b.price)

  return (
    <>
      <PageHeader title="Market data" description={`Asking prices collected from ${DATASET.source} on ${formatDate(DATASET.collected)}. This is a fixed snapshot, not a live feed.`} />

      <dl className="stats card">
        <div><dt>Listings used</dt><dd>{LISTINGS.length}</dd><p>Identical offers counted once</p></div>
        <div><dt>Median asking price</dt><dd>{formatNaira(median(LISTINGS.map((l) => l.price)))}</dd><p>Across all listings used</p></div>
        <div><dt>Typical difference</dt><dd>{fit ? percent(fit.medianPercentageError) : '—'}</dd><p>{fit ? `Formula against asking price. ${percent(fit.within25)} fall within 25%.` : 'Not enough data'}</p></div>
      </dl>

      <div className="data-notes">
        <section className="card panel">
          <h2>How it changes the estimate</h2>
          <ol>
            <li>Each listing's specifications are priced with the ResaleRig formula, before age and condition.</li>
            {CALIBRATION.used && <li>The median asking price is {percent(CALIBRATION.askingRatio)} of that value.</li>}
            <li>Private sellers are assumed to get {percent(PRICING.market.resaleShare)} of a dealer's asking price.</li>
            <li>So a laptop of 5 years or more now keeps {percent(CALIBRATION.anchor)}, and newer age groups are shifted up in proportion.</li>
          </ol>
        </section>
        <section className="card panel">
          <h2>What it does not cover</h2>
          <ul>
            <li>Mostly HP and Dell business laptops with older Intel processors.</li>
            <li>Apple, AMD and newer laptops rely on assumptions.</li>
            <li>Listings rarely state condition, battery health or age. They are treated as 5 years or older, in very good condition, based on the processor generation.</li>
            <li>The typical difference is measured on the same listings used for calibration, so it is not a test on unseen prices.</li>
            <li>Prices were collected on Black Friday and may include temporary discounts.</li>
          </ul>
        </section>
      </div>

      <Statistics />

      <div className="toolbar toolbar-data">
        <p className="result-count" role="status">Showing {rows.length} of {LISTINGS.length} listings</p>
        <label><span className="sr-only">Filter by brand</span>
          <select className="input" value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="">All brands</option>
            {unique('brand').map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label><span className="sr-only">Filter by processor</span>
          <select className="input" value={processor} onChange={(e) => setProcessor(e.target.value)}>
            <option value="">All processors</option>
            {unique('processor').map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
      </div>

      <div className="card table-card">
        <table className="table">
          <thead><tr><th>Laptop</th><th>Memory and storage</th><th>Generation</th><th className="num">Asking price</th><th><span className="sr-only">Source</span></th></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.url}>
                <td className="cell-name"><strong>{l.model}</strong><span>Intel {l.processor}</span></td>
                <td data-label="Specs">{labelOf(RAM, l.ram)}, {labelOf(STORAGE, l.storage)}</td>
                <td data-label="Generation">{l.generation}, from {l.generationFrom}</td>
                <td data-label="Asking price" className="num price">{formatNaira(l.price)}</td>
                <td className="cell-actions"><a className="icon-btn" href={l.url} target="_blank" rel="noreferrer" aria-label={`Open the listing for ${l.model} at ${formatNaira(l.price)}`} title="Open listing"><ExternalLink size={16} /></a></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="5">No listings match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
