import { Link } from 'react-router-dom'
import { RATES_AS_OF } from '../../config/currencies'
import { usePreferences } from '../../hooks/usePreferences'
import { useRates } from '../../hooks/useRates'
import { formatCurrency } from '../../utils/format'
import CurrencySelect from '../ui/CurrencySelect'

export default function CurrencyPanel({ result }) {
  const [{ currency }, update] = usePreferences()
  const { convert, overrides } = useRates()
  const code = currency === 'NGN' ? 'USD' : currency
  const show = (n) => formatCurrency(convert(n, 'NGN', code), code)

  return (
    <section className="card panel">
      <div className="panel-head">
        <h2>In another currency</h2>
        <label className="compact-select no-print">
          <span className="sr-only">Currency</span>
          <CurrencySelect value={code} onChange={(c) => update({ currency: c })} exclude={['NGN']} />
        </label>
      </div>
      <p className="converted">{show(result.estimate)}</p>
      <p className="muted">Range {show(result.min)} to {show(result.max)}</p>
      <p className="fine">{overrides[code] ? 'Uses your custom rate.' : `Reference rate of ${RATES_AS_OF}. Not a live rate.`}</p>
      <Link className="text-link no-print" to={`/converter?amount=${result.estimate}&from=NGN&to=${code}`}>Open in Price Converter</Link>
    </section>
  )
}
