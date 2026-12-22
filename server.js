/* ============================================================
   ArogyaMumbai — Express + SQLite Backend Server
   Persists users, login sessions, family members, saved
   hospitals, and appointment tokens in arogyamumbai.db
   ============================================================ */

const express = require('express');
const crypto = require('node:crypto');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 4173;
const ADMIN_KEY = process.env.ADMIN_KEY || (process.env.NODE_ENV === 'production' ? '' : 'admin123');
if (!ADMIN_KEY) {
  throw new Error('ADMIN_KEY must be configured when NODE_ENV is production.');
}
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'arogyamumbai.db');

const app = express();
app.use(express.json());

// Initialize SQLite database
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    abha_id TEXT,
    ration_card TEXT DEFAULT 'General',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS family_members (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    relation TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    last_seen TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS appointments (
    pnr TEXT PRIMARY KEY,
    user_id TEXT,
    hosp_id TEXT NOT NULL,
    hosp_code TEXT NOT NULL,
    hosp_name TEXT NOT NULL,
    station_text TEXT NOT NULL,
    proc_id TEXT NOT NULL,
    proc_name TEXT NOT NULL,
    doctor TEXT NOT NULL,
    room TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    patient_age INTEGER NOT NULL,
    patient_gender TEXT NOT NULL,
    date_key TEXT NOT NULL,
    date_label TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    fee INTEGER NOT NULL,
    paid_label TEXT NOT NULL,
    quota TEXT NOT NULL,
    status TEXT NOT NULL,
    queue_pos INTEGER NOT NULL,
    est_wait_mins INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS saved_hospitals (
    user_id TEXT NOT NULL,
    hosp_id TEXT NOT NULL,
    PRIMARY KEY (user_id, hosp_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(key, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function seedDatabase() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) return;

  const now = new Date().toISOString();
  const demoId = 'u_demo';

  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, abha_id, ration_card, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    demoId,
    'Ananya Patil',
    'ananya.patil@example.com',
    '9820123456',
    hashPassword('demo'),
    '91-4820-7315-6621',
    'Orange (MH-MJPJAY)',
    now
  );

  const insertFam = db.prepare(`
    INSERT INTO family_members (id, user_id, name, age, gender, relation)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertFam.run('f1', demoId, 'Ananya Patil', 31, 'F', 'Self');
  insertFam.run('f2', demoId, 'Prakash Patil', 64, 'M', 'Father');
  insertFam.run('f3', demoId, 'Sunita Patil', 59, 'F', 'Mother');

  const insertSaved = db.prepare('INSERT OR IGNORE INTO saved_hospitals (user_id, hosp_id) VALUES (?, ?)');
  insertSaved.run(demoId, 'kem');
  insertSaved.run(demoId, 'tmh');

  const today = new Date();
  const dateKey = today.toISOString().slice(0, 10);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateLabel = `${weekdays[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

  db.prepare(`
    INSERT INTO appointments (
      pnr, user_id, hosp_id, hosp_code, hosp_name, station_text,
      proc_id, proc_name, doctor, room, patient_name, patient_age, patient_gender,
      date_key, date_label, time_slot, fee, paid_label, quota, status,
      queue_pos, est_wait_mins, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'MUM-KEM-48291',
    demoId,
    'kem',
    'KEM',
    'KEM Hospital (Seth G.S. Medical College)',
    'Parel (PR) · 0.5 km',
    'gen-opd',
    'General OPD / Fever Consultation',
    'Dr. Ramesh Kulkarni',
    'OPD 104 · Ground',
    'Prakash Patil',
    64,
    'M',
    dateKey,
    dateLabel,
    '10:15 AM',
    20,
    '₹20 (Pay at Counter)',
    'BMC',
    'CONFIRMED',
    7,
    28,
    now
  );
}

seedDatabase();

function getUserPayload(userRow) {
  if (!userRow) return null;
  const family = db.prepare('SELECT id, name, age, gender, relation FROM family_members WHERE user_id = ?').all(userRow.id);
  const saved = db.prepare('SELECT hosp_id FROM saved_hospitals WHERE user_id = ?').all(userRow.id).map(r => r.hosp_id);
  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    phone: userRow.phone,
    abhaId: userRow.abha_id,
    rationCard: userRow.ration_card,
    createdAt: userRow.created_at,
    family,
    savedIds: saved
  };
}

function getAuthSession(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;

  const sess = db.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1').get(token);
  if (!sess) return null;

  const now = new Date().toISOString();
  db.prepare('UPDATE sessions SET last_seen = ? WHERE token = ?').run(now, token);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(sess.user_id);
  if (!user) return null;
  return { token, user };
}

function createSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  const now = new Date().toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, is_active, created_at, last_seen) VALUES (?, ?, 1, ?, ?)').run(token, userId, now, now);
  return token;
}

function formatAppointmentRow(r) {
  return {
    pnr: r.pnr,
    userId: r.user_id,
    hospId: r.hosp_id,
    hospCode: r.hosp_code,
    hospName: r.hosp_name,
    stationText: r.station_text,
    procId: r.proc_id,
    procName: r.proc_name,
    doctor: r.doctor,
    room: r.room,
    patientName: r.patient_name,
    patientAge: r.patient_age,
    patientGender: r.patient_gender,
    dateKey: r.date_key,
    dateLabel: r.date_label,
    timeSlot: r.time_slot,
    fee: r.fee,
    paidLabel: r.paid_label,
    quota: r.quota,
    status: r.status,
    queuePos: r.queue_pos,
    estWaitMins: r.est_wait_mins,
    createdAt: r.created_at
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  const usersCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const activeSessions = db.prepare('SELECT COUNT(*) AS c FROM sessions WHERE is_active = 1').get().c;
  const appointmentsCount = db.prepare('SELECT COUNT(*) AS c FROM appointments').get().c;
  res.json({
    ok: true,
    database: 'SQLite (arogyamumbai.db)',
    counts: { usersCount, activeSessions, appointmentsCount }
  });
});

// Auth routes
app.post('/api/auth/signup', (req, res) => {
  const { name, email, phone, password, rationCard, abhaId } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const userId = 'u_' + Date.now();
  const now = new Date().toISOString();
  const finalAbha = abhaId && String(abhaId).trim()
    ? String(abhaId).trim()
    : `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`;

  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, abha_id, ration_card, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, String(name).trim(), cleanEmail, String(phone || '').trim(), hashPassword(password), finalAbha, rationCard || 'General', now);

  db.prepare('INSERT INTO family_members (id, user_id, name, age, gender, relation) VALUES (?, ?, ?, ?, ?, ?)').run(
    'f_' + Date.now(), userId, String(name).trim(), 30, 'O', 'Self'
  );

  const token = createSession(userId);
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  res.status(201).json({ token, user: getUserPayload(userRow) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(String(email).trim().toLowerCase());
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = createSession(userRow.id);
  res.json({ token, user: getUserPayload(userRow) });
});

app.post('/api/auth/demo', (_req, res) => {
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get('u_demo') || db.prepare('SELECT * FROM users LIMIT 1').get();
  if (!userRow) return res.status(404).json({ error: 'Demo user not found.' });
  const token = createSession(userRow.id);
  res.json({ token, user: getUserPayload(userRow) });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) {
    db.prepare('UPDATE sessions SET is_active = 0 WHERE token = ?').run(token);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const session = getAuthSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated.' });
  res.json({ user: getUserPayload(session.user) });
});

// Family Master List
app.post('/api/family', (req, res) => {
  const session = getAuthSession(req);
  if (!session) return res.status(401).json({ error: 'Sign in required.' });
  const { name, age, gender, relation } = req.body || {};
  if (!name || age == null || !gender || !relation) {
    return res.status(400).json({ error: 'All family member fields are required.' });
  }
  const id = 'f_' + Date.now();
  db.prepare('INSERT INTO family_members (id, user_id, name, age, gender, relation) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, session.user.id, String(name).trim(), Number(age), String(gender), String(relation).trim()
  );
  res.status(201).json({ user: getUserPayload(session.user) });
});

app.delete('/api/family/:id', (req, res) => {
  const session = getAuthSession(req);
  if (!session) return res.status(401).json({ error: 'Sign in required.' });
  db.prepare('DELETE FROM family_members WHERE id = ? AND user_id = ?').run(req.params.id, session.user.id);
  res.json({ user: getUserPayload(session.user) });
});

// Saved hospitals
app.post('/api/saved/toggle', (req, res) => {
  const session = getAuthSession(req);
  if (!session) return res.status(401).json({ error: 'Sign in required.' });
  const { hospId } = req.body || {};
  if (!hospId) return res.status(400).json({ error: 'hospId required.' });
  const exists = db.prepare('SELECT 1 FROM saved_hospitals WHERE user_id = ? AND hosp_id = ?').get(session.user.id, hospId);
  if (exists) {
    db.prepare('DELETE FROM saved_hospitals WHERE user_id = ? AND hosp_id = ?').run(session.user.id, hospId);
  } else {
    db.prepare('INSERT INTO saved_hospitals (user_id, hosp_id) VALUES (?, ?)').run(session.user.id, hospId);
  }
  const savedIds = db.prepare('SELECT hosp_id FROM saved_hospitals WHERE user_id = ?').all(session.user.id).map(r => r.hosp_id);
  res.json({ savedIds });
});

// Appointments
app.get('/api/appointments', (req, res) => {
  const session = getAuthSession(req);
  if (!session) {
    return res.json({ appointments: [] });
  }
  const rows = db.prepare('SELECT * FROM appointments WHERE user_id = ? ORDER BY created_at DESC').all(session.user.id);
  res.json({ appointments: rows.map(formatAppointmentRow) });
});

app.get('/api/appointments/track/:pnr', (req, res) => {
  const row = db.prepare('SELECT * FROM appointments WHERE upper(pnr) = ?').get(String(req.params.pnr).trim().toUpperCase());
  if (!row) return res.status(404).json({ error: 'Token not found.' });
  res.json({ appointment: formatAppointmentRow(row) });
});

app.post('/api/appointments', (req, res) => {
  const session = getAuthSession(req);
  const tk = req.body;
  if (!tk || !tk.pnr || !tk.hospId || !tk.patientName) {
    return res.status(400).json({ error: 'Missing required booking fields.' });
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO appointments (
      pnr, user_id, hosp_id, hosp_code, hosp_name, station_text,
      proc_id, proc_name, doctor, room, patient_name, patient_age, patient_gender,
      date_key, date_label, time_slot, fee, paid_label, quota, status,
      queue_pos, est_wait_mins, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    tk.pnr,
    session ? session.user.id : null,
    tk.hospId,
    tk.hospCode,
    tk.hospName,
    tk.stationText,
    tk.procId,
    tk.procName,
    tk.doctor,
    tk.room,
    tk.patientName,
    Number(tk.patientAge),
    tk.patientGender,
    tk.dateKey,
    tk.dateLabel,
    tk.timeSlot,
    Number(tk.fee),
    tk.paidLabel,
    tk.quota,
    tk.status,
    Number(tk.queuePos),
    Number(tk.estWaitMins),
    now
  );
  const saved = db.prepare('SELECT * FROM appointments WHERE pnr = ?').get(tk.pnr);
  res.status(201).json({ appointment: formatAppointmentRow(saved) });
});

app.patch('/api/appointments/:pnr/cancel', (req, res) => {
  const session = getAuthSession(req);
  const pnr = String(req.params.pnr).trim().toUpperCase();
  const row = db.prepare('SELECT * FROM appointments WHERE upper(pnr) = ?').get(pnr);
  if (!row) return res.status(404).json({ error: 'Token not found.' });
  if (row.user_id && (!session || session.user.id !== row.user_id)) {
    return res.status(403).json({ error: 'Unauthorized to cancel this token.' });
  }
  db.prepare("UPDATE appointments SET status = 'CANCELLED' WHERE upper(pnr) = ?").run(pnr);
  const updated = db.prepare('SELECT * FROM appointments WHERE upper(pnr) = ?').get(pnr);
  res.json({ appointment: formatAppointmentRow(updated) });
});

// Admin / Backend Monitoring Stats
app.get('/api/admin/stats', (req, res) => {
  const key = req.get('x-admin-key') || '';
  if (key !== ADMIN_KEY) {
    return res.status(403).json({ error: 'Invalid admin passcode.' });
  }

  const users = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, u.abha_id, u.ration_card, u.created_at,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id) AS total_logins,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.is_active = 1) AS active_sessions,
      (SELECT MAX(s.last_seen) FROM sessions s WHERE s.user_id = u.id) AS last_seen,
      (SELECT COUNT(*) FROM appointments a WHERE a.user_id = u.id) AS appointment_count
    FROM users u
    ORDER BY u.created_at DESC
  `).all();

  const sessions = db.prepare(`
    SELECT s.token, s.user_id, u.name AS user_name, u.email AS user_email, s.is_active, s.created_at, s.last_seen
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    ORDER BY s.last_seen DESC
    LIMIT 50
  `).all().map(s => ({
    ...s,
    tokenPreview: s.token.slice(0, 10) + '…'
  }));

  const appointments = db.prepare(`
    SELECT a.*, u.name AS account_name, u.email AS account_email
    FROM appointments a
    LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC
  `).all();

  const totalUsers = users.length;
  const currentlyLoggedIn = users.filter(u => u.active_sessions > 0).length;
  const totalSessions = db.prepare('SELECT COUNT(*) AS c FROM sessions').get().c;
  const totalAppointments = appointments.length;
  const confirmedAppointments = appointments.filter(a => a.status === 'CONFIRMED').length;
  const cancelledAppointments = appointments.filter(a => a.status === 'CANCELLED').length;

  res.json({
    summary: {
      totalUsers,
      currentlyLoggedIn,
      totalSessions,
      totalAppointments,
      confirmedAppointments,
      cancelledAppointments
    },
    users,
    sessions,
    appointments
  });
});

// Serve static frontend files
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`ArogyaMumbai server running at http://127.0.0.1:${PORT}`);
  console.log(`SQLite database: ${DB_PATH}`);
});
