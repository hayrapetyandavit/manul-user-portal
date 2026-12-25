import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getGoogleAuthUrl } from '@/config/api'
import { LOGIN_BACKGROUND_IMAGE, LOGIN_BACKGROUND_IMAGE_MOBILE } from '@/config/login'
import { rememberNext } from '@/shared/auth/auth-storage'
import { safeNext } from '@/shared/lib/safe-next'
import { Heading, Manul, Text } from '@/shared/ui'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import styles from './login.module.css'

export function LoginPage() {
  const [params] = useSearchParams()
  useDocumentTitle('Sign in')

  useEffect(() => {
    const next = params.get('next')
    if (next) rememberNext(safeNext(next))
  }, [params])

  return (
    <div
      className={styles.page}
      style={{
        ['--hero' as string]: `url(${LOGIN_BACKGROUND_IMAGE})`,
        ['--hero-mobile' as string]: `url(${LOGIN_BACKGROUND_IMAGE_MOBILE})`,
      }}
    >
      <section className={styles.hero} aria-hidden="true">
        <div className={styles.heroCopy}>
          <Heading level={2}>Someone calm at the door.</Heading>
          <Text tone="inverse">Walking, daycare, home visits, and overnight stays.</Text>
        </div>
      </section>
      <main className={styles.panel}>
        <div className={styles.brand}>
          <Manul width={56} />
          Manul
        </div>
        <div className={styles.copy}>
          <Heading level={1}>Care, arranged simply.</Heading>
          <Text tone="secondary" relaxed>
            Sign in to manage your pets, book a sitter, or offer sitting of your own.
          </Text>
        </div>
        <a className={styles.google} href={getGoogleAuthUrl()}>
          Continue with Google
        </a>
        <Text size="sm" tone="muted" className={styles.fine}>
          Manul uses your Google account only to recognize you. We never ask for a password here.
        </Text>
      </main>
    </div>
  )
}
