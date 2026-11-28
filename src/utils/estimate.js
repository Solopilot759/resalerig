// Rule-based price calculation. No machine learning: plain arithmetic over config/pricing.js.
import { PRICING } from '../config/pricing'
import { BATTERIES, CONDITIONS, AGES, labelOf } from '../config/options'
import { CALIBRATION, calibrate } from './market'
import { specRows } from './specValue'
import { generationKey } from './specs'

const roundTo = (n, step, fn = Math.round) => fn(Number((n / step).toFixed(6))) * step
const percent = (factor) => {
  const change = Math.round((factor - 1) * 100)
  return change === 0 ? 'No change' : `${change > 0 ? '+' : '−'}${Math.abs(change)}%`
}

export function estimatePrice(input, config = PRICING) {
  const genKey = generationKey(input)
  const specs = specRows(input, config)

  const configured = specs.reduce((sum, row) => sum + row.amount, 0)
  const { retention: table } = config === PRICING ? CALIBRATION : calibrate(config)
  const retention = (table.byBrand[input.brand] ?? table.default)[input.age]
  const conditionFactor = config.condition[input.condition]
  const batteryFactor = config.battery[input.battery]

  const afterAge = configured * retention
  const afterCondition = afterAge * conditionFactor
  const afterBattery = afterCondition * batteryFactor
  const estimate = roundTo(Math.max(afterBattery, config.minimumPrice), config.roundTo)

  const adjustments = [
    { key: 'age', label: 'Age depreciation', detail: `${labelOf(AGES, input.age)}, ${percent(retention)}`, amount: Math.round(afterAge - configured) },
    { key: 'condition', label: 'Physical condition', detail: `${labelOf(CONDITIONS, input.condition)}, ${percent(conditionFactor)}`, amount: Math.round(afterCondition - afterAge) },
    { key: 'battery', label: 'Battery health', detail: `${labelOf(BATTERIES, input.battery)}, ${percent(batteryFactor)}`, amount: Math.round(afterBattery - afterCondition) },
  ].map((row) => ({ ...row, type: 'adjustment' }))

  // Keeps the breakdown adding up exactly to the headline figure.
  const remainder = estimate - [...specs, ...adjustments].reduce((sum, row) => sum + row.amount, 0)
  if (remainder !== 0) {
    const floored = afterBattery < config.minimumPrice
    adjustments.push({ key: 'rounding', type: 'adjustment', label: floored ? 'Minimum price floor' : 'Rounding', detail: floored ? 'Lowest value the model returns' : 'To the nearest ₦1,000', amount: remainder })
  }

  const { base, extra } = config.range
  const spread =
    base +
    (input.condition === 'poor' ? extra.poorCondition : 0) +
    (input.battery === 'poor' ? extra.poorBattery : 0) +
    (input.age === '5plus' ? extra.oldLaptop : 0) +
    (input.brand === 'Other' ? extra.otherBrand : 0) +
    (input.processor === 'Other' ? extra.otherProcessor : 0) +
    (genKey === null && ['Intel', 'AMD'].includes(input.processorBrand) && input.processor !== 'Other' ? extra.unknownGeneration : 0)

  return {
    estimate,
    min: roundTo(estimate * (1 - spread), config.roundTo, Math.floor),
    max: roundTo(estimate * (1 + spread), config.roundTo, Math.ceil),
    spread: Math.round(spread * 100),
    configuredValue: configured,
    breakdown: [...specs, ...adjustments],
    configVersion: config.version,
  }
}

const CONDITION_NOTES = {
  excellent: 'The body and screen are close to new, which supports the top of the price range.',
  'very-good': 'Light wear is normal for a used laptop and does not reduce the baseline value.',
  good: 'Visible scratches lower the value a little. Clean photos and a working demonstration help.',
  fair: 'Heavy wear or minor faults give buyers room to negotiate downward.',
  poor: 'Damage or faults cut the value sharply. Compare repair cost with the likely price gain before fixing.',
}
const BATTERY_NOTES = {
  excellent: 'Strong battery life is a selling point. Mention how long it lasts.',
  good: 'Battery performance is in line with expectations.',
  average: 'Buyers may ask for a discount because the battery needs frequent charging.',
  poor: 'A replacement battery is likely needed, and the estimate reflects that.',
}

export function assessCondition({ condition, battery }) {
  const c = { excellent: 5, 'very-good': 4, good: 3, fair: 2, poor: 1 }[condition] ?? 3
  const b = { excellent: 4, good: 3, average: 2, poor: 1 }[battery] ?? 2
  const score = Math.round((c / 5) * 65 + (b / 4) * 35)
  const rating = score >= 90 ? 'Excellent' : score >= 75 ? 'Strong' : score >= 60 ? 'Fair' : score >= 45 ? 'Below average' : 'Needs attention'
  const tone = score >= 75 ? 'good' : score >= 55 ? 'warn' : 'bad'
  return { score, rating, tone, conditionNote: CONDITION_NOTES[condition] ?? '', batteryNote: BATTERY_NOTES[battery] ?? '' }
}
