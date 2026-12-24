import { paths } from '@/app/router/paths'
import { ButtonLink, EmptyState } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

export function NotFoundPage() {
  return (
    <div className={layout.screen}>
      <EmptyState
        title="Page not found"
        description="That link doesn’t match a page in Manul."
        action={<ButtonLink to={paths.home}>Go home</ButtonLink>}
      />
    </div>
  )
}
