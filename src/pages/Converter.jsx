import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownUp, RotateCcw } from 'lucide-react'
import CurrencySelect from '../components/ui/CurrencySelect'
import PageHeader from '../components/ui/PageHeader'
import { CURRENCIES, CURRENCY_CODES, RATES_AS_OF, RATES_SOURCE } from '../config/currencies'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEstimates } from '../hooks/useEstimates'
import { usePreferences } from '../hooks/usePreferences'
import { useRates } from '../hooks/useRates'
import { formatCurrency, formatNaira } from '../utils/format'
import { deviceName } from '../utils/specs'
import worth from '../assets/images/worth.webp'

const MAX_AMOUNT = 1e12
const clean = (text) => text.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')
const grouped = (text) => {
  if (!text) return ''
  const [whole, decimals] = text.split('.')
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${decimals === undefined ? '' : `.${decimals}`}`
}

export default function Converter() {
  useDocumentTitle('Price Converter')
  const [params] = useSearchParams()
  const [preferences, update] = usePreferences()
  const { estimates } = useEstimates()
  const { rates, overrides, convert, setRate, resetRate, resetAll } = useRates()

  const initialAmount = clean(params.get('amount') ?? '') || '500000'
  const [amount, setAmount] = useState(initialAmount)
  const [from, setFrom] = useState(() => (CURRENCY_CODES.includes(params.get('from')) ? params.get('from') : 'NGN'))
  const [to, setTo] = useState(() => (CURRENCY_CODES.includes(params.get('to')) ? params.get('to') : preferences.currency === 'NGN' ? 'USD' : preferences.currency))

  const number = Number(amount)
  const valid = amount !== '' && Number.isFinite(number) && number >= 0 && number <= MAX_AMOUNT
  const error = amount === '' ? 'Enter an amount to convert.' : !valid ? 'Enter an amount up to 1 trillion.' : ''
  const chooseTo = (code) => {
    setTo(code)
    update({ currency: code })
  }
  const swap = () => {
    if (valid) setAmount(String(Number(convert(number, from, to).toFixed(2))))
    setFrom(to)
    chooseTo(from)
  }

  return (
    <>
      <PageHeader title="Price converter" description="Convert a laptop price between the Naira and other major currencies." />

      <div className="converter">
        <section className="card converter-form">
          {estimates.length > 0 && (
            <label className="field"><span>Use a saved estimate</span>
              <select className="input" value="" onChange={(e) => {
                const record = estimates.find((r) => r.id === e.target.value)
                if (!record) return
                setAmount(String(record.result.estimate))
                if (from !== 'NGN') {
                  if (to === 'NGN') chooseTo(from)
                  setFrom('NGN')
                }
              }}>
                <option value="">Choose a laptop to fill the amount</option>
                {estimates.map((r) => <option key={r.id} value={r.id}>{deviceName(r.input)}, {formatNaira(r.result.estimate)}</option>)}
              </select>
            </label>
          )}
          <div className="converter-row">
            <label className="field"><span>Amount</span>
              <input className="input input-xl" inputMode="decimal" value={grouped(amount)} onChange={(e) => setAmount(clean(e.target.value))} aria-invalid={Boolean(error)} />
            </label>
            <label className="field"><span>From</span><CurrencySelect value={from} onChange={setFrom} /></label>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="button" className="btn btn-secondary swap" onClick={swap}><ArrowDownUp size={16} />Swap currencies</button>
          <div className="converter-row">
            <div className="field"><span>Converted amount</span>
              <output className="converter-output" aria-live="polite">{valid ? formatCurrency(convert(number, from, to), to) : '—'}</output>
            </div>
            <label className="field"><span>To</span><CurrencySelect value={to} onChange={chooseTo} /></label>
          </div>
          <p className="muted">1 {from} = {convert(1, from, to).toLocaleString('en-US', { maximumSignificantDigits: 6 })} {to}</p>
        </section>

        <aside className="converter-visual">
          <img src={worth} alt="Illustration of a laptop beside stacks of coins" />
          <h2>Reference rates, {RATES_AS_OF}</h2>
          <p>These are not live rates. Banks, cards and exchange agents charge different amounts, so edit a rate below to match the one you can actually get.</p>
        </aside>
      </div>

      <section className="card panel">
        <h2>{valid ? `${formatCurrency(number, from)} in every currency` : 'All currencies'}</h2>
        <ul className="currency-grid">
          {CURRENCIES.filter((c) => c.code !== from).map((c) => (
            <li key={c.code}>
              <button type="button" className={c.code === to ? 'active' : ''} onClick={() => chooseTo(c.code)} aria-pressed={c.code === to}>
                <span>{c.name}</span>
                <strong>{valid ? formatCurrency(convert(number, from, c.code), c.code) : '—'}</strong>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card panel">
        <div className="panel-head">
          <div>
            <h2>Exchange rates</h2>
            <p className="muted">Naira for one unit of each currency. Changes are saved in this browser.</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetAll} disabled={!Object.keys(overrides).length}><RotateCcw size={15} />Reset all rates</button>
        </div>
        <div className="rate-grid">
          {CURRENCIES.filter((c) => c.code !== 'NGN').map((c) => (
            <RateInput key={c.code} currency={c} value={rates[c.code]} custom={overrides[c.code] !== undefined} onSave={(n) => (n === c.ngn ? resetRate(c.code) : setRate(c.code, n))} onReset={() => resetRate(c.code)} />
          ))}
        </div>
        <p className="fine">Source of reference values: {RATES_SOURCE}</p>
      </section>
    </>
  )
}

function RateInput({ currency, value, custom, onSave, onReset }) {
  const [draft, setDraft] = useState(null)
  const text = draft ?? String(value)
  const invalid = draft !== null && !(Number(draft) > 0)

  return (
    <div className={`rate${custom ? ' custom' : ''}`}>
      <label htmlFor={`rate-${currency.code}`}><strong>{currency.code}</strong><span>{currency.name}</span></label>
      <div className="rate-input">
        <span>₦</span>
        <input id={`rate-${currency.code}`} className="input" inputMode="decimal" value={text} aria-invalid={invalid}
          onChange={(e) => {
            const next = clean(e.target.value)
            setDraft(next)
            if (Number(next) > 0) onSave(Number(next))
          }}
          onBlur={() => setDraft(null)} />
      </div>
      {invalid && <p className="field-error">Enter a rate above 0.</p>}
      {custom && <button type="button" className="text-link" onClick={() => { setDraft(null); onReset() }}>Reset to {currency.ngn}</button>}
    </div>
  )
}
