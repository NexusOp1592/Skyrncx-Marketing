import { f, QUALITY_OPTIONS } from '../theme'
import PointsBadge from './PointsBadge'

export default function Approve({ subs, kids, resolve }) {
  const pending = subs.filter((s) => s.status === 'pending')
  if (!pending.length) {
    return (
      <div style={{ color: f.textDim }} className="text-sm">
        No quests waiting right now.
      </div>
    )
  }
  return (
    <div className="grid gap-3 max-w-2xl">
      {pending
        .slice()
        .sort((a, b) => a.ts - b.ts)
        .map((sub) => {
          const kid = kids.find((k) => k.id === sub.kidId)
          return (
            <div key={sub.id} style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-lg p-4">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <p className="text-sm font-bold" style={{ color: kid?.color }}>
                    {kid?.name} — {sub.choreName}
                  </p>
                  <p style={{ color: f.textDim }} className="text-xs">
                    {new Date(sub.ts).toLocaleString()}
                  </p>
                </div>
                <PointsBadge points={sub.points} />
              </div>
              <div className="flex flex-wrap gap-2">
                {QUALITY_OPTIONS.map((option) => (
                  <button
                    key={option.key}
                    onClick={() => resolve(sub.id, option.key)}
                    style={{ background: f.panelAlt, color: option.tone, border: `1px solid ${f.line}` }}
                    className="px-3 py-1.5 rounded-md text-xs font-semibold"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
    </div>
  )
}
