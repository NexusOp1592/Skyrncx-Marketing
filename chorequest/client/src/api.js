const BASE = import.meta.env.VITE_API_BASE || '/api'

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body.error || `Request failed: ${res.status}`)
    err.status = res.status
    err.body = body
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  getState: () => request('/state'),
  setParentPin: (pin) => request('/parent-pin', { method: 'POST', body: JSON.stringify({ pin }) }),
  saveContacts: (contacts) => request('/contacts', { method: 'POST', body: JSON.stringify(contacts) }),
  renameKid: (id, name) => request(`/kids/${id}/rename`, { method: 'POST', body: JSON.stringify({ name }) }),
  setKidPin: (id, pin) => request(`/kids/${id}/pin`, { method: 'POST', body: JSON.stringify({ pin }) }),
  saveTiers: (tiers) => request('/tiers', { method: 'POST', body: JSON.stringify({ tiers }) }),
  addChore: (chore) => request('/chores', { method: 'POST', body: JSON.stringify(chore) }),
  updateChore: (id, patch) => request(`/chores/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  removeChore: (id) => request(`/chores/${id}`, { method: 'DELETE' }),
  turnIn: (kidId, choreId) => request('/turn-in', { method: 'POST', body: JSON.stringify({ kidId, choreId }) }),
  resolveSub: (id, quality) => request(`/subs/${id}/resolve`, { method: 'POST', body: JSON.stringify({ quality }) }),
  cashOut: (kidId) => request('/cash-out', { method: 'POST', body: JSON.stringify({ kidId }) }),
}
