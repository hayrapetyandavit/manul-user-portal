import type { HTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Heading.module.css'

type Level = 1 | 2 | 3 | 4 | 5

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: Level
}

export function Heading({ level = 1, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={cx(styles.heading, styles[`h${level}`], className)} {...props} />
}
