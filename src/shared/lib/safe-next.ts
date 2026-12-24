/** Only allow in-app paths so the login redirect cannot leave the portal. */
export function safeNext(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/'
  return value
}
