import { useId, useState } from 'react'
import { timeLabel } from '@/shared/lib/format'
import { Button, ChoiceList, Text } from '@/shared/ui'
import styles from './booking-card.module.css'

const DAY_PARTS = [
  { label: 'Morning', from: '07:00', to: '12:00' },
  { label: 'Afternoon', from: '12:00', to: '17:00' },
  { label: 'Evening', from: '17:00', to: '21:30' },
]

const isUsual = (time: string) => time >= '07:00' && time < '21:30'

export function TimeChoice({ times, value, onChange }: { times: string[]; value: string; onChange: (time: string) => void }) {
  const name = useId()
  const [showAll, setShowAll] = useState(false)
  const unusual = times.filter((time) => !isUsual(time))
  // Sitters without set hours are free all night. Keep those times out of the way, not out of reach.
  const allShown = showAll || unusual.length === times.length || unusual.includes(value)
  const parts = allShown
    ? [{ label: 'Early', from: '00:00', to: '07:00' }, ...DAY_PARTS, { label: 'Late', from: '21:30', to: '24:00' }]
    : DAY_PARTS

  return (
    <div className={styles.times}>
      {parts.map((part) => {
        const inPart = times.filter((time) => time >= part.from && time < part.to)
        if (inPart.length === 0) return null
        return (
          <div key={part.label} className={styles.part}>
            <Text size="sm" tone="secondary">
              {part.label}
            </Text>
            <ChoiceList
              label={`${part.label} start times`}
              look="grid"
              name={name}
              value={value}
              onChange={onChange}
              options={inPart.map((time) => ({ value: time, label: timeLabel(new Date(`2000-01-01T${time}`)) }))}
            />
          </div>
        )
      })}
      {!allShown && unusual.length > 0 ? (
        <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>
          Show early and late times
        </Button>
      ) : null}
    </div>
  )
}
