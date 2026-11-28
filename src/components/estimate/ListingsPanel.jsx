import { Link } from 'react-router-dom'
import { formatDate, formatNaira } from '../../utils/format'
import { DATASET, comparableListings, median } from '../../utils/market'

/** Real asking prices for laptops like this one, when the dataset has any. */
export default function ListingsPanel({ input }) {
  const matches = comparableListings(input)

  return (
    <section className="card panel no-print listings-panel">
      <h2>Similar {DATASET.source} listings</h2>
      {matches.length === 0 ? (
        <p className="muted">No close match in the dataset, so this estimate leans more heavily on pricing assumptions.</p>
      ) : (
        <>
          <p className="converted">{formatNaira(median(matches.map((m) => m.price)))}</p>
          <p className="muted">
            {matches.length === 1 ? 'Asking price of 1 listing' : `Median asking price of ${matches.length} listings, from ${formatNaira(matches[0].price)} to ${formatNaira(matches.at(-1).price)}`}
          </p>
          <ul>
            {matches.slice(0, 3).map((m) => (
              <li key={m.url}><a href={m.url} target="_blank" rel="noreferrer">{m.model}</a><strong>{formatNaira(m.price)}</strong></li>
            ))}
          </ul>
          <p className="fine">Collected {formatDate(DATASET.collected)}. Asking prices are usually above what a private seller gets, and most listings do not state condition.</p>
        </>
      )}
      <Link className="text-link" to="/market">About this data</Link>
    </section>
  )
}
