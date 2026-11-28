import { formatNaira } from '../../utils/format'

/** Ruler showing where the estimate sits between its minimum and maximum. */
export default function RangeScale({ min, estimate, max }) {
  const position = max > min ? ((estimate - min) / (max - min)) * 100 : 50
  return (
    <div className="scale" role="img" aria-label={`Estimated range from ${formatNaira(min)} to ${formatNaira(max)}, with the estimate at ${formatNaira(estimate)}`}>
      <div className="scale-track">
        <span className="scale-marker" style={{ left: `${position}%` }} />
      </div>
      <div className="scale-ends">
        <div><span>Minimum</span><strong>{formatNaira(min)}</strong></div>
        <div><span>Maximum</span><strong>{formatNaira(max)}</strong></div>
      </div>
    </div>
  )
}
