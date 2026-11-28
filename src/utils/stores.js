import { createStore } from './storage'
import { CURRENCY_CODES } from '../config/currencies'
import { BRANDS, PROCESSOR_BRANDS } from '../config/options'

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isPrice = (n) => Number.isFinite(n) && n >= 0

export function isValidEstimate(r) {
  if (!isObject(r) || typeof r.id !== 'string' || Number.isNaN(Date.parse(r.createdAt))) return false
  const { input, result } = r
  if (!isObject(input) || !isObject(result)) return false
  const text = ['brand', 'processorBrand', 'processor', 'ram', 'storage', 'graphics', 'screen', 'age', 'condition', 'battery']
  if (!text.every((k) => typeof input[k] === 'string' && input[k])) return false
  if (!BRANDS.includes(input.brand) || !PROCESSOR_BRANDS.includes(input.processorBrand)) return false
  if (!['modelName', 'notes'].every((k) => input[k] === undefined || typeof input[k] === 'string')) return false
  return (
    isPrice(result.estimate) && isPrice(result.min) && isPrice(result.max) && Array.isArray(result.breakdown) &&
    result.breakdown.every((b) => isObject(b) && typeof b.key === 'string' && typeof b.label === 'string' && Number.isFinite(b.amount))
  )
}

export const estimatesStore = createStore({
  key: 'resalerig.estimates',
  fallback: [],
  sanitize(data) {
    if (!Array.isArray(data)) throw new Error('not a list')
    const seen = new Set()
    const value = data.filter((r) => isValidEstimate(r) && !seen.has(r.id) && seen.add(r.id))
    return { value, dropped: value.length !== data.length }
  },
})

// The most recent unsaved result, so a page refresh does not lose it.
export const draftStore = createStore({
  key: 'resalerig.draft',
  fallback: null,
  sanitize(data) {
    if (!isValidEstimate(data)) throw new Error('invalid draft')
    return { value: data }
  },
})

export const DEFAULT_PREFERENCES = { currency: 'USD', showDemo: false }

export const preferencesStore = createStore({
  key: 'resalerig.preferences',
  fallback: DEFAULT_PREFERENCES,
  sanitize(data) {
    if (!isObject(data)) throw new Error('invalid preferences')
    return {
      value: {
        currency: CURRENCY_CODES.includes(data.currency) ? data.currency : DEFAULT_PREFERENCES.currency,
        showDemo: data.showDemo === true,
      },
    }
  },
})

// User overrides of the reference exchange rates: { USD: 1400 }
export const ratesStore = createStore({
  key: 'resalerig.rates',
  fallback: {},
  sanitize(data) {
    if (!isObject(data)) throw new Error('invalid rates')
    const entries = Object.entries(data)
    const good = entries.filter(([code, n]) => code !== 'NGN' && CURRENCY_CODES.includes(code) && Number.isFinite(n) && n > 0)
    return { value: Object.fromEntries(good), dropped: good.length !== entries.length }
  },
})
