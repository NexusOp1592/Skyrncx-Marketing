import { f, pointColor } from '../theme'

export default function PointsBadge({ points, size = 26 }) {
  const color = pointColor(points)
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <svg width={size} height={size} viewBox="0 0 24 24">
        <polygon points="12,1 21,9 12,23 3,9" fill={color} opacity="0.9" stroke={f.bg} strokeWidth="1" />
        <polygon points="12,1 21,9 12,9 3,9" fill="#fff" opacity="0.18" />
      </svg>
      <span style={{ color, fontFamily: "'JetBrains Mono',monospace" }} className="font-bold text-sm">
        {points}
      </span>
    </div>
  )
}
