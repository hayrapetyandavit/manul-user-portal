import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { petAge } from '@/shared/lib/format'
import type { Pet } from '@/shared/types/api'
import { Avatar, Card, Heading, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

export function PetCard({ pet }: { pet: Pet }) {
  return (
    <Link to={paths.pet(pet.id)} className={layout.cardLink}>
      <Card interactive>
        <div className={layout.media}>
          <Avatar alt="" fallback={pet.name.slice(0, 1).toUpperCase()} tone="amber" />
          <div className={layout.mediaCopy}>
            <Heading level={2}>{pet.name}</Heading>
            <Text tone="secondary" size="sm">
              {pet.breed}, {petAge(pet.birthDate)}
            </Text>
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </div>
      </Card>
    </Link>
  )
}
