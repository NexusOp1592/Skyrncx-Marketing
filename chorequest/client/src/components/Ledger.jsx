import { f, QUALITY_OPTIONS, balanceFor } from '../theme'

export default function Ledger({ kids, subs, cashOut }) {
  const history = subs
    .filter((s) => s.status === 'resolved' || s.status === 'cashout')
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 80)

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {kids.map((kid) => {
          const balance = balanceFor(kid.id, subs)
          return (
            <div key={kid.id} style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-lg p-4">
              <p className="text-sm font-bold mb-1" style={{ color: kid.color }}>
                {kid.name}
              </p>
              <p className="font-mono text-2xl font-bold mb-3">${(balance / 100).toFixed(2)}</p>
              <button
                disabled={balance <= 0}
                onClick={() => cashOut(kid.id)}
                style={{ background: balance > 0 ? f.gold : f.panelAlt, color: balance > 0 ? '#1a1a1a' : f.textDim }}
                className="w-full py-2 rounded-md text-xs font-bold"
              >
                {balance > 0 ? 'Cash Out' : balance < 0 ? 'In the hole' : 'Nothing yet'}
              </button>
            </div>
          )
        })}
      </div>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Recent history
      </h3>
      <div className="grid gap-1.5">
        {history.length === 0 && (
          <p style={{ color: f.textDim }} className="text-sm">
            Nothing logged yet.
          </p>
        )}
        {history.map((entry) => {
          const kid = kids.find((k) => k.id === entry.kidId)
          const isCashout = entry.status === 'cashout'
          const qualityLabel = QUALITY_OPTIONS.find((q) => q.key === entry.quality)?.label
          return (
            <div
              key={entry.id}
              style={{ background: f.panel, border: `1px solid ${f.line}` }}
              className="rounded-md px-3 py-2 flex items-center justify-between text-xs"
            >
              <span>
                <span style={{ color: f.textDim }}>{new Date(entry.ts).toLocaleDateString()} · </span>
                <b style={{ color: kid?.color }}>{kid?.name}</b> —{' '}
                {isCashout ? `cashed out $${(entry.amountPaid / 100).toFixed(2)}` : entry.choreName}
                {!isCashout && <span style={{ color: f.textDim }}> ({qualityLabel})</span>}
              </span>
              <span
                className="font-mono font-bold"
                style={{ color: entry.finalPoints > 0 ? f.green : entry.finalPoints < 0 ? f.red : f.textDim }}
              >
                {entry.finalPoints > 0 ? '+' : ''}
                {entry.finalPoints}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
