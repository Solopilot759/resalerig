// Choices shown in the estimator. Each value must have a matching price in pricing.js.
export const BRANDS = ['HP', 'Dell', 'Lenovo', 'Apple', 'ASUS', 'Acer', 'Microsoft', 'MSI', 'Samsung', 'Other']

export const PROCESSOR_BRANDS = ['Intel', 'AMD', 'Apple Silicon']

export const MODELS = {
  Intel: ['Core i3', 'Core i5', 'Core i7', 'Core i9', 'Other'],
  AMD: ['Ryzen 3', 'Ryzen 5', 'Ryzen 7', 'Ryzen 9', 'Other'],
  'Apple Silicon': ['M1', 'M2', 'M3', 'M4', 'Other'],
}

const ordinal = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`

export const GENERATIONS = {
  Intel: [
    ...[14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4].map((n) => ({ value: String(n), label: `${ordinal(n)} generation` })),
    { value: 'ultra-2', label: 'Core Ultra, Series 2' },
    { value: 'ultra-1', label: 'Core Ultra, Series 1' },
  ],
  AMD: [
    { value: 'ai-300', label: 'Ryzen AI 300 series' },
    ...[9000, 8000, 7000, 6000, 5000, 4000, 3000, 2000, 1000].map((n) => ({ value: String(n), label: `${n} series` })),
  ],
}

export const RAM = [4, 8, 16, 32, 64].map((n) => ({ value: String(n), label: `${n}GB` }))

export const STORAGE = [
  { value: 'ssd-128', label: '128GB SSD' },
  { value: 'ssd-256', label: '256GB SSD' },
  { value: 'ssd-512', label: '512GB SSD' },
  { value: 'ssd-1000', label: '1TB SSD' },
  { value: 'ssd-2000', label: '2TB SSD' },
  { value: 'hdd-320', label: '320GB HDD' },
  { value: 'hdd-500', label: '500GB HDD' },
  { value: 'hdd-1000', label: '1TB HDD' },
  { value: 'hdd-2000', label: '2TB HDD' },
]

export const GRAPHICS = [
  { value: 'integrated', label: 'Integrated graphics' },
  { value: 'dedicated', label: 'Dedicated graphics' },
]

export const SCREENS = ['11', '13', '14', '15.6', '16', '17'].map((v) => ({ value: v, label: `${v} inches` }))

export const AGES = [
  { value: 'lt1', label: 'Less than 1 year' },
  { value: '1-2', label: '1–2 years' },
  { value: '3-4', label: '3–4 years' },
  { value: '5plus', label: '5 years or more' },
]

export const CONDITIONS = [
  { value: 'excellent', label: 'Excellent', hint: 'Looks new. No visible marks.' },
  { value: 'very-good', label: 'Very Good', hint: 'Light signs of use only.' },
  { value: 'good', label: 'Good', hint: 'Some scratches. Everything works.' },
  { value: 'fair', label: 'Fair', hint: 'Dents or heavy wear. Minor faults.' },
  { value: 'poor', label: 'Poor', hint: 'Cracks, damage or faults to repair.' },
]

export const BATTERIES = [
  { value: 'excellent', label: 'Excellent', hint: 'Holds close to original charge.' },
  { value: 'good', label: 'Good', hint: 'Lasts several hours.' },
  { value: 'average', label: 'Average', hint: 'Needs charging often.' },
  { value: 'poor', label: 'Poor', hint: 'Drains fast or needs replacing.' },
]

// Age brackets that are not possible for newer Apple chips.
export const CHIP_MAX_AGE = { M2: ['lt1', '1-2', '3-4'], M3: ['lt1', '1-2', '3-4'], M4: ['lt1', '1-2'] }

export const labelOf = (list, value) => list.find((item) => item.value === String(value))?.label ?? String(value || 'Not given')
