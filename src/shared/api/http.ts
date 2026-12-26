import { getApiUrl } from '@/config/api'
import { clearAccessToken, getAccessToken } from '@/shared/auth/auth-storage'

export class ApiError extends Error {
  status: number
  messages: string[]

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.messages = messages
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  skipAuthRedirect?: boolean
}

async function readMessages(response: Response) {
  const text = await response.text()
  if (!text) return [`Request failed (${response.status})`]
  try {
    const data = JSON.parse(text) as { message?: string | string[] }
    if (Array.isArray(data.message)) return data.message.filter(Boolean)
    if (typeof data.message === 'string' && data.message) return [data.message]
  } catch {
    return [text]
  }
  return [text]
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, skipAuthRedirect, headers, ...rest } = options
  const token = getAccessToken()
  const requestHeaders = new Headers(headers)

  // The browser adds the multipart boundary itself.
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (response.status === 401) {
    clearAccessToken()
    if (!skipAuthRedirect && !window.location.pathname.startsWith('/login')) {
      const next = `${window.location.pathname}${window.location.search}`
      window.location.assign(`/login?next=${encodeURIComponent(next)}`)
    }
    throw new ApiError(401, ['Please sign in again.'])
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readMessages(response))
  }

  if (response.status === 204) return undefined as T

  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
}
