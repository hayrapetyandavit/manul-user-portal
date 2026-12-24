import type { CSSProperties } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Skeleton.module.css'

type SkeletonProps = {
  width?: string
  height?: string
  radius?: string
  className?: string
}

export function Skeleton({ width = '100%', height = '1rem', radius, className }: SkeletonProps) {
  const style: CSSProperties = { width, height, borderRadius: radius }
  return <span className={cx(styles.skeleton, className)} style={style} aria-hidden="true" />
}
