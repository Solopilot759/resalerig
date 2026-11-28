import { formatNaira } from '../../utils/format'
import { accuracy, groupStatistics } from '../../utils/stats'

const money = (value) => (value === null ? '—' : formatNaira(Math.round(value)))
const percent = (value, digits = 0) => (value === null ? '—' : `${(value * 100).toFixed(digits)}%`)

const COLUMNS = [
  ['Listings', (g) => g.count],
  ['Mean', (g) => money(g.mean)],
  ['Median', (g) => money(g.median)],
  ['Std. deviation', (g) => money(g.standardDeviation)],
  ['Variation', (g) => percent(g.variation)],
  ['Minimum', (g) => money(g.min)],
  ['Lower quartile', (g) => money(g.q1)],
  ['Upper quartile', (g) => money(g.q3)],
  ['Interquartile range', (g) => money(g.interquartileRange)],
  ['Maximum', (g) => money(g.max)],
  ['Mode', (g) => (g.modes.length ? g.modes.map(money).join(' and ') : 'None')],
]

export default function Statistics() {
  const groups = groupStatistics()
  const fit = accuracy()

  return (
    <>
      <section className="card panel">
        <h2>Asking price statistics</h2>
        <p className="muted">Calculated from the dataset. Groups with fewer than two listings are not shown separately.</p>
        <p className="fine scroll-hint">Scroll the table sideways to see every group.</p>
        <div className="stats-scroll" tabIndex={0} role="region" aria-label="Asking price statistics table">
          <table className="stats-table">
            <thead>
              <tr><th scope="col">Measure</th>{groups.map((g) => <th scope="col" key={g.label}>{g.label}</th>)}</tr>
            </thead>
            <tbody>
              {COLUMNS.map(([label, value]) => (
                <tr key={label}><th scope="row">{label}</th>{groups.map((g) => <td key={g.label}>{value(g)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">Standard deviation is the sample figure (n − 1). Variation is the standard deviation as a share of the mean. Small groups are less reliable.</p>
      </section>

      {fit && (
        <section className="card panel">
          <h2>Formula against asking prices</h2>
          <p className="muted">Measured before the resale discount, on the same listings used for calibration.</p>
          <dl className="error-grid">
            <div><dt>Median percentage error</dt><dd>{percent(fit.medianPercentageError, 1)}</dd></div>
            <div><dt>Mean absolute percentage error</dt><dd>{percent(fit.meanPercentageError, 1)}</dd></div>
            <div><dt>Mean absolute error</dt><dd>{money(fit.meanAbsoluteError)}</dd></div>
            <div><dt>Root mean squared error</dt><dd>{money(fit.rootMeanSquaredError)}</dd></div>
            <div><dt>Mean difference</dt><dd>{fit.meanDifference < 0 ? '−' : '+'}{money(Math.abs(fit.meanDifference))}</dd></div>
            <div><dt>Listings within 15%</dt><dd>{percent(fit.within15)}</dd></div>
            <div><dt>Listings within 25%</dt><dd>{percent(fit.within25)}</dd></div>
          </dl>
          <p className="fine">A negative mean difference means the formula is below the asking price on average.</p>
        </section>
      )}
    </>
  )
}
