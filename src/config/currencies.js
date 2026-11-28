/**
 * Reference exchange rates: how many Naira buy ONE unit of each currency.
 * ResaleRig has no live rate feed. Update these values (and RATES_AS_OF) here,
 * or override them in the app on the Price Converter page.
 */
export const RATES_AS_OF = '27 November 2026'

export const RATES_SOURCE =
  'Official rates of 27 November 2026 for USD, GBP, EUR, CNY, JPY, ZAR, AED, XOF and XAF (monierate.com); CAD from nairatoday.com (official) and CHF from nairatoday.com (open market). AUD, GHS, KES and INR are cross-calculated from the dollar rate using HMRC November 2026 rates. Parallel market rates are usually higher than official ones.'

export const CURRENCIES = [
  { code: 'NGN', name: 'Nigerian Naira', ngn: 1 },
  { code: 'USD', name: 'US Dollar', ngn: 1388.39 },
  { code: 'GBP', name: 'British Pound', ngn: 1820.53 },
  { code: 'EUR', name: 'Euro', ngn: 1524.19 },
  { code: 'CAD', name: 'Canadian Dollar', ngn: 990 },
  { code: 'AUD', name: 'Australian Dollar', ngn: 976.2 },
  { code: 'CHF', name: 'Swiss Franc', ngn: 1677 },
  { code: 'CNY', name: 'Chinese Yuan', ngn: 208.3 },
  { code: 'JPY', name: 'Japanese Yen', ngn: 8.713 },
  { code: 'INR', name: 'Indian Rupee', ngn: 14.7 },
  { code: 'AED', name: 'UAE Dirham', ngn: 377.74 },
  { code: 'ZAR', name: 'South African Rand', ngn: 79.05 },
  { code: 'GHS', name: 'Ghanaian Cedi', ngn: 119.38 },
  { code: 'KES', name: 'Kenyan Shilling', ngn: 10.69 },
  { code: 'XOF', name: 'West African CFA Franc', ngn: 2.31 },
  { code: 'XAF', name: 'Central African CFA Franc', ngn: 2.31 },
]

export const CURRENCY_CODES = CURRENCIES.map((c) => c.code)
