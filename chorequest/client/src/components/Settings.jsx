import { useState } from 'react'
import { f, CATEGORIES } from '../theme'

export default function Settings({
  kids,
  chores,
  pin,
  tiers,
  contacts,
  onRenameKid,
  onSetKidPin,
  onSetParentPin,
  onSaveContacts,
  onSaveTiers,
  onAddChore,
  onUpdateChore,
  onRemoveChore,
}) {
  const [kidPinDrafts, setKidPinDrafts] = useState(() => Object.fromEntries(kids.map((k) => [k.id, k.pin])))
  const [parentPinDraft, setParentPinDraft] = useState(pin)
  const [contactsDraft, setContactsDraft] = useState(contacts)
  const [tierDrafts, setTierDrafts] = useState(() => tiers.map((t) => ({ ...t })))
  const [newChoreName, setNewChoreName] = useState('')
  const [newChoreCategory, setNewChoreCategory] = useState(CATEGORIES[0])
  const [newChorePoints, setNewChorePoints] = useState(50)

  const updateTierDraft = (key, desc) =>
    setTierDrafts((prev) => prev.map((t) => (t.key === key ? { ...t, desc } : t)))

  return (
    <div className="max-w-2xl">
      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Players &amp; Their PINs
      </h3>
      <div className="grid gap-3 mb-8">
        {kids.map((kid) => (
          <div
            key={kid.id}
            style={{ background: f.panel, border: `1px solid ${f.line}` }}
            className="rounded-md p-3 flex items-center gap-2 flex-wrap"
          >
            <span
              style={{ color: kid.color, width: 10, height: 10, borderRadius: '50%', background: kid.color, display: 'inline-block', flexShrink: 0 }}
            />
            <input
              defaultValue={kid.name}
              onBlur={(e) => e.target.value.trim() && e.target.value !== kid.name && onRenameKid(kid.id, e.target.value)}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-sm flex-1 min-w-[100px]"
              placeholder="Name"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={kidPinDrafts[kid.id] ?? kid.pin}
              onChange={(e) => setKidPinDrafts({ ...kidPinDrafts, [kid.id]: e.target.value })}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-sm w-28 font-mono"
              placeholder="Kid PIN"
            />
            <button
              onClick={() => onSetKidPin(kid.id, kidPinDrafts[kid.id] ?? kid.pin)}
              style={{ background: f.gold, color: '#1a1a1a' }}
              className="px-3 py-1.5 rounded-md text-xs font-bold"
            >
              Save PIN
            </button>
          </div>
        ))}
        <p style={{ color: f.textDim }} className="text-xs">
          Default PIN is 0000 — set each kid's PIN before handing over the tablet.
        </p>
      </div>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Parent Phones
      </h3>
      <div className="grid sm:grid-cols-2 gap-2 mb-3">
        <input
          placeholder="Dad's phone (+15125551234)"
          value={contactsDraft.dadPhone}
          onChange={(e) => setContactsDraft({ ...contactsDraft, dadPhone: e.target.value })}
          style={{ background: f.panel, border: `1px solid ${f.line}`, color: f.text }}
          className="px-3 py-2 rounded-md text-sm font-mono"
        />
        <input
          placeholder="Mom's phone (+15125555678)"
          value={contactsDraft.momPhone}
          onChange={(e) => setContactsDraft({ ...contactsDraft, momPhone: e.target.value })}
          style={{ background: f.panel, border: `1px solid ${f.line}`, color: f.text }}
          className="px-3 py-2 rounded-md text-sm font-mono"
        />
      </div>
      <button
        onClick={() => onSaveContacts(contactsDraft)}
        style={{ background: f.gold, color: '#1a1a1a' }}
        className="px-4 py-2 rounded-md text-sm font-bold mb-8"
      >
        Save Phones
      </button>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Parent PIN
      </h3>
      <div className="flex gap-2 mb-8">
        <input
          value={parentPinDraft}
          onChange={(e) => setParentPinDraft(e.target.value)}
          style={{ background: f.panel, border: `1px solid ${f.line}`, color: f.text }}
          className="px-3 py-2 rounded-md text-sm font-mono w-32"
        />
        <button
          onClick={() => onSetParentPin(parentPinDraft)}
          style={{ background: f.gold, color: '#1a1a1a' }}
          className="px-4 py-2 rounded-md text-sm font-bold"
        >
          Save PIN
        </button>
      </div>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-1 font-bold">
        Consequences
      </h3>
      <p style={{ color: f.textDim }} className="text-xs mb-3">
        Edit the consequence text for each tier. Kids see all of these on their board.
      </p>
      <div className="grid gap-2 mb-3">
        {tierDrafts.map((tier) => (
          <div
            key={tier.key}
            style={{ background: f.panel, border: `1px solid ${tier.color}` }}
            className="rounded-md p-3 flex items-center gap-3 flex-wrap"
          >
            <span className="text-xs font-bold shrink-0 w-28" style={{ color: tier.color }}>
              {tier.label}
            </span>
            <input
              value={tier.desc}
              onChange={(e) => updateTierDraft(tier.key, e.target.value)}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-sm flex-1 min-w-[160px]"
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => onSaveTiers(tierDrafts)}
        style={{ background: f.gold, color: '#1a1a1a' }}
        className="px-4 py-2 rounded-md text-sm font-bold mb-8"
      >
        Save Consequences
      </button>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Quests
      </h3>
      <div className="grid gap-2 mb-6">
        {chores.map((chore) => (
          <div
            key={chore.id}
            style={{ background: f.panel, border: `1px solid ${f.line}` }}
            className="rounded-md p-3 flex items-center gap-2 flex-wrap"
          >
            <input
              defaultValue={chore.name}
              onBlur={(e) => e.target.value.trim() && e.target.value !== chore.name && onUpdateChore(chore.id, { name: e.target.value })}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-sm flex-1 min-w-[140px]"
            />
            <select
              value={chore.category}
              onChange={(e) => onUpdateChore(chore.id, { category: e.target.value })}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              defaultValue={chore.points}
              title="Points"
              onBlur={(e) => onUpdateChore(chore.id, { points: Number(e.target.value) })}
              style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
              className="px-2 py-1.5 rounded text-sm w-20 font-mono"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                defaultValue={chore.cooldownDays}
                title="Days between turn-ins"
                onBlur={(e) => onUpdateChore(chore.id, { cooldownDays: Math.max(1, Number(e.target.value)) })}
                style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
                className="px-2 py-1.5 rounded text-sm w-14 font-mono"
              />
              <span style={{ color: f.textDim }} className="text-[10px]">
                days
              </span>
            </div>
            <button onClick={() => onRemoveChore(chore.id)} style={{ color: f.red }} className="text-xs font-bold px-2">
              Remove
            </button>
          </div>
        ))}
      </div>

      <h3 style={{ color: f.textDim }} className="text-xs uppercase tracking-widest mb-2 font-bold">
        Add a quest
      </h3>
      <div style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-md p-3 flex gap-2 flex-wrap">
        <input
          placeholder="Chore name"
          value={newChoreName}
          onChange={(e) => setNewChoreName(e.target.value)}
          style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
          className="px-2 py-1.5 rounded text-sm flex-1 min-w-[140px]"
        />
        <select
          value={newChoreCategory}
          onChange={(e) => setNewChoreCategory(e.target.value)}
          style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
          className="px-2 py-1.5 rounded text-xs"
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          value={newChorePoints}
          onChange={(e) => setNewChorePoints(e.target.value)}
          style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
          className="px-2 py-1.5 rounded text-sm w-20 font-mono"
        />
        <button
          onClick={() => {
            if (!newChoreName.trim()) return
            onAddChore({ name: newChoreName.trim(), category: newChoreCategory, points: Number(newChorePoints) || 25, cooldownDays: 1 })
            setNewChoreName('')
            setNewChorePoints(50)
          }}
          style={{ background: f.gold, color: '#1a1a1a' }}
          className="px-4 py-1.5 rounded-md text-sm font-bold"
        >
          Add
        </button>
      </div>
    </div>
  )
}
