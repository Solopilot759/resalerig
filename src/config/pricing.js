/**
 * ResaleRig pricing assumptions.
 *
 * Every assumption the estimator uses lives in this file. The amounts are
 * ILLUSTRATIVE figures in Nigerian Naira. The one thing calibrated against real
 * asking prices (data/listings.json) is how much older laptops keep: see
 * "market" below and utils/market.js.
 *
 * Formula:
 *   configured value = brand base + processor + generation + RAM
 *                      + storage + graphics + screen
 *   estimate         = configured value x age x condition x battery
 *
 * Saved estimates keep the figures they were calculated with.
 */
export const PRICING = {
  version: '2026.11-jumia',

  market: {
    // Assumed private resale price as a share of a dealer's asking price.
    resaleShare: 0.85,
    // Below this many listings, the unadjusted age values are used.
    minimumListings: 20,
  },

  // Starting value for each laptop brand, before specifications.
  brandBase: {
    HP: 260000,
    Dell: 270000,
    Lenovo: 255000,
    Apple: 560000,
    ASUS: 240000,
    Acer: 215000,
    Microsoft: 360000,
    MSI: 300000,
    Samsung: 250000,
    Other: 180000,
  },

  processor: {
    'Core i3': 40000,
    'Core i5': 120000,
    'Core i7': 220000,
    'Core i9': 360000,
    'Ryzen 3': 35000,
    'Ryzen 5': 110000,
    'Ryzen 7': 205000,
    'Ryzen 9': 340000,
    M1: 250000,
    M2: 360000,
    M3: 480000,
    M4: 620000,
    Other: 15000,
  },

  // Added or removed according to processor generation (Intel) or series (AMD).
  generation: {
    Intel: {
      1: -105000, 2: -95000, 3: -80000, 4: -62000, 5: -48000, 6: -32000, 7: -18000,
      8: 0, 9: 12000, 10: 28000, 11: 48000, 12: 70000, 13: 92000, 14: 112000,
      'ultra-1': 125000, 'ultra-2': 150000,
    },
    AMD: {
      1000: -60000, 2000: -40000, 3000: -18000, 4000: 8000, 5000: 35000,
      6000: 58000, 7000: 82000, 8000: 104000, 9000: 128000, 'ai-300': 150000,
    },
    unknown: 0,
  },

  ram: { 4: 0, 8: 45000, 16: 120000, 32: 230000, 64: 400000 },

  storage: {
    'ssd-128': 30000,
    'ssd-256': 60000,
    'ssd-512': 115000,
    'ssd-1000': 190000,
    'ssd-2000': 320000,
    'hdd-320': 0,
    'hdd-500': 8000,
    'hdd-1000': 18000,
    'hdd-2000': 28000,
  },

  graphics: { integrated: 0, dedicated: 140000 },

  screen: { 11: -20000, 13: 0, 14: 10000, 15.6: 15000, 16: 35000, 17: 40000 },

  // Shape of depreciation by age. These are not applied directly: they are shifted
  // so that "5plus" matches the listing data (see utils/market.js).
  ageRetention: {
    default: { lt1: 0.85, '1-2': 0.72, '3-4': 0.56, '5plus': 0.4 },
    // Brands that tend to hold value differently.
    byBrand: {
      Apple: { lt1: 0.9, '1-2': 0.8, '3-4': 0.66, '5plus': 0.52 },
      Microsoft: { lt1: 0.84, '1-2': 0.7, '3-4': 0.54, '5plus': 0.39 },
    },
  },

  condition: { excellent: 1.08, 'very-good': 1.0, good: 0.92, fair: 0.8, poor: 0.62 },

  battery: { excellent: 1.03, good: 1.0, average: 0.93, poor: 0.84 },

  // The minimum and maximum sit this far either side of the estimate.
  range: {
    base: 0.08,
    extra: {
      poorCondition: 0.04,
      poorBattery: 0.02,
      oldLaptop: 0.03,
      otherBrand: 0.04,
      otherProcessor: 0.03,
      unknownGeneration: 0.02,
    },
  },

  minimumPrice: 35000,
  roundTo: 1000,
}
