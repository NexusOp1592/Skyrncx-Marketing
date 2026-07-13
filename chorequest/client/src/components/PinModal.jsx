import { useState } from 'react'
import { f } from '../theme'

export default function PinModal({ title, titleColor, subtitle, onSubmit, onCancel }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const go = () => {
    const err = onSubmit(value)
    if (err) {
      setError(err)
    }
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div style={{ background: f.panel, border: `1px solid ${f.line}` }} className="rounded-xl p-6 w-80">
        <p className="text-sm font-bold mb-1" style={{ color: titleColor || f.text }}>
          {title}
        </p>
        <p style={{ color: f.textDim }} className="text-xs mb-4">
          {subtitle}
        </p>
        <div className="flex gap-2 mb-2">
          <input
            type="password"
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && go()}
            style={{ background: f.panelAlt, border: `1px solid ${f.line}`, color: f.text }}
            className="px-3 py-2 rounded-md text-sm flex-1 font-mono"
            placeholder="PIN"
            autoFocus
          />
          <button
            onClick={go}
            style={{ background: f.gold, color: '#1a1a1a' }}
            className="px-4 py-2 rounded-md text-sm font-bold"
          >
            Go
          </button>
        </div>
        {error && (
          <p className="text-xs mb-2" style={{ color: f.red }}>
            {error}
          </p>
        )}
        <button onClick={onCancel} style={{ color: f.textDim }} className="text-xs mt-1">
          Cancel
        </button>
      </div>
    </div>
  )
}
