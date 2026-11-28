// What a laptop's specifications add up to, before age, condition and battery.
import { GRAPHICS, RAM, SCREENS, STORAGE, labelOf } from '../config/options'
import { generationKey, generationLabel } from './specs'

export function specRows(input, config) {
  const genKey = generationKey(input)
  const genAmount = genKey ? config.generation[input.processorBrand]?.[genKey] ?? config.generation.unknown : 0

  return [
    { key: 'base', label: 'Brand base value', detail: input.brand, amount: config.brandBase[input.brand] },
    { key: 'processor', label: 'Processor', detail: input.processor, amount: config.processor[input.processor] },
    { key: 'generation', label: 'Processor generation', detail: generationLabel(input), amount: genAmount },
    { key: 'ram', label: 'Memory', detail: `${labelOf(RAM, input.ram)} RAM`, amount: config.ram[input.ram] },
    { key: 'storage', label: 'Storage', detail: labelOf(STORAGE, input.storage), amount: config.storage[input.storage] },
    { key: 'graphics', label: 'Graphics', detail: labelOf(GRAPHICS, input.graphics), amount: config.graphics[input.graphics] },
    { key: 'screen', label: 'Screen size', detail: labelOf(SCREENS, input.screen), amount: config.screen[input.screen] },
  ].map((row) => ({ ...row, type: 'spec', amount: row.amount ?? 0 }))
}
