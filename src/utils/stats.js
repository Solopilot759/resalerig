// Descriptive statistics, calculated from whatever is in the listings dataset.
import { PRICING } from '../config/pricing'
import { LISTINGS, calibrate, configuredValue, median } from './market'

const sum = (values) => values.reduce((total, v) => total + v, 0)
export const mean = (values) => sum(values) / values.length

/** Sample standard deviation (divides by n - 1). */
export function standardDeviation(values) {
  if (values.length < 2) return null
  const average = mean(values)
  return Math.sqrt(sum(values.map((v) => (v - average) ** 2)) / (values.length - 1))
}

/** Quantile with linear interpolation between neighbouring values. */
export function quantile(values, q) {
  const sorted = [...values].sort((a, b) => a - b)
  const position = (sorted.length - 1) * q
  const below = Math.floor(position)
  const above = Math.ceil(position)
  return sorted[below] + (sorted[above] - sorted[below]) * (position - below)
}

/** Most frequent values. Empty when nothing repeats. */
export function modes(values) {
  const counts = new Map()
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1))
  const highest = Math.max(...counts.values())
  return highest < 2 ? [] : [...counts].filter(([, n]) => n === highest).map(([v]) => v).sort((a, b) => a - b)
}

export function describe(values) {
  const average = mean(values)
  const deviation = standardDeviation(values)
  const q1 = quantile(values, 0.25)
  const q3 = quantile(values, 0.75)
  return {
    count: values.length, mean: average, median: median(values), standardDeviation: deviation,
    variation: deviation === null ? null : deviation / average,
    min: Math.min(...values), max: Math.max(...values), q1, q3, interquartileRange: q3 - q1, modes: modes(values),
  }
}

/** All listings, then each processor and brand that has at least two listings. */
export function groupStatistics(listings = LISTINGS) {
  const groups = [{ label: 'All listings', rows: listings }]
  for (const key of ['processor', 'brand']) {
    for (const value of [...new Set(listings.map((l) => l[key]))].sort()) {
      groups.push({ label: value, rows: listings.filter((l) => l[key] === value) })
    }
  }
  return groups.filter((g) => g.rows.length >= 2).map((g) => ({ label: g.label, ...describe(g.rows.map((l) => l.price)) }))
}

/** How closely "formula x asking ratio" reproduces the asking prices, before the resale discount. */
export function accuracy(config = PRICING, listings = LISTINGS) {
  const { askingRatio } = calibrate(config, listings)
  if (!askingRatio) return null
  const differences = listings.map((l) => configuredValue(l, config) * askingRatio - l.price)
  const absolute = differences.map(Math.abs)
  const relative = absolute.map((d, i) => d / listings[i].price)
  const within = (limit) => relative.filter((e) => e <= limit).length / relative.length
  return {
    medianPercentageError: median(relative),
    meanPercentageError: mean(relative),
    meanAbsoluteError: mean(absolute),
    rootMeanSquaredError: Math.sqrt(mean(differences.map((d) => d ** 2))),
    meanDifference: mean(differences),
    within15: within(0.15),
    within25: within(0.25),
  }
}
