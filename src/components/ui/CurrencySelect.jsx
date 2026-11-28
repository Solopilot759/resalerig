import { CURRENCIES } from '../../config/currencies'

export default function CurrencySelect({ value, onChange, exclude = [], ...props }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {CURRENCIES.filter((c) => !exclude.includes(c.code)).map((c) => (
        <option key={c.code} value={c.code}>{c.code}, {c.name}</option>
      ))}
    </select>
  )
}
