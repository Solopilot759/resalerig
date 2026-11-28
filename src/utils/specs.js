// Helpers that turn stored input values into readable text.
import { GENERATIONS, RAM, STORAGE, labelOf } from '../config/options'

export const usesGeneration = (input) => Boolean(GENERATIONS[input.processorBrand]) && Boolean(input.processor) && input.processor !== 'Other'

/** Normalises a chosen or typed generation to a pricing key, or null when unknown or invalid. */
export function generationKey(input) {
  if (!usesGeneration(input)) return null
  const raw = String(input.generation === 'custom' ? input.customGeneration ?? '' : input.generation ?? '').trim().toLowerCase()
  if (GENERATIONS[input.processorBrand].some((g) => g.value === raw)) return raw
  if (!/^\d+$/.test(raw)) return null
  const n = Number(raw)
  if (input.processorBrand === 'Intel') return n >= 1 && n <= 14 ? String(n) : null
  // AMD accepts a series (5) or a model number (5600).
  if (n >= 1 && n <= 9) return String(n * 1000)
  return n >= 1000 && n <= 9999 ? String(Math.floor(n / 1000) * 1000) : null
}

export function generationLabel(input) {
  if (!usesGeneration(input)) return 'Not applicable'
  const key = generationKey(input)
  if (!key) return 'Not specified'
  const known = GENERATIONS[input.processorBrand].find((g) => g.value === key)
  if (known) return known.label
  return `Generation ${key}`
}

export function processorName(input) {
  const model = input.processor === 'Other' ? `${input.processorBrand} (other model)` : input.processorBrand === 'AMD' ? `AMD ${input.processor}` : input.processorBrand === 'Intel' ? `Intel ${input.processor}` : `Apple ${input.processor}`
  return model
}

export const deviceName = (input) => [input.brand === 'Other' ? 'Laptop' : input.brand, input.modelName?.trim() || (input.processor === 'Other' ? '' : input.processor)].filter(Boolean).join(' ')

export const shortSpecs = (input) => [processorName(input), `${labelOf(RAM, input.ram)} RAM`, labelOf(STORAGE, input.storage)].join(', ')
