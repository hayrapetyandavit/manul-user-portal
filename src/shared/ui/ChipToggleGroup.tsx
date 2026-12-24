import styles from './ChoiceGroups.module.css'

type ChipOption = {
  value: string
  label: string
}

type ChipToggleGroupProps = {
  options: ChipOption[]
  value: string[]
  onChange: (value: string[]) => void
  label: string
}

export function ChipToggleGroup({ options, value, onChange, label }: ChipToggleGroupProps) {
  function toggle(option: string) {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])
  }

  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map((option) => {
        const pressed = value.includes(option.value)
        return (
          <button
            key={option.value}
            type="button"
            className={styles.chip}
            aria-pressed={pressed}
            onClick={() => toggle(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
