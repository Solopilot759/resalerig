// Sample records for previewing the dashboard. They are never written to saved history.
import { estimatePrice } from '../utils/estimate'

const base = { modelName: '', graphics: 'integrated', notes: '' }

const samples = [
  [52, { brand: 'HP', modelName: 'EliteBook 840', processorBrand: 'Intel', processor: 'Core i5', generation: '8', ram: '8', storage: 'ssd-256', screen: '14', age: '5plus', condition: 'good', battery: 'average' }],
  [41, { brand: 'Dell', modelName: 'Latitude 7420', processorBrand: 'Intel', processor: 'Core i7', generation: '11', ram: '16', storage: 'ssd-512', screen: '14', age: '3-4', condition: 'very-good', battery: 'good' }],
  [30, { brand: 'Apple', modelName: 'MacBook Air', processorBrand: 'Apple Silicon', processor: 'M2', generation: '', ram: '8', storage: 'ssd-256', screen: '13', age: '1-2', condition: 'excellent', battery: 'excellent' }],
  [19, { brand: 'Lenovo', modelName: 'ThinkPad T14', processorBrand: 'AMD', processor: 'Ryzen 5', generation: '5000', ram: '16', storage: 'ssd-512', screen: '14', age: '3-4', condition: 'good', battery: 'good' }],
  [9, { brand: 'ASUS', modelName: 'TUF Gaming', processorBrand: 'AMD', processor: 'Ryzen 7', generation: '7000', ram: '16', storage: 'ssd-1000', graphics: 'dedicated', screen: '15.6', age: '1-2', condition: 'very-good', battery: 'good' }],
  [2, { brand: 'Acer', modelName: 'Aspire 5', processorBrand: 'Intel', processor: 'Core i3', generation: '10', ram: '8', storage: 'ssd-256', screen: '15.6', age: '3-4', condition: 'fair', battery: 'average' }],
]

export function getDemoEstimates() {
  return samples
    .map(([daysAgo, input], i) => {
      const full = { ...base, ...input }
      const date = new Date()
      date.setDate(date.getDate() - daysAgo)
      return { id: `demo-${i + 1}`, isDemo: true, createdAt: date.toISOString(), input: full, result: estimatePrice(full) }
    })
    .reverse()
}
