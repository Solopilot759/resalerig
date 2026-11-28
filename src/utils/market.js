/**
 * Market calibration: compares the pricing formula with real asking prices in
 * data/listings.json and anchors depreciation for older laptops to them.
 */
import dataset from '../data/listings.json'
import { PRICING } from '../config/pricing'
import { specRows } from './specValue'
import { generationKey } from './specs'

export const LISTINGS = dataset.listings
export const DATASET = { source: dataset.source, collected: dataset.collected }

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export const configuredValue = (input, config) => specRows(input, config).reduce((sum, row) => sum + row.amount, 0)

export function calibrate(config = PRICING, listings = LISTINGS) {
  const shapeAnchor = config.ageRetention.default['5plus']
  const enough = listings.length >= config.market.minimumListings
  // How large a typical asking price is compared with the formula's configured value.
  const askingRatio = enough ? median(listings.map((l) => l.price / configuredValue(l, config))) : null
  // What a laptop of 5+ years keeps. Capped so newer laptops can still keep more.
  const anchor = enough ? Math.min(askingRatio * config.market.resaleShare, 0.95) : shapeAnchor

  // Moves a configured retention value so that 5+ years lands on the anchor and 100% stays 100%.
  const adjust = (value) => anchor + ((value - shapeAnchor) / (1 - shapeAnchor)) * (1 - anchor)
  const table = (ages) => Object.fromEntries(Object.entries(ages).map(([age, v]) => [age, adjust(v)]))

  return {
    used: enough,
    askingRatio,
    anchor,
    retention: {
      default: table(config.ageRetention.default),
      byBrand: Object.fromEntries(Object.entries(config.ageRetention.byBrand).map(([brand, ages]) => [brand, table(ages)])),
    },
  }
}

export const CALIBRATION = calibrate()

/** Listings close to the laptop being estimated: same brand, processor, memory and storage. */
export function comparableListings(input) {
  if (input.age !== '5plus') return []
  const generation = Number(generationKey(input))
  return LISTINGS.filter(
    (l) =>
      l.brand === input.brand && l.processor === input.processor && l.ram === input.ram && l.storage === input.storage &&
      l.graphics === input.graphics && (!generation || Math.abs(Number(l.generation) - generation) <= 1),
  ).sort((a, b) => a.price - b.price)
}
