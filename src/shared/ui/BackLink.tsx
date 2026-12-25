import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Link, type To } from 'react-router-dom'
import styles from './layout.module.css'

export function BackLink({ to, children }: { to: To; children: ReactNode }) {
  return (
    <Link to={to} className={styles.back}>
      <ChevronLeft size={22} aria-hidden="true" />
      {children}
    </Link>
  )
}
