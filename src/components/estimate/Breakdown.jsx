import { formatNaira } from '../../utils/format'

/** Waterfall list: each bar starts where the previous one ended. */
export default function Breakdown({ rows, total }) {
  let running = 0
  const steps = rows.map((row) => {
    const from = running
    running += row.amount
    return { ...row, from, to: running }
  })
  const scale = Math.max(total, ...steps.map((s) => Math.max(s.from, s.to)), 1)
  const bar = (a, b) => ({ left: `${(Math.max(Math.min(a, b), 0) / scale) * 100}%`, width: `${(Math.abs(b - a) / scale) * 100}%` })

  return (
    <ul className="breakdown">
      {steps.map((row, i) => (
        <li key={row.key}>
          <div className="breakdown-label">
            <strong>{row.label}</strong>
            <span>{row.detail}</span>
          </div>
          <div className="breakdown-track" aria-hidden="true">
            {row.amount !== 0 && <i className={row.amount < 0 ? 'down' : i === 0 ? 'start' : 'up'} style={bar(row.from, row.to)} />}
          </div>
          <span className={`breakdown-amount${row.amount < 0 ? ' down' : ''}`}>{formatNaira(row.amount, { signed: i > 0 })}</span>
        </li>
      ))}
      <li className="breakdown-total">
        <div className="breakdown-label"><strong>Estimated price</strong></div>
        <div className="breakdown-track" aria-hidden="true"><i className="total" style={bar(0, total)} /></div>
        <span className="breakdown-amount">{formatNaira(total)}</span>
      </li>
    </ul>
  )
}
