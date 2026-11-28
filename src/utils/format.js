export function formatNaira(value, { signed = false } = {}) {
  const n = Math.round(value)
  const sign = n < 0 ? '−' : signed && n > 0 ? '+' : ''
  return `${sign}₦${Math.abs(n).toLocaleString('en-US')}`
}

export function compactNaira(value) {
  if (value >= 1e6) return `₦${Number((value / 1e6).toFixed(2))}M`
  if (value >= 1e3) return `₦${Math.round(value / 1e3)}k`
  return `₦${Math.round(value)}`
}

export function formatCurrency(value, code) {
  if (code === 'NGN') return formatNaira(value)
  const wholeOnly = ['JPY', 'XOF', 'XAF', 'KES', 'INR'].includes(code)
  const small = value !== 0 && Math.abs(value) < 1
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: wholeOnly && !small ? 0 : 2,
    maximumFractionDigits: small ? 6 : wholeOnly ? 0 : 2,
  }).format(value)
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const shortDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const formatDateTime = (iso) => `${formatDate(iso)}, ${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
