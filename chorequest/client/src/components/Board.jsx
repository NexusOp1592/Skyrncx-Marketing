import { f, CATEGORIES, QUESTS_PER_DAY, daysHitThisWeek, tierFor, balanceFor, pendingFor, choreLock } from '../theme'
import PointsBadge from './PointsBadge'

export default function Board({
  kids,
  chores,
  subs,
  tiers,
  activeKidId,
  requestKidLogin,
  contacts,
  notifyBanner,
  setNotifyBanner,
  turnIn,
}) {
  const kid = kids.find((k) => k.id === activeKidId)
  const smsTargets = [contacts.dadPhone, contacts.momPhone].filter(Boolean).join(',')
  const notifyText = notifyBanner
    ? `${notifyBanner.kidName} finished "${notifyBanner.choreName}" (${notifyBanner.points} rupees / $${(notifyBanner.points / 100).toFixed(2)}) — open the Quest Board Approve tab to review!`
    : ''

  const daysHit = kid ? daysHitThisWeek(kid.id, subs) : 0
  const tier = kid ? tierFor(daysHit, tiers) : null

  return (
    <div>
      {notifyBanner && (
        <div
          style={{ background: f.panelAlt, border: `1px solid ${f.gold}` }}
          className="rounded-lg p-4 mb-6 flex items-center justify-between flex-wrap gap-3"
        >
          <p className="text-sm">
            <b>{notifyBanner.kidName}</b> turned in <b>{notifyBanner.choreName}</b>. Notify a parent?
          </p>
          <div className="flex gap-2 flex-wrap items-center">
            {smsTargets ? (
              <a
                href={`sms:${smsTargets}?&body=${encodeURIComponent(notifyText)}`}
                style={{ background: f.gold, color: '#1a1a1a' }}
                className="px-3 py-2 rounded-md text-xs font-bold"
              >
                Text Mom &amp; Dad
              </a>
            ) : (
              <span style={{ color: f.textDim }} className="text-xs">
                Add parent phones in Settings
              </span>
            )}
            <button onClick={() => setNotifyBanner(null)} style={{ color: f.textDim }} className="text-xs px-2">
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap mb-6">
        {kids.map((k) => {
          const active = k.id === activeKidId
          return (
            <button
              key={k.id}
              onClick={() => requestKidLogin(k.id)}
              style={{ background: active ? k.color : f.panel, color: active ? '#141d18' : f.text, border: `1px solid ${active ? k.color : f.line}` }}
              className="px-4 py-2 rounded-md text-sm font-bold"
            >
              {k.name}
              {!active && ' 🔒'}
            </button>
          )
        })}
      </div>

      {!kid && (
        <div style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-lg p-8 text-center max-w-sm">
          <p className="text-sm font-bold mb-2">Who's doing chores?</p>
          <p style={{ color: f.textDim }} className="text-xs">
            Tap your name above and enter your PIN to get started.
          </p>
        </div>
      )}

      {kid && (
        <>
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            <div style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-lg p-5 flex items-center justify-between">
              <div>
                <p style={{ color: f.textDim }} className="text-xs uppercase tracking-wide">
                  {kid.name}'s balance
                </p>
                <p className="font-mono text-3xl font-bold" style={{ color: f.gold }}>
                  ${(balanceFor(kid.id, subs) / 100).toFixed(2)}
                </p>
              </div>
              <span style={{ color: f.textDim }} className="text-xs text-right">
                {pendingFor(kid.id, subs).length > 0 ? `${pendingFor(kid.id, subs).length} pending` : 'nothing pending'}
              </span>
            </div>

            <div style={{ background: f.panel, border: `1px solid ${tier.color}` }} className="rounded-lg p-5">
              <p style={{ color: f.textDim }} className="text-xs uppercase tracking-wide mb-1">
                This week
              </p>
              <p className="font-bold text-sm mb-1" style={{ color: tier.color }}>
                {tier.label}
              </p>
              <p className="text-xs" style={{ color: f.textDim }}>
                {daysHit}/7 days hit {QUESTS_PER_DAY} quests
                {tier.key !== 'clean' && <span style={{ color: tier.color }}> · {tier.desc}</span>}
              </p>
            </div>
          </div>

          <div style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-lg p-4 mb-6">
            <p style={{ color: f.textDim }} className="text-xs uppercase tracking-widest font-bold mb-3">
              Consequences — what's at stake this week
            </p>
            <div className="grid gap-2">
              {tiers.map((t) => {
                const isCurrent = tierFor(daysHit, tiers).key === t.key
                return (
                  <div
                    key={t.key}
                    style={{ background: isCurrent ? f.panelAlt : 'transparent', border: `1px solid ${isCurrent ? t.color : f.line}`, borderRadius: 6 }}
                    className="px-3 py-2 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2">
                      {isCurrent && (
                        <span
                          style={{ width: 8, height: 8, borderRadius: '50%', background: t.color, flexShrink: 0, display: 'inline-block' }}
                        />
                      )}
                      <span className="text-xs font-bold" style={{ color: t.color }}>
                        {t.label}
                      </span>
                    </div>
                    <span className="text-xs text-right" style={{ color: isCurrent ? f.text : f.textDim }}>
                      {t.desc}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="text-[10px] mt-3" style={{ color: f.textDim }}>
              Hit {QUESTS_PER_DAY} approved quests on at least 5 days this week to stay on track.
            </p>
          </div>

          {CATEGORIES.map((category) => {
            const categoryChores = chores.filter((c) => c.category === category)
            if (!categoryChores.length) return null
            return (
              <div className="mb-7" key={category}>
                <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
                  {category}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {categoryChores.map((chore) => {
                    const lock = choreLock(kid.id, chore, subs)
                    const isOwnClaim = lock?.kidId === kid.id
                    const claimantName = lock && !isOwnClaim ? kids.find((k) => k.id === lock.kidId)?.name : null

                    let label = 'Turn In'
                    if (lock?.type === 'pending') {
                      label = isOwnClaim ? 'Pending…' : `${claimantName} — pending`
                    } else if (lock?.type === 'cooldown') {
                      const dateLabel = new Date(lock.availableAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                      label = isOwnClaim ? (chore.cooldownDays > 1 ? `Back ${dateLabel}` : 'Done today') : `${claimantName} · back ${dateLabel}`
                    }

                    return (
                      <div
                        key={chore.id}
                        style={{ background: f.panel, border: `1px solid ${f.line}` }}
                        className="rounded-md p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{chore.name}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <PointsBadge points={chore.points} size={18} />
                            {chore.cooldownDays > 1 && (
                              <span style={{ color: f.textDim }} className="text-[10px] uppercase tracking-wide">
                                every {chore.cooldownDays}d
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          disabled={!!lock}
                          onClick={() => turnIn(kid.id, chore)}
                          style={{
                            background: lock ? f.panelAlt : f.gold,
                            color: lock ? f.textDim : '#1a1a1a',
                            border: `1px solid ${f.line}`,
                          }}
                          className="px-3 py-2 rounded-md text-xs font-bold shrink-0"
                        >
                          {label}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
