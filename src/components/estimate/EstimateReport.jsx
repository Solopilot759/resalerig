import { TriangleAlert } from 'lucide-react'
import { AGES, BATTERIES, CONDITIONS, GRAPHICS, RAM, SCREENS, STORAGE, labelOf } from '../../config/options'
import { assessCondition } from '../../utils/estimate'
import { formatDateTime, formatNaira } from '../../utils/format'
import { deviceName, generationLabel, processorName, shortSpecs } from '../../utils/specs'
import Logo from '../ui/Logo'
import Breakdown from './Breakdown'
import CurrencyPanel from './CurrencyPanel'
import ListingsPanel from './ListingsPanel'
import RangeScale from './RangeScale'

export default function EstimateReport({ record }) {
  const { input, result } = record
  const assessment = assessCondition(input)
  const specs = [
    ['Brand', input.brand],
    ...(input.modelName ? [['Model', input.modelName]] : []),
    ['Processor', processorName(input)],
    ['Generation', generationLabel(input)],
    ['RAM', labelOf(RAM, input.ram)],
    ['Storage', labelOf(STORAGE, input.storage)],
    ['Graphics', labelOf(GRAPHICS, input.graphics)],
    ['Screen size', labelOf(SCREENS, input.screen)],
    ['Age', labelOf(AGES, input.age)],
    ['Condition', labelOf(CONDITIONS, input.condition)],
    ['Battery health', labelOf(BATTERIES, input.battery)],
  ]

  return (
    <article className="report">
      <div className="print-header">
        <Logo />
        <span>Estimate prepared {formatDateTime(record.createdAt)}</span>
      </div>

      <section className="valuation">
        <div>
          <h2>{deviceName(input)}</h2>
          <p>{shortSpecs(input)}</p>
        </div>
        <div>
          <p className="valuation-label">Estimated resale price</p>
          <p className="valuation-price">{formatNaira(result.estimate)}</p>
          <p className="valuation-note">Illustrative estimate, not a verified market price</p>
        </div>
        <RangeScale min={result.min} estimate={result.estimate} max={result.max} />
      </section>

      <div className="report-grid">
        <section className="card panel report-main">
          <div className="panel-head">
            <h2>How the price is built</h2>
          </div>
          <p className="muted">Specifications add to the brand base value. Age, condition and battery then adjust it.</p>
          <Breakdown rows={result.breakdown} total={result.estimate} />
        </section>

        <div className="report-side">
          <section className="card panel">
            <div className="panel-head">
              <h2>Condition assessment</h2>
              <span className={`badge badge-${assessment.tone}`}>{assessment.rating}</span>
            </div>
            <div className={`meter meter-${assessment.tone}`} role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow={assessment.score} aria-label="Condition score">
              <i style={{ width: `${assessment.score}%` }} />
            </div>
            <p className="meter-caption">Condition score {assessment.score} out of 100</p>
            <p>{assessment.conditionNote}</p>
            <p>{assessment.batteryNote}</p>
          </section>
          <CurrencyPanel result={result} />
          <ListingsPanel input={input} />
        </div>
      </div>

      <section className="card panel">
        <h2>Specifications</h2>
        <dl className="spec-grid">
          {specs.map(([term, value]) => (
            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {input.notes && (
          <div className="notes">
            <h3>Additional information</h3>
            <p>{input.notes}</p>
            <p className="fine">Notes are kept for reference and do not change the price.</p>
          </div>
        )}
      </section>

      <aside className="disclaimer">
        <TriangleAlert size={20} />
        <p>
          This price is an indicative estimate produced by fixed rules, Naira assumptions and a limited sample of online asking prices. It is not a guaranteed market
          valuation or an offer to buy. Actual prices depend on location, demand, accessories, faults and negotiation. Check current listings
          before you buy or sell.
        </p>
      </aside>
    </article>
  )
}
