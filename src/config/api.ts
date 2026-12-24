const DEFAULT_API_URL = 'http://localhost:3000'

export function getApiUrl() {
  return import.meta.env.VITE_API_URL || DEFAULT_API_URL
}

/** Backend: GET /auth/google — starts Google OAuth */
export function getGoogleAuthUrl() {
  return `${getApiUrl()}/auth/google`
}
