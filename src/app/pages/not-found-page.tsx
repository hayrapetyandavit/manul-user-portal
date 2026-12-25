import { paths } from '@/app/router/paths'
import { ButtonLink, Heading, Manul, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

export function NotFoundPage() {
  return (
    <main className={layout.screen}>
      <div className={layout.lost}>
        <Manul width={140} />
        <Heading level={1}>Page not found</Heading>
        <Text tone="secondary">That link doesn’t match a page in Manul.</Text>
        <ButtonLink to={paths.home}>Go home</ButtonLink>
      </div>
    </main>
  )
}
