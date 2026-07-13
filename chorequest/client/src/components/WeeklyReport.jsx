import { f, QUESTS_PER_DAY, weekStart, daysHitThisWeek, tierFor, DAY_MS } from '../theme'

export default function WeeklyReport({ kids, subs, tiers }) {
  const start = weekStart(Date.now())
  return (
    <div>
      <p style={{ color: f.textDim }} className="text-xs mb-6">
        Week resets Sunday night. Need {QUESTS_PER_DAY} approved quests/day to stay on track.
      </p>
      <div className="grid gap-6">
        {kids.map((kid) => {
          const daysHit = daysHitThisWeek(kid.id, subs)
          const tier = tierFor(daysHit, tiers)
          const days = Array.from({ length: 7 }, (_, i) => {
            const dayTs = start + i * DAY_MS
            const count = subs.filter(
              (s) =>
                s.kidId === kid.id &&
                s.status === 'resolved' &&
                s.finalPoints > 0 &&
                (s.turnedInTs ?? s.ts) >= dayTs &&
                (s.turnedInTs ?? s.ts) < dayTs + DAY_MS
            ).length
            return {
              name: new Date(dayTs).toLocaleDateString(undefined, { weekday: 'short' }),
              count,
              hit: count >= QUESTS_PER_DAY,
              future: dayTs > Date.now(),
            }
          })
          const weekPoints = subs
            .filter((s) => s.kidId === kid.id && s.status === 'resolved' && (s.turnedInTs ?? s.ts) >= start)
            .reduce((sum, s) => sum + s.finalPoints, 0)

          return (
            <div key={kid.id} style={{ background: f.panel, border: `1px solid ${tier.color}` }} className="rounded-lg p-5">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <h3 className="font-bold text-base" style={{ color: kid.color }}>
                  {kid.name}
                </h3>
                <span
                  style={{ background: f.panelAlt, border: `1px solid ${tier.color}`, color: tier.color }}
                  className="px-3 py-1 rounded-full text-xs font-bold"
                >
                  {tier.label}
                </span>
              </div>

              {tier.key !== 'clean' && (
                <div style={{ background: '#2a1a1a', border: `1px solid ${tier.color}` }} className="rounded-md p-3 mb-4">
                  <p className="text-sm font-bold" style={{ color: tier.color }}>
                    Consequence: {tier.desc}
                  </p>
                  <p className="text-xs mt-1" style={{ color: f.textDim }}>
                    {daysHit} of 7 days hit the {QUESTS_PER_DAY}-quest minimum.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-7 gap-1 mb-4">
                {days.map((day, i) => (
                  <div className="text-center" key={i}>
                    <div
                      style={{ background: day.future ? f.panelAlt : day.hit ? f.green : f.red, opacity: day.future ? 0.3 : 1 }}
                      className="w-full aspect-square rounded-sm mb-1 flex items-center justify-center"
                    >
                      <span className="text-xs font-bold" style={{ color: day.future ? f.textDim : '#141d18' }}>
                        {day.future ? '–' : day.count}
                      </span>
                    </div>
                    <p className="text-[9px]" style={{ color: f.textDim }}>
                      {day.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs" style={{ color: f.textDim }}>
                <span>{daysHit}/7 days on track</span>
                <span className="font-mono font-bold" style={{ color: weekPoints >= 0 ? f.green : f.red }}>
                  {weekPoints >= 0 ? '+' : ''}
                  {weekPoints} pts (${(weekPoints / 100).toFixed(2)})
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
