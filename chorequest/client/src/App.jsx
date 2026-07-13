import { useEffect, useState, useCallback } from 'react'
import { f } from './theme'
import { api } from './api'
import PinModal from './components/PinModal'
import Board from './components/Board'
import Approve from './components/Approve'
import WeeklyReport from './components/WeeklyReport'
import Ledger from './components/Ledger'
import Settings from './components/Settings'

const TABS = [
  { key: 'board', label: 'Board', parent: false },
  { key: 'approve', label: 'Approve', parent: true },
  { key: 'report', label: 'Weekly Report', parent: true },
  { key: 'ledger', label: 'Ledger', parent: false },
  { key: 'settings', label: 'Settings', parent: true },
]

export default function App() {
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [tab, setTab] = useState('board')

  const [parentUnlocked, setParentUnlocked] = useState(false)
  const [pendingTab, setPendingTab] = useState(null)
  const [showParentModal, setShowParentModal] = useState(false)

  const [activeKidId, setActiveKidId] = useState(null)
  const [kidLoginTarget, setKidLoginTarget] = useState(null)

  const [notifyBanner, setNotifyBanner] = useState(null)

  const refresh = useCallback(() => {
    return api
      .getState()
      .then((s) => {
        setState(s)
        setLoadError('')
      })
      .catch((e) => setLoadError(e.message || 'Failed to load Quest Board'))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (loadError) {
    return (
      <div style={{ background: f.bg, color: f.red, minHeight: '100vh' }} className="w-full font-sans p-8">
        Couldn't reach the Quest Board server: {loadError}
      </div>
    )
  }
  if (!state) {
    return (
      <div style={{ background: f.bg, color: f.text, minHeight: '100vh' }} className="w-full font-sans p-8">
        Loading Quest Board…
      </div>
    )
  }

  const pendingCount = state.subs.filter((s) => s.status === 'pending').length

  function requestTab(key) {
    const meta = TABS.find((t) => t.key === key)
    if (meta.parent && !parentUnlocked) {
      setPendingTab(key)
      setShowParentModal(true)
      return
    }
    setTab(key)
  }

  function submitParentPin(value) {
    if (value === state.pin) {
      setParentUnlocked(true)
      setShowParentModal(false)
      if (pendingTab) {
        setTab(pendingTab)
        setPendingTab(null)
      }
      return null
    }
    return 'Wrong PIN'
  }

  function requestKidLogin(kidId) {
    if (kidId !== kidLoginTarget) setKidLoginTarget(kidId)
  }

  function submitKidPin(value) {
    const kid = state.kids.find((k) => k.id === kidLoginTarget)
    if (kid && value === kid.pin) {
      setActiveKidId(kidLoginTarget)
      setKidLoginTarget(null)
      return null
    }
    return 'Wrong PIN — try again'
  }

  async function turnIn(kidId, chore) {
    try {
      const { notify } = await api.turnIn(kidId, chore.id)
      setNotifyBanner(notify)
    } finally {
      await refresh()
    }
  }

  async function resolveSub(id, quality) {
    await api.resolveSub(id, quality)
    await refresh()
  }

  async function cashOut(kidId) {
    await api.cashOut(kidId)
    await refresh()
  }

  async function renameKid(id, name) {
    await api.renameKid(id, name)
    await refresh()
  }
  async function setKidPin(id, pin) {
    await api.setKidPin(id, pin)
    await refresh()
  }
  async function setParentPin(pin) {
    await api.setParentPin(pin)
    await refresh()
  }
  async function saveContacts(contacts) {
    await api.saveContacts(contacts)
    await refresh()
  }
  async function saveTiers(tiers) {
    await api.saveTiers(tiers)
    await refresh()
  }
  async function addChore(chore) {
    await api.addChore(chore)
    await refresh()
  }
  async function updateChore(id, patch) {
    await api.updateChore(id, patch)
    await refresh()
  }
  async function removeChore(id) {
    await api.removeChore(id)
    await refresh()
  }

  const kidLoginKid = state.kids.find((k) => k.id === kidLoginTarget)

  return (
    <div style={{ background: f.bg, color: f.text, minHeight: '100vh' }} className="w-full font-sans">
      <style>{`
        .font-sans    { font-family: 'Inter', sans-serif; }
        .font-display { font-family: 'Press Start 2P', monospace; }
        .font-mono    { font-family: 'JetBrains Mono', monospace; }
        button { cursor: pointer; }
        a { text-decoration: none; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-thumb { background: ${f.line}; border-radius: 4px; }
      `}</style>

      <div style={{ borderBottom: `1px solid ${f.line}` }} className="px-4 sm:px-8 py-6">
        <h1 className="font-display text-base sm:text-xl" style={{ color: f.gold, letterSpacing: '1px' }}>
          QUEST BOARD
        </h1>
        <p style={{ color: f.textDim }} className="text-xs sm:text-sm mt-2">
          100 rupees = $1.00 · earn real money for real work
        </p>
      </div>

      <div className="px-4 sm:px-8 pt-4 flex gap-2 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => requestTab(t.key)}
            style={{ background: tab === t.key ? f.gold : f.panel, color: tab === t.key ? '#1a1a1a' : f.text, border: `1px solid ${f.line}` }}
            className="px-3 py-2 rounded-md text-xs font-semibold"
          >
            {t.label === 'Approve' && pendingCount > 0 ? `Approve (${pendingCount})` : t.label}
            {t.parent && !parentUnlocked ? ' 🔒' : ''}
          </button>
        ))}
      </div>

      {showParentModal && (
        <PinModal
          title="Parent PIN"
          subtitle="Enter your parent PIN to continue."
          onSubmit={submitParentPin}
          onCancel={() => setShowParentModal(false)}
        />
      )}

      {kidLoginKid && (
        <PinModal
          title={`${kidLoginKid.name}'s PIN`}
          titleColor={kidLoginKid.color}
          subtitle="Enter your personal PIN to log in."
          onSubmit={submitKidPin}
          onCancel={() => setKidLoginTarget(null)}
        />
      )}

      <div className="p-4 sm:p-8">
        {tab === 'board' && (
          <Board
            kids={state.kids}
            chores={state.chores}
            subs={state.subs}
            tiers={state.tiers}
            activeKidId={activeKidId}
            requestKidLogin={requestKidLogin}
            contacts={state.contacts}
            notifyBanner={notifyBanner}
            setNotifyBanner={setNotifyBanner}
            turnIn={turnIn}
          />
        )}
        {tab === 'approve' && <Approve subs={state.subs} kids={state.kids} resolve={resolveSub} />}
        {tab === 'report' && <WeeklyReport kids={state.kids} subs={state.subs} tiers={state.tiers} />}
        {tab === 'ledger' && <Ledger kids={state.kids} subs={state.subs} cashOut={cashOut} />}
        {tab === 'settings' && (
          <Settings
            kids={state.kids}
            chores={state.chores}
            pin={state.pin}
            tiers={state.tiers}
            contacts={state.contacts}
            onRenameKid={renameKid}
            onSetKidPin={setKidPin}
            onSetParentPin={setParentPin}
            onSaveContacts={saveContacts}
            onSaveTiers={saveTiers}
            onAddChore={addChore}
            onUpdateChore={updateChore}
            onRemoveChore={removeChore}
          />
        )}
      </div>
    </div>
  )
}
