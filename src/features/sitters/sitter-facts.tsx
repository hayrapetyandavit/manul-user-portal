import { CalendarCheck, Repeat2, Syringe, UserRound } from 'lucide-react'
import { yearsLabel } from '@/shared/lib/format'
import type { SitterListing } from '@/shared/types/api'
import styles from './sitter-facts.module.css'

type SitterFactsProps = {
  sitter: SitterListing
  /** Only the strongest one. */
  short?: boolean
  /** With the number of finished visits, on the sitter's own page. */
  full?: boolean
}

/** Short reasons to trust a sitter. Leaves out what isn't true yet. */
export function SitterFacts({ sitter, short = false, full = false }: SitterFactsProps) {
  const { repeatOwners, completedVisits } = sitter
  const { experienceYears, givesMedication } = sitter.sitterProfile
  const facts = [
    full && completedVisits > 0
      ? { icon: CalendarCheck, text: completedVisits === 1 ? '1 finished visit' : `${completedVisits} finished visits` }
      : null,
    repeatOwners > 0
      ? { icon: Repeat2, text: repeatOwners === 1 ? '1 repeat owner' : `${repeatOwners} repeat owners` }
      : null,
    experienceYears == null ? null : { icon: UserRound, text: `${yearsLabel(experienceYears)} with pets` },
    givesMedication ? { icon: Syringe, text: 'Gives medication' } : null,
  ].filter((fact) => fact != null)
  if (facts.length === 0) return null

  return (
    <ul className={styles.facts}>
      {(short ? facts.slice(0, 1) : facts).map((fact) => (
        <li key={fact.text}>
          <fact.icon size={17} strokeWidth={1.8} aria-hidden="true" />
          {fact.text}
        </li>
      ))}
    </ul>
  )
}
