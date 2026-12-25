/** The Manul mascot: a Pallas's cat looking over an edge. The flat bottom sits on whatever is below. */
export function Manul({ width, className }: { width: number; className?: string }) {
  return (
    <svg className={className} width={width} height={width * 0.62} viewBox="0 0 200 124" aria-hidden="true">
      <path d="M22 66C14 44 20 30 32 28c12-1 22 8 26 18zM178 66c8-22 2-36-10-38-12-1-22 8-26 18z" fill="#8f9388" />
      <path d="M8 124c0-52 34-88 92-88s92 36 92 88z" fill="#c3c4b6" />
      <g fill="#5d635b">
        <circle cx="84" cy="50" r="3" />
        <circle cx="100" cy="46" r="3" />
        <circle cx="116" cy="50" r="3" />
        <circle cx="92" cy="59" r="2.6" />
        <circle cx="108" cy="59" r="2.6" />
      </g>
      <path
        d="M22 92l26 6M18 108l28 2M178 92l-26 6M182 108l-28 2M50 72l32 3M150 72l-32 3"
        stroke="#5d635b"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse cx="68" cy="84" rx="16" ry="14" fill="#fff" />
      <ellipse cx="132" cy="84" rx="16" ry="14" fill="#fff" />
      <g fill="#f0b429">
        <circle cx="68" cy="85" r="11.5" />
        <circle cx="132" cy="85" r="11.5" />
      </g>
      <g fill="#16211c">
        <circle cx="68" cy="85" r="5" />
        <circle cx="132" cy="85" r="5" />
      </g>
      <path d="M92 101h16l-8 9z" fill="#7a4b3f" />
    </svg>
  )
}
