const pad = (n: number) => String(n).padStart(2, '0')

export function fmtDur(min: number) {
  const total = Math.max(0, Math.floor(min))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m}m`
  return `${h}h ${m}m`
}

export function fmtClock(sec: number) {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${h}:${pad(m)}:${pad(s % 60)}`
}

export function fmtTime(abs: number) {
  const mod = ((Math.floor(abs) % 1440) + 1440) % 1440
  const h24 = Math.floor(mod / 60)
  const m = mod % 60
  const suffix = h24 >= 12 ? 'PM' : 'AM'
  const h = h24 % 12 || 12
  return `${h}:${pad(m)} ${suffix}`
}

export function fmtHour(hour: number) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const h = hour % 12 || 12
  return `${h}:00 ${suffix}`
}

export function fmtPhoneClock(sec: number) {
  const minOfDay = Math.floor(sec / 60) % 1440
  return `${Math.floor(minOfDay / 60)}:${pad(minOfDay % 60)}`
}

export function fmtMoney(value: number) {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}
