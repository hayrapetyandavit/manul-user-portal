import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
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
    // Set every time, so an earlier visit to this page can't decide where this one leads.
    rememberNext(safeNext(params.get('next')))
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
          <Heading level={2}>Leave them with someone they like.</Heading>
          <Text tone="inverse">Walking, daycare, home visits, and overnight stays.</Text>
        </div>
      </section>
      <main className={styles.panel}>
        <Link to={paths.home} className={styles.brand}>
          <Manul width={48} />
          Manul
        </Link>
        <div className={styles.copy}>
          <Heading level={1}>Sign in to Manul</Heading>
          <Text tone="secondary" relaxed>
            Book a sitter, keep your pets’ profiles in one place, or offer care yourself.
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
