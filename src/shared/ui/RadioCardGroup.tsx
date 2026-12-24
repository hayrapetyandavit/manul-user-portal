import styles from './ChoiceGroups.module.css'

type RadioOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

type RadioCardGroupProps = {
  name: string
  value?: string
  onChange: (value: string) => void
  options: RadioOption[]
  label: string
}

export function RadioCardGroup({ name, value, onChange, options, label }: RadioCardGroupProps) {
  return (
    <div className={styles.cards} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          name={name}
          className={styles.card}
          aria-checked={value === option.value}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
        >
          <span className={styles.title}>{option.label}</span>
          {option.description ? <span className={styles.description}>{option.description}</span> : null}
        </button>
      ))}
    </div>
  )
}
