import { useState } from 'react'
import { Images } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import type { SitterListing } from '@/shared/types/api'
import { Button, Dialog, Photo } from '@/shared/ui'
import styles from './photo-gallery.module.css'
import { SitterCover } from './sitter-cover'

const SHOWN = 5

/** A mosaic on a wide screen. On a phone, one photo at a time to swipe through. */
export function PhotoGallery({ sitter, name }: { sitter: SitterListing; name: string }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(1)
  const { photos } = sitter.sitterProfile

  if (photos.length === 0) return <SitterCover sitter={sitter} className={styles.none} />

  const layout = [styles.one, styles.two, styles.three, styles.three, styles.five][Math.min(photos.length, SHOWN) - 1]
  const shown = photos.length === 4 ? 3 : Math.min(photos.length, SHOWN)
  return (
    <div className={styles.wrap}>
      <ul
        className={cx(styles.gallery, layout)}
        aria-label={`Photos from ${name}`}
        // A strip that scrolls has to be reachable with the keyboard.
        tabIndex={photos.length > 1 ? 0 : undefined}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          setCurrent(Math.round(scrollLeft / clientWidth) + 1)
        }}
      >
        {photos.map((photo, index) => (
          <li key={photo.id} className={index >= shown ? styles.extra : undefined}>
            <Photo photo={photo} alt={`Photo ${index + 1} from ${name}`} eager={index === 0} fallback={null} />
          </li>
        ))}
      </ul>
      {photos.length > 1 ? (
        <span className={styles.count} aria-hidden="true">
          {current} of {photos.length}
        </span>
      ) : null}
      {photos.length > shown ? (
        <Button
          variant="secondary"
          size="sm"
          icon={<Images size={18} aria-hidden="true" />}
          className={styles.all}
          onClick={() => setOpen(true)}
        >
          All {photos.length} photos
        </Button>
      ) : null}
      <Dialog open={open} onOpenChange={setOpen} title={`Photos from ${name}`}>
        <div className={styles.stack}>
          {photos.map((photo, index) => (
            <Photo key={photo.id} photo={photo} alt={`Photo ${index + 1} from ${name}`} fallback={null} className={styles.full} />
          ))}
        </div>
      </Dialog>
    </div>
  )
}
