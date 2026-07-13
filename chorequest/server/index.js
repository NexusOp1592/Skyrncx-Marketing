import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DAY_MS = 86400000;
const QUESTS_PER_DAY = 3; // pn — minimum approved quests to "hit" a day

// Fixed grading options for a turned-in chore (not user editable)
const QUALITY_OPTIONS = [
  { key: "full", label: "Great job", mult: 1, tone: "#3ddc73" },
  { key: "okay", label: "Decent", mult: 0.7, tone: "#4a9eff" },
  { key: "half", label: "Half-assed", mult: 0.4, tone: "#ffa63d" },
  { key: "none", label: "No credit", mult: 0, tone: "#8ea28d" },
  { key: "penalty", label: "Reject + penalty (-25)", mult: 0, tone: "#ff5c5c" },
];

const CATEGORIES = ["Indoor", "Outdoor", "Kitchen", "Personal", "Pet"];

const genId = () => crypto.randomBytes(6).toString("hex");

// ---------- row <-> API shape mappers ----------
const kidOut = (r) => ({ id: r.id, name: r.name, color: r.color, pin: r.pin });
const choreOut = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  points: r.points,
  cooldownDays: r.cooldown_days,
});
const subOut = (r) => ({
  id: r.id,
  kidId: r.kid_id,
  choreId: r.chore_id,
  choreName: r.chore_name,
  category: r.category,
  points: r.points,
  status: r.status,
  quality: r.quality,
  finalPoints: r.final_points,
  cashedOut: !!r.cashed_out,
  ts: r.ts,
  turnedInTs: r.turned_in_ts,
  amountPaid: r.amount_paid ?? undefined,
});
const tierOut = (r) => ({
  key: r.key,
  minDays: r.min_days,
  label: r.label,
  desc: r.desc,
  color: r.color,
});

function getKids() {
  return db.prepare("SELECT * FROM kids ORDER BY sort_order").all().map(kidOut);
}
function getChores() {
  return db.prepare("SELECT * FROM chores ORDER BY rowid").all().map(choreOut);
}
function getSubs() {
  return db.prepare("SELECT * FROM subs ORDER BY ts").all().map(subOut);
}
function getTiers() {
  return db.prepare("SELECT * FROM tiers ORDER BY sort_order").all().map(tierOut);
}
function getSetting(key, fallback) {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row ? row.value : fallback;
}
function getContacts() {
  return JSON.parse(getSetting("contacts", '{"dadPhone":"","momPhone":""}'));
}

// ---------- derived/business logic ----------
function weekStart(now) {
  const t = new Date(now);
  const shift = t.getDay() === 0 ? -6 : 1 - t.getDay();
  t.setDate(t.getDate() + shift);
  t.setHours(0, 0, 0, 0);
  return t.getTime();
}
function dayKey(ts) {
  const t = new Date(ts);
  return `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`;
}
// Count of days this week the kid hit the quest-per-day minimum
function daysHitThisWeek(kidId, subs) {
  const start = weekStart(Date.now());
  const relevant = subs.filter(
    (s) => s.kidId === kidId && s.status === "resolved" && s.finalPoints > 0 && (s.turnedInTs ?? s.ts) >= start
  );
  const perDay = {};
  for (const s of relevant) {
    const k = dayKey(s.turnedInTs ?? s.ts);
    perDay[k] = (perDay[k] || 0) + 1;
  }
  return Object.values(perDay).filter((n) => n >= QUESTS_PER_DAY).length;
}
function tierFor(daysHit, tiers) {
  return tiers.find((t) => daysHit >= t.minDays) || tiers[tiers.length - 1];
}
function balanceFor(kidId, subs) {
  return subs
    .filter((s) => s.kidId === kidId && s.status === "resolved" && !s.cashedOut)
    .reduce((sum, s) => sum + s.finalPoints, 0);
}
function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// Chores reset at midnight on the Nth calendar day after they were turned in,
// not N*24 rolling hours from the exact timestamp.
function nextAvailableAt(turnedInTs, cooldownDays) {
  return startOfDay(turnedInTs) + cooldownDays * DAY_MS;
}

// Personal-category chores are tracked per kid (own bed/room/laundry). Every
// other category is a shared household task: whichever kid claims it first
// locks it for everyone else until it resets, so nobody gets paid twice.
function choreLock(kidId, chore, subs) {
  const scoped = subs.filter(
    (s) =>
      s.choreId === chore.id &&
      s.status !== "cashout" &&
      (chore.category === "Personal" ? s.kidId === kidId : true)
  );

  const pending = scoped.find((s) => s.status === "pending");
  if (pending) return { type: "pending", kidId: pending.kidId };

  const resolved = scoped.filter((s) => s.status === "resolved");
  if (!resolved.length) return null;
  const latest = resolved.reduce((a, b) =>
    (b.turnedInTs ?? b.ts) > (a.turnedInTs ?? a.ts) ? b : a
  );
  const availableAt = nextAvailableAt(latest.turnedInTs ?? latest.ts, chore.cooldownDays);
  if (availableAt <= Date.now()) return null;
  return { type: "cooldown", kidId: latest.kidId, availableAt };
}

function fullState() {
  const kids = getKids();
  const chores = getChores();
  const subs = getSubs();
  const tiers = getTiers();
  return {
    kids,
    chores,
    subs,
    contacts: getContacts(),
    pin: getSetting("parent-pin", "1234"),
    tiers,
    qualityOptions: QUALITY_OPTIONS,
    categories: CATEGORIES,
    derived: {
      balances: Object.fromEntries(kids.map((k) => [k.id, balanceFor(k.id, subs)])),
      daysHit: Object.fromEntries(kids.map((k) => [k.id, daysHitThisWeek(k.id, subs)])),
    },
  };
}

// ---------- routes ----------
app.get("/api/state", (req, res) => {
  res.json(fullState());
});

app.post("/api/parent-pin", (req, res) => {
  const { pin } = req.body;
  if (typeof pin !== "string" || !pin) return res.status(400).json({ error: "pin required" });
  db.prepare("INSERT INTO settings (key, value) VALUES ('parent-pin', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(pin);
  res.json({ pin });
});

app.post("/api/contacts", (req, res) => {
  const { dadPhone = "", momPhone = "" } = req.body || {};
  const value = JSON.stringify({ dadPhone, momPhone });
  db.prepare("INSERT INTO settings (key, value) VALUES ('contacts', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(value);
  res.json({ dadPhone, momPhone });
});

app.post("/api/kids/:id/rename", (req, res) => {
  const { name } = req.body;
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ error: "name required" });
  const result = db.prepare("UPDATE kids SET name = ? WHERE id = ?").run(name.trim(), req.params.id);
  if (!result.changes) return res.status(404).json({ error: "kid not found" });
  res.json(kidOut(db.prepare("SELECT * FROM kids WHERE id = ?").get(req.params.id)));
});

app.post("/api/kids/:id/pin", (req, res) => {
  const { pin } = req.body;
  if (typeof pin !== "string" || !pin) return res.status(400).json({ error: "pin required" });
  const result = db.prepare("UPDATE kids SET pin = ? WHERE id = ?").run(pin, req.params.id);
  if (!result.changes) return res.status(404).json({ error: "kid not found" });
  res.json(kidOut(db.prepare("SELECT * FROM kids WHERE id = ?").get(req.params.id)));
});

app.post("/api/tiers", (req, res) => {
  const { tiers } = req.body; // [{ key, desc }]
  if (!Array.isArray(tiers)) return res.status(400).json({ error: "tiers array required" });
  const update = db.prepare("UPDATE tiers SET desc = ? WHERE key = ?");
  const tx = db.transaction((list) => {
    for (const t of list) update.run(t.desc ?? "", t.key);
  });
  tx(tiers);
  res.json(getTiers());
});

app.post("/api/chores", (req, res) => {
  const { name, category, points, cooldownDays = 1 } = req.body;
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ error: "name required" });
  if (!CATEGORIES.includes(category)) return res.status(400).json({ error: "invalid category" });
  const id = genId();
  db.prepare(
    "INSERT INTO chores (id, name, category, points, cooldown_days) VALUES (?, ?, ?, ?, ?)"
  ).run(id, name.trim(), category, Number(points) || 25, Math.max(1, Number(cooldownDays) || 1));
  res.status(201).json(choreOut(db.prepare("SELECT * FROM chores WHERE id = ?").get(id)));
});

app.patch("/api/chores/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM chores WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "chore not found" });
  const name = req.body.name ?? existing.name;
  const category = req.body.category ?? existing.category;
  const points = req.body.points != null ? Number(req.body.points) : existing.points;
  const cooldownDays = req.body.cooldownDays != null ? Math.max(1, Number(req.body.cooldownDays)) : existing.cooldown_days;
  db.prepare(
    "UPDATE chores SET name = ?, category = ?, points = ?, cooldown_days = ? WHERE id = ?"
  ).run(name, category, points, cooldownDays, req.params.id);
  res.json(choreOut(db.prepare("SELECT * FROM chores WHERE id = ?").get(req.params.id)));
});

app.delete("/api/chores/:id", (req, res) => {
  db.prepare("DELETE FROM chores WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

app.post("/api/turn-in", (req, res) => {
  const { kidId, choreId } = req.body;
  const kid = db.prepare("SELECT * FROM kids WHERE id = ?").get(kidId);
  const chore = db.prepare("SELECT * FROM chores WHERE id = ?").get(choreId);
  if (!kid || !chore) return res.status(404).json({ error: "kid or chore not found" });

  const subs = getSubs();
  const lock = choreLock(kidId, choreOut(chore), subs);
  if (lock) {
    return res.status(409).json({ error: lock.type === "pending" ? "already pending" : "on cooldown", ...lock });
  }

  const now = Date.now();
  const id = genId();
  db.prepare(
    `INSERT INTO subs (id, kid_id, chore_id, chore_name, category, points, status, quality, final_points, cashed_out, ts, turned_in_ts)
     VALUES (?, ?, ?, ?, ?, ?, 'pending', NULL, 0, 0, ?, ?)`
  ).run(id, kidId, choreId, chore.name, chore.category, chore.points, now, now);

  res.status(201).json({
    sub: subOut(db.prepare("SELECT * FROM subs WHERE id = ?").get(id)),
    notify: { kidName: kid.name, choreName: chore.name, points: chore.points },
  });
});

app.post("/api/subs/:id/resolve", (req, res) => {
  const { quality } = req.body;
  const option = QUALITY_OPTIONS.find((q) => q.key === quality);
  if (!option) return res.status(400).json({ error: "invalid quality" });
  const sub = db.prepare("SELECT * FROM subs WHERE id = ?").get(req.params.id);
  if (!sub || sub.status !== "pending") return res.status(404).json({ error: "pending submission not found" });

  const finalPoints = quality === "penalty" ? -25 : Math.round(sub.points * option.mult);
  db.prepare("UPDATE subs SET status = 'resolved', quality = ?, final_points = ? WHERE id = ?").run(
    quality,
    finalPoints,
    req.params.id
  );
  res.json(subOut(db.prepare("SELECT * FROM subs WHERE id = ?").get(req.params.id)));
});

app.post("/api/cash-out", (req, res) => {
  const { kidId } = req.body;
  const kid = db.prepare("SELECT * FROM kids WHERE id = ?").get(kidId);
  if (!kid) return res.status(404).json({ error: "kid not found" });

  const subs = getSubs();
  const amount = balanceFor(kidId, subs);
  if (amount <= 0) return res.status(400).json({ error: "nothing to cash out" });

  const tx = db.transaction(() => {
    db.prepare(
      "UPDATE subs SET cashed_out = 1 WHERE kid_id = ? AND status = 'resolved' AND cashed_out = 0"
    ).run(kidId);
    const id = genId();
    const now = Date.now();
    db.prepare(
      `INSERT INTO subs (id, kid_id, chore_id, chore_name, category, points, status, quality, final_points, cashed_out, ts, turned_in_ts, amount_paid)
       VALUES (?, ?, NULL, 'Cash out', 'Cashout', 0, 'cashout', NULL, ?, 1, ?, ?, ?)`
    ).run(id, kidId, -amount, now, now, amount);
  });
  tx();

  res.json({ amountPaid: amount, subs: getSubs() });
});

app.listen(PORT, () => {
  console.log(`Quest Board API listening on http://localhost:${PORT}`);
});
