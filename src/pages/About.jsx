import { Link } from 'react-router-dom'
import { Calculator, Database, Ruler, ShieldAlert } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { AGES, BATTERIES, CONDITIONS, RAM, STORAGE } from '../config/options'
import { PRICING } from '../config/pricing'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatNaira } from '../utils/format'
import { CALIBRATION, LISTINGS } from '../utils/market'
import stack from '../assets/images/stack.webp'

const asPercent = (n) => `${Math.round(n * 100)}%`

function PriceTable({ title, caption, rows }) {
  return (
    <section className="card panel">
      <h3>{title}</h3>
      <p className="muted">{caption}</p>
      <table className="mini-table">
        <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
      </table>
    </section>
  )
}

export default function About() {
  useDocumentTitle('About')
  return (
    <>
      <PageHeader title="About ResaleRig" />
      <section className="about-intro card">
        <div>
          <h2>A clear starting point for pricing a used laptop</h2>
          <p>ResaleRig estimates resale value in Nigerian Naira from a laptop's brand, specifications, age, physical condition and battery health. It shows every step of the calculation, so you can see why a price came out the way it did.</p>
          <Link to="/estimate" className="btn btn-primary"><Calculator size={17} />Estimate a Laptop</Link>
        </div>
        <img src={stack} alt="Illustration of four closed laptops stacked together" />
      </section>

      <div className="about-points">
        <div><Ruler size={20} /><h3>Fixed rules, no machine learning</h3><p>The estimate is ordinary arithmetic. Brand and specification amounts are added together, then multiplied by factors for age, condition and battery.</p></div>
        <div><ShieldAlert size={20} /><h3>Partly checked against listings</h3><p>Depreciation for older laptops is calibrated against {LISTINGS.length} Jumia asking prices, mostly HP and Dell business models. Other amounts are assumptions, and no estimate is a guaranteed valuation. <Link to="/market" className="text-link">See the data</Link></p></div>
        <div><Database size={20} /><h3>Stored on your device</h3><p>No account and no server. Estimates, preferences and custom exchange rates stay in this browser. Clearing site data removes them.</p></div>
      </div>

      <h2 className="section-title">Current pricing assumptions</h2>
      <p className="muted section-lead">These tables come from the pricing file, version {PRICING.version}. Age figures are shown after market calibration.</p>
      <div className="table-grid">
        <PriceTable title="Brand base value" caption="Starting amount before specifications." rows={Object.entries(PRICING.brandBase).map(([k, v]) => [k, formatNaira(v)])} />
        <PriceTable title="Processor" caption="Added for the processor model." rows={Object.entries(PRICING.processor).map(([k, v]) => [k, formatNaira(v, { signed: true })])} />
        <PriceTable title="Storage" caption="Added for capacity and drive type." rows={STORAGE.map((o) => [o.label, formatNaira(PRICING.storage[o.value], { signed: true })])} />
        <PriceTable title="RAM" caption="Added for memory." rows={RAM.map((o) => [o.label, formatNaira(PRICING.ram[o.value], { signed: true })])} />
        <PriceTable title="Value kept by age" caption="Share of configured value for most brands. Apple and Microsoft use their own figures." rows={AGES.map((o) => [o.label, asPercent(CALIBRATION.retention.default[o.value])])} />
        <PriceTable title="Physical condition" caption="Multiplier applied after age." rows={CONDITIONS.map((o) => [o.label, asPercent(PRICING.condition[o.value])])} />
        <PriceTable title="Battery health" caption="Multiplier applied after condition." rows={BATTERIES.map((o) => [o.label, asPercent(PRICING.battery[o.value])])} />
        <PriceTable title="Other adjustments" caption="Graphics, plus the width of the price range." rows={[['Dedicated graphics', formatNaira(PRICING.graphics.dedicated, { signed: true })], ['Usual range', `±${asPercent(PRICING.range.base)}`], ['Lowest estimate', formatNaira(PRICING.minimumPrice)]]} />
      </div>
    </>
  )
}
