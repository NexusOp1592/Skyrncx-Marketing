export const f = {
  bg: '#141d18',
  panel: '#1d2a22',
  panelAlt: '#24332a',
  line: '#31432f',
  text: '#eef2ea',
  textDim: '#8ea28d',
  gold: '#e9c46a',
  green: '#3ddc73',
  blue: '#4a9eff',
  red: '#ff5c5c',
  purple: '#b57edc',
  orange: '#ffa63d',
}

// Minimum approved quests per day to count as "on track" for that day
export const QUESTS_PER_DAY = 3

export const QUALITY_OPTIONS = [
  { key: 'full', label: 'Great job', mult: 1, tone: f.green },
  { key: 'okay', label: 'Decent', mult: 0.7, tone: f.blue },
  { key: 'half', label: 'Half-assed', mult: 0.4, tone: f.orange },
  { key: 'none', label: 'No credit', mult: 0, tone: f.textDim },
  { key: 'penalty', label: 'Reject + penalty (-25)', mult: 0, tone: f.red },
]

export const CATEGORIES = ['Indoor', 'Outdoor', 'Kitchen', 'Personal', 'Pet']

const POINT_COLOR_TIERS = [
  { max: 50, color: f.green },
  { max: 100, color: f.blue },
  { max: 200, color: f.red },
  { max: 350, color: f.purple },
  { max: Infinity, color: f.orange },
]

export function pointColor(points) {
  return (POINT_COLOR_TIERS.find((t) => points <= t.max) || POINT_COLOR_TIERS.at(-1)).color
}

const DAY_MS = 86400000

// Monday 00:00 of the current week
export function weekStart(now) {
  const t = new Date(now)
  const shift = t.getDay() === 0 ? -6 : 1 - t.getDay()
  t.setDate(t.getDate() + shift)
  t.setHours(0, 0, 0, 0)
  return t.getTime()
}

function dayKey(ts) {
  const t = new Date(ts)
  return `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`
}

// Number of days this week the kid hit the quest-per-day minimum
export function daysHitThisWeek(kidId, subs) {
  const start = weekStart(Date.now())
  const relevant = subs.filter(
    (s) => s.kidId === kidId && s.status === 'resolved' && s.finalPoints > 0 && (s.turnedInTs ?? s.ts) >= start
  )
  const perDay = {}
  for (const s of relevant) {
    const k = dayKey(s.turnedInTs ?? s.ts)
    perDay[k] = (perDay[k] || 0) + 1
  }
  return Object.values(perDay).filter((n) => n >= QUESTS_PER_DAY).length
}

export function tierFor(daysHit, tiers) {
  return tiers.find((t) => daysHit >= t.minDays) || tiers.at(-1)
}

export function balanceFor(kidId, subs) {
  return subs
    .filter((s) => s.kidId === kidId && s.status === 'resolved' && !s.cashedOut)
    .reduce((sum, s) => sum + s.finalPoints, 0)
}

export function pendingFor(kidId, subs) {
  return subs.filter((s) => s.kidId === kidId && s.status === 'pending')
}

export function availableAt(kidId, chore, subs) {
  const relevant = subs.filter((s) => s.kidId === kidId && s.choreId === chore.id && s.status !== 'cashout')
  if (!relevant.length) return 0
  return Math.max(...relevant.map((s) => s.ts)) + chore.cooldownDays * DAY_MS
}

export { DAY_MS }
