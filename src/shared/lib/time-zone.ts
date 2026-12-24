export function deviceTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function timeZoneOptions() {
  return [...new Set([deviceTimeZone(), 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort()
}

/** Named IANA zones only. Intl also accepts bare offsets such as +04:00, which ignore clock changes. */
export function isTimeZone(value: string) {
  if (!/^[a-z]/i.test(value)) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}
