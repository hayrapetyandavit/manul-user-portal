type MarkProps = { width: number; className?: string }

const TOES = [
  [11, 28, 5, 6.5, -24],
  [23.5, 15.5, 5.5, 7.5, -8],
  [40.5, 15.5, 5.5, 7.5, 8],
  [53, 28, 5, 6.5, 24],
] as const

function Shape({ toes }: { toes: string }) {
  return (
    <>
      <g fill={toes}>
        {TOES.map(([x, y, rx, ry, turn]) => (
          <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} />
        ))}
      </g>
      <path
        d="M32 30c-9 0-17.5 9.5-17.5 18 0 6 4 8.5 8.5 8.5 3.8 0 5.5-1.7 9-1.7s5.2 1.7 9 1.7c4.5 0 8.5-2.5 8.5-8.5 0-8.5-8.5-18-17.5-18z"
        fill="currentColor"
      />
    </>
  )
}

/** A plain paw, so the mark doesn't depend on the product's name. */
export function Paw({ width, className }: MarkProps) {
  return (
    <svg className={className} width={width} height={width} viewBox="0 0 64 64" aria-hidden="true">
      <Shape toes="currentColor" />
    </svg>
  )
}

/** The same mark on its tile, beside the name. public/favicon.svg repeats it, so change both together. */
export function Logo({ width, className }: MarkProps) {
  return (
    <svg className={className} width={width} height={width} viewBox="0 0 64 64" color="#fff" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--color-primary)" />
      <g transform="translate(7.7 7.4) scale(0.76)">
        <Shape toes="var(--color-accent)" />
      </g>
    </svg>
  )
}
