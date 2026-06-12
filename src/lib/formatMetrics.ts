export function formatCompactCurrency(value: number, currency = 'EUR') {
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '€'
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)} M`
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(2)} K`
  return `${sign}${symbol}${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

export function formatNumber(value: number | null | undefined, digits = 2) {
  if (value == null || Number.isNaN(value)) return '—'
  return value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function formatPercent(value: number | null | undefined, digits = 2) {
  if (value == null || Number.isNaN(value)) return '—'
  return `${value.toFixed(digits)}%`
}
