import type { HTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Text.module.css'

type TextProps = HTMLAttributes<HTMLParagraphElement> & {
  as?: 'p' | 'span' | 'div'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  tone?: 'default' | 'secondary' | 'muted' | 'inverse' | 'primary' | 'error'
  relaxed?: boolean
}

export function Text({
  as: Tag = 'p',
  size = 'md',
  weight = 'regular',
  tone = 'default',
  relaxed = false,
  className,
  ...props
}: TextProps) {
  return (
    <Tag
      className={cx(styles.text, styles[size], styles[weight], styles[tone], relaxed && styles.relaxed, className)}
      {...props}
    />
  )
}
