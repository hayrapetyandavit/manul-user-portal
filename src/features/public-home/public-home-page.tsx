import { useEffect } from 'react'
import { Check } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { HERO_PHOTO, TRUST_PHOTO } from '@/config/photos'
import { ServiceIcon, useServiceTypes } from '@/features/service-types'
import { useSitters } from '@/features/sitters/api'
import { SearchBar } from '@/features/sitters/search-bar'
import { SitterTile } from '@/features/sitters/sitter-tile'
import { readChoice, withParams } from '@/features/sitters/visit-choice'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import type { SitterListing } from '@/shared/types/api'
import { Heading } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './public-home.module.css'

const SHOWN = 4

/** Each of these is how Manul works, not a wish. Keep them true. */
const promises = [
  ['Only real free times', 'Sitters set their hours, so every time you can pick is one they can take.'],
  ['Reviews from finished visits', 'An owner can only review a sitter after the visit has happened.'],
  ['The whole price up front', 'You see the total for your dates before you send a request.'],
  ['Booked when they say yes', 'Your sitter reads about your pet first, then accepts.'],
] as const

/** Sitters with photos and reviews say the most to someone new. */
function introduced(sitters: SitterListing[]) {
  const weight = (sitter: SitterListing) => (sitter.sitterProfile.photos.length > 0 ? 1000 : 0) + sitter.reviewCount
  return [...sitters].sort((a, b) => weight(b) - weight(a)).slice(0, SHOWN)
}

export function PublicHomePage() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const types = useServiceTypes().data ?? []
  const query = useSitters({})
  const sitters = introduced(query.data ?? [])
  useDocumentTitle('Pet sitters you’ll like')

  // The browser misses the jump: this page loads after the address, and the sitters push it down later still.
  useEffect(() => {
    if (hash && !query.isLoading) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, query.isLoading])

  const choice = readChoice(new URLSearchParams())
  const overnight = types.find((type) => type.overnight)
  return (
    <div className={styles.page}>
      <section className={`${layout.bleed} ${styles.hero}`}>
        <img {...HERO_PHOTO} sizes="100vw" alt="Happy brown and white dog on a beach" fetchPriority="high" />
        <div className={styles.shade} />
        <div className={`${layout.inner} ${styles.heroCopy}`}>
          <Heading level={1} className={styles.title}>
            Leave them with someone they like.
          </Heading>
          <p>See who is free on your dates, what past owners say, and the full price before you ask.</p>
        </div>
      </section>
      <div className={styles.search}>
        <SearchBar
          key={types.length}
          types={types}
          choice={{ ...choice, service: overnight?.code ?? '' }}
          filters={{ city: '', name: '', maxPrice: '' }}
          submitLabel="Find a sitter"
          floating
          onSearch={(changes) =>
            void navigate({ pathname: paths.sitters, search: withParams(new URLSearchParams(), changes).toString() })
          }
        />
      </div>
      {sitters.length > 0 ? (
        <section className={styles.section}>
          <div className={styles.heading}>
            <Heading level={2} className={styles.large}>
              Meet a few sitters
            </Heading>
            <Link to={paths.sitters} className={layout.underlined}>
              See all sitters
            </Link>
          </div>
          <div className={styles.tiles}>
            {sitters.map((sitter) => (
              <SitterTile key={sitter.id} sitter={sitter} />
            ))}
          </div>
        </section>
      ) : null}
      <section id="how" className={`${layout.bleed} ${styles.trust}`}>
        <div className={`${layout.inner} ${styles.trustInner}`}>
          <img
            {...TRUST_PHOTO}
            sizes="(max-width: 800px) 100vw, 560px"
            loading="lazy"
            alt="Two people on a bed with their dog"
          />
          <div className={styles.promises}>
            <Heading level={2} className={styles.larger}>
              No surprises at the door
            </Heading>
            {promises.map(([title, text]) => (
              <div key={title} className={styles.promise}>
                <Check size={24} aria-hidden="true" />
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {types.length > 0 ? (
        <section className={styles.section}>
          <Heading level={2} className={styles.large}>
            Care for every kind of absence
          </Heading>
          <div className={styles.services}>
            {types.map((type) => (
              <Link key={type.code} to={`${paths.sitters}?service=${encodeURIComponent(type.code)}`} className={styles.service}>
                <ServiceIcon type={type} size={30} />
                <strong>{type.name}</strong>
                {type.description ? <span>{type.description}</span> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <section className={styles.join}>
        <Heading level={2}>Good with animals?</Heading>
        <p>Set your own hours and prices, and say yes only to the visits you want.</p>
        <Link to={paths.loginThen(paths.becomeSitter)} className={layout.underlined}>
          Become a sitter
        </Link>
      </section>
    </div>
  )
}
