// 0911223344 or 251911223344 or +251911223344 -> +251911223344
export function toE164(input) {
  const d = input.replace(/[\s-]/g, '')
  if (d.startsWith('+')) return d
  if (d.startsWith('251')) return `+${d}`
  if (d.startsWith('0')) return `+251${d.slice(1)}`
  return `+251${d}`
}

// Turns Django REST Framework errors into one readable line
export function apiError(err) {
  const data = err.response?.data
  if (!data) return 'Cannot reach the server. Is it running?'
  if (typeof data === 'string') return data.length > 200 ? 'Server error. Please try again.' : data
  if (Array.isArray(data)) return data.join(' ')
  if (data.detail) return data.detail
  return Object.entries(data)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : JSON.stringify(v)}`)
    .join(' | ')
}