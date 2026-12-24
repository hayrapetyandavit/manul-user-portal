import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { consumeNext } from '@/shared/auth/auth-storage'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { safeNext } from '@/shared/lib/safe-next'
import { ButtonLink, ErrorState, Spinner } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useAuth } from './use-auth'

export function AuthCallbackPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const token = params.get('token')
  useDocumentTitle('Signing in')

  useEffect(() => {
    if (!token) return
    signIn(token)
    navigate(safeNext(consumeNext()), { replace: true })
  }, [navigate, signIn, token])

  if (!token) {
    return (
      <div className={layout.screen}>
        <div className={layout.stack}>
          <ErrorState
            title="Sign-in didn’t finish"
            message="The login link is missing a token. Start again from the sign-in page."
          />
          <ButtonLink to={paths.login} variant="secondary">
            Back to sign in
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className={layout.screen}>
      <Spinner label="Signing you in" size="lg" />
    </div>
  )
}
