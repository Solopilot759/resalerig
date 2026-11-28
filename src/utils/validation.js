import { AGES, BATTERIES, BRANDS, CHIP_MAX_AGE, CONDITIONS, GRAPHICS, MODELS, PROCESSOR_BRANDS, RAM, SCREENS, STORAGE, labelOf } from '../config/options'
import { generationKey, usesGeneration } from './specs'

export const NOTES_LIMIT = 500

export const EMPTY_FORM = {
  brand: '', modelName: '', processorBrand: '', processor: '', generation: '', customGeneration: '',
  ram: '', storage: '', graphics: '', screen: '', age: '', condition: '', battery: '', notes: '',
}

// Order matters: the first invalid field in this list receives focus.
export const REQUIRED_FIELDS = ['brand', 'processorBrand', 'processor', 'generation', 'ram', 'storage', 'graphics', 'screen', 'age', 'condition', 'battery']

const has = (list, value) => list.some((item) => item.value === value)

export function validate(form) {
  const errors = {}
  if (!BRANDS.includes(form.brand)) errors.brand = 'Choose the laptop brand.'
  if (!PROCESSOR_BRANDS.includes(form.processorBrand)) errors.processorBrand = 'Choose the processor brand.'
  else if (form.processorBrand === 'Apple Silicon' && form.brand && form.brand !== 'Apple') errors.processorBrand = 'Apple Silicon is only found in Apple laptops.'
  else if (form.processorBrand === 'AMD' && form.brand === 'Apple') errors.processorBrand = 'Apple laptops use Intel or Apple Silicon processors.'

  if (!MODELS[form.processorBrand]?.includes(form.processor)) errors.processor = 'Choose the processor model.'

  if (usesGeneration(form)) {
    if (!form.generation) errors.generation = 'Choose a generation, or select "Not sure".'
    else if (form.generation === 'custom' && !generationKey(form)) {
      errors.generation = form.processorBrand === 'Intel' ? 'Enter a number from 1 to 14.' : 'Enter a series (1 to 9) or a model number such as 5600.'
    }
  }

  if (!has(RAM, form.ram)) errors.ram = 'Choose the amount of RAM.'
  if (!has(STORAGE, form.storage)) errors.storage = 'Choose the storage.'
  if (!has(GRAPHICS, form.graphics)) errors.graphics = 'Choose the graphics type.'
  else if (form.processorBrand === 'Apple Silicon' && form.graphics === 'dedicated') errors.graphics = 'Apple Silicon laptops use integrated graphics.'
  if (!has(SCREENS, form.screen)) errors.screen = 'Choose the screen size.'

  if (!has(AGES, form.age)) errors.age = 'Choose the laptop age.'
  else if (form.processorBrand === 'Apple Silicon' && CHIP_MAX_AGE[form.processor] && !CHIP_MAX_AGE[form.processor].includes(form.age)) {
    errors.age = `An ${form.processor} laptop cannot be ${labelOf(AGES, form.age).toLowerCase()} old yet.`
  }

  if (!has(CONDITIONS, form.condition)) errors.condition = 'Choose the physical condition.'
  if (!has(BATTERIES, form.battery)) errors.battery = 'Choose the battery health.'
  if (form.notes.length > NOTES_LIMIT) errors.notes = `Keep notes under ${NOTES_LIMIT} characters.`
  return errors
}
