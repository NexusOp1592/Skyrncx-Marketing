import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "questboard.db");

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS kids (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  pin TEXT NOT NULL DEFAULT '0000',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS chores (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  points INTEGER NOT NULL,
  cooldown_days INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS subs (
  id TEXT PRIMARY KEY,
  kid_id TEXT NOT NULL,
  chore_id TEXT,
  chore_name TEXT NOT NULL,
  category TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  quality TEXT,
  final_points INTEGER NOT NULL DEFAULT 0,
  cashed_out INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL,
  turned_in_ts INTEGER,
  amount_paid INTEGER
);

CREATE TABLE IF NOT EXISTS tiers (
  key TEXT PRIMARY KEY,
  min_days INTEGER NOT NULL,
  label TEXT NOT NULL,
  desc TEXT NOT NULL,
  color TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`);

const kidCount = db.prepare("SELECT COUNT(*) AS n FROM kids").get().n;
if (kidCount === 0) {
  const insertKid = db.prepare(
    "INSERT INTO kids (id, name, color, pin, sort_order) VALUES (?, ?, ?, ?, ?)"
  );
  const seedKids = [
    ["k1", "Orion", "#4a9eff"],
    ["k2", "Scarlett", "#b57edc"],
    ["k3", "Serenity", "#ffa63d"],
  ];
  seedKids.forEach(([id, name, color], i) => insertKid.run(id, name, color, "0000", i));
}

const choreCount = db.prepare("SELECT COUNT(*) AS n FROM chores").get().n;
if (choreCount === 0) {
  const insertChore = db.prepare(
    "INSERT INTO chores (id, name, category, points, cooldown_days) VALUES (?, ?, ?, ?, ?)"
  );
  const seedChores = [
    ["c1", "Take out trash", "Indoor", 75, 1],
    ["c2", "Take out recycling", "Indoor", 60, 1],
    ["c3", "Make bed", "Personal", 50, 1],
    ["c4", "Vacuum whole house (living rm, dining rm, gameroom, hallway, stairs)", "Indoor", 450, 1],
    ["c4b", "Vacuum stairs only", "Indoor", 60, 1],
    ["c5", "Mop kitchen (tile)", "Indoor", 150, 1],
    ["c6", "Sweep kitchen (tile)", "Indoor", 80, 1],
    ["c7", "Clean upstairs bathroom (shower)", "Indoor", 400, 1],
    ["c7b", "Clean downstairs half bath", "Indoor", 200, 1],
    ["c8", "Clean windows", "Indoor", 250, 1],
    ["c9", "Do the dishes (load, unload, wipe counters)", "Kitchen", 240, 1],
    ["c11", "Laundry: wash, fold, put away", "Personal", 350, 1],
    ["c12", "Clean your room (11x11, carpet)", "Personal", 200, 1],
    ["c13", "Mow the lawn", "Outdoor", 1000, 14],
    ["c14", "Weed eat / edging", "Outdoor", 400, 14],
    ["c15", "Water plants / grass", "Outdoor", 175, 1],
    ["c16", "Wash the car", "Outdoor", 450, 1],
    ["c17", "Rake leaves", "Outdoor", 350, 1],
    ["c19", "Clean the back porch", "Outdoor", 400, 1],
    ["c18", "Feed / walk the dog", "Pet", 125, 1],
  ];
  seedChores.forEach(([id, name, category, points, cooldownDays]) =>
    insertChore.run(id, name, category, points, cooldownDays)
  );
}

const tierCount = db.prepare("SELECT COUNT(*) AS n FROM tiers").get().n;
if (tierCount === 0) {
  const insertTier = db.prepare(
    "INSERT INTO tiers (key, min_days, label, desc, color, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const seedTiers = [
    ["clean", 5, "✅ On Track", "Keep it up!", "#3ddc73"],
    ["slipping", 3, "⚠️ Slipping", "Phone taken away for 1 day.", "#e9c46a"],
    ["bad", 1, "🔴 Bad Week", "No going out. No friends over.", "#ffa63d"],
    ["zero", 0, "☠️ Zero Week", "All electronics confiscated for the weekend.", "#ff5c5c"],
  ];
  seedTiers.forEach(([key, minDays, label, desc, color], i) =>
    insertTier.run(key, minDays, label, desc, color, i)
  );
}

const defaultSettings = {
  "parent-pin": "1234",
  contacts: JSON.stringify({ dadPhone: "", momPhone: "" }),
};
const insertSetting = db.prepare(
  "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)"
);
for (const [key, value] of Object.entries(defaultSettings)) {
  insertSetting.run(key, value);
}
