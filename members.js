// Members: who may use Get Transcript, and how long each of them uses it.
//
// 1. THE LOCK. The app opens on a sign-in screen (name + the email they joined
//    the program with). POST /api/member/verify checks the email against:
//      a) Mosh's own list here (people from other programs), then
//      b) course.99dfy.com's buyer list (POST /api/member-check there; an
//         account that is active and has an active course).
//    A passed check ties the phone's code to that name + email. Course members
//    are re-checked once a day, so a refund (course revoked) locks them out.
//
//    The SERVER lock (`gate`) is a switch on the admin page, OFF by default.
//    Turn it on once the app update with the sign-in screen is live: from then
//    an old app (or anyone without a verified code) gets 403 {gate:true} with
//    "please update the app" from every /api route that isn't exempt below.
//
// 2. THE LOG. Every /api request that carries a code is activity. Activity no
//    more than GAP apart is one session; a longer pause starts a new one. New
//    app versions also ping every minute while on screen (and "close" when
//    they leave), which makes the minutes exact. Before that, minutes come from
//    requests alone: close, but a session that is only reading counts short.
//    A session counts at least one minute.
//
// 3. THE DASHBOARD. /members/<REPLY_KEY> (same private key as the cost page),
//    built for a phone: people by name / email / code, minutes per day, every
//    session, and the hours of the day people use the app (their own time).
const express = require('express');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || '/data';
const FILE = path.join(DATA_DIR, 'members.json');
const USAGE_FILE = path.join(DATA_DIR, 'usage-log.json');
const KEY = process.env.REPLY_KEY || '';
const COURSE_URL = process.env.MEMBER_CHECK_URL || 'https://course.99dfy.com/api/member-check';
const COURSE_TOKEN = process.env.MEMBER_CHECK_TOKEN || '';

const GAP_MS = 5 * 60 * 1000;          // a pause longer than this ends a session
const KEEP_MS = 400 * 86400000;        // sessions older than this are dropped
const RECHECK_MS = 24 * 3600 * 1000;   // course members re-checked daily
const DEFAULT_TZ = 240;                // minutes east of UTC when a phone hasn't said (Abu Dhabi)

const isCode = (s) => typeof s === 'string' && /^[a-f0-9]{32}$/.test(s) && s !== '0'.repeat(32);
const cleanEmail = (s) => String(s || '').trim().toLowerCase().slice(0, 200);
const okEmail = (s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
const now = () => Date.now();

// ------------------------------------------------------------------ state --
let state = { members: {}, manual: {}, gate: false, shorts: {} };   // shorts: 5-letter join code -> device code
// usage[code] = { sessions: [{ s, e, n, x? }], ua, tz, first, last }
//   s/e = start/end ms, n = how many pings, x = closed by the app (next ping starts fresh)
let usage = {};

function load() {
  try {
    if (fs.existsSync(FILE)) {
      const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      state = { members: raw.members || {}, manual: raw.manual || {}, gate: !!raw.gate, shorts: raw.shorts || {} };
    }
    if (fs.existsSync(USAGE_FILE)) usage = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8')) || {};
    console.log(`[members] ${Object.keys(state.members).length} member(s), ${Object.keys(state.manual).length} on own list, gate ${state.gate ? 'ON' : 'off'}, ${Object.keys(usage).length} code(s) logged`);
  } catch (e) {
    console.error('[members] could not load, starting empty:', e.message);
  }
}

function writeAtomic(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(data));
  fs.renameSync(file + '.tmp', file);
}
function saveNow() {
  try {
    const cut = now() - KEEP_MS;
    for (const u of Object.values(usage)) u.sessions = (u.sessions || []).filter((x) => x.e >= cut);
    writeAtomic(FILE, state);
    writeAtomic(USAGE_FILE, usage);
  } catch (e) {
    console.error('[members] could not save:', e.message);
  }
}
let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => { saveTimer = null; saveNow(); }, 5000);
}
process.on('SIGTERM', saveNow);
load();

// --------------------------------------------------------------- activity --
function platformOf(ua) {
  ua = String(ua || '');
  if (/okhttp|Android/i.test(ua)) return 'Android';
  if (/CFNetwork|Darwin|iPhone|iPad|GetTranscript\//i.test(ua)) return /Mozilla/.test(ua) && !/GetTranscript/.test(ua) ? 'Web (iPhone)' : 'iPhone';
  if (/Mozilla/i.test(ua)) return 'Web';
  return 'Other';
}

function touch(code, { ua, tz, close } = {}) {
  const t = now();
  const u = usage[code] || (usage[code] = { sessions: [], first: t });
  u.last = t;
  if (ua) u.ua = String(ua).slice(0, 160);
  if (Number.isFinite(tz)) u.tz = Math.max(-840, Math.min(840, Math.round(tz)));
  const last = u.sessions[u.sessions.length - 1];
  if (last && !last.x && t - last.e <= GAP_MS) {
    last.e = t; last.n++;
  } else {
    u.sessions.push({ s: t, e: t, n: 1 });
  }
  if (close) u.sessions[u.sessions.length - 1].x = 1;
  save();
}

function codeFrom(req) {
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  for (const c of [req.query.code, req.query.deviceId, b.deviceId, b.code, req.get('x-gt-code')]) {
    const s = String(c || '').trim().toLowerCase();
    if (isCode(s)) return s;
  }
  return null;
}

// Not activity, and never locked: the Chrome extension's polling, other admin
// pages, other apps' callbacks, and the sign-in itself.
const EXEMPT = [
  '/api/member/', '/api/members-admin/', '/api/admin/', '/api/desktop/', '/api/pair',
  '/api/costs/', '/api/reply/', '/api/community-admin/', '/api/app-versions',
  '/api/usage',            // UOM AI Coach counts posts here
  '/api/inspiration-pic/', '/api/inspiration-editors',   // public pictures; admin key checked there
  '/api/autopilot/',       // Content Autopilot's server; AUTOPILOT_KEY checked in autopilot.js
];
const exempt = (p) => EXEMPT.some((x) => p.startsWith(x));

// Old app versions have no sign-in screen, so the lock message itself says
// how to get in: a 5-letter code made for THIS phone, typed on /join with name
// + purchase email. That unlocks the old app as it is, no update needed.
const SHORT_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no 0/O, 1/I/L
function shortFor(code) {
  for (const [k, v] of Object.entries(state.shorts)) if (v === code) return k;
  let k;
  do { k = Array.from({ length: 5 }, () => SHORT_ABC[Math.floor(Math.random() * SHORT_ABC.length)]).join(''); } while (state.shorts[k]);
  state.shorts[k] = code;
  save();
  return k;
}
const gateMsg = (code) => code
  ? `Get Transcript is now for members only. To keep using it, open pocket.99dfy.com/join in your browser and enter this code: ${shortFor(code)} with your name and the email you joined the program with. (Or update the app and sign in there.)`
  : 'Get Transcript is now for members only. Please update the app, then sign in with the email you joined the program with.';

function isMember(code) {
  return !!(code && state.members[code] && state.members[code].ok);
}

// Automatic list refreshes (Transcripts, Saved lists): not activity. (The RANT list lives on the video-processor server, not here.)
const POLLS = new Set(['/api/status', '/api/saved']);
const isPoll = (req) => req.method === 'GET' && POLLS.has(req.path.replace(/\/+$/, ''));

// Mounted before every other route (after express.json).
function middleware(req, res, next) {
  if (!req.path.startsWith('/api/') || exempt(req.path)) return next();
  // Mosh in his browser (signed in at /admin): no phone code needed for the list he edits.
  if (KEY && /^\/api\/inspiration(\/|$)/.test(req.path) && req.get('x-gt-admin') === KEY) return next();
  const code = codeFrom(req);
  if (!state.gate || isMember(code)) {
    // The automatic list refreshes don't count: Android (2.34 and older) keeps
    // refreshing these every 15-20 s even after the app is put away, which
    // logged 6 "hours" for a phone in a pocket. Everything else still counts
    // (old apps have no once-a-minute ping, so their real use shows only here).
    if (code && !isPoll(req)) touch(code, { ua: req.get('user-agent') });
    return next();
  }
  // Locked out: NOT counted as use (it used to be, which made blocked phones
  // look like they were using the app). Just remember the last try.
  if (code) { const u = usage[code] || (usage[code] = { sessions: [], first: now() }); u.blockedLast = now(); u.blockedTries = (u.blockedTries || 0) + 1; }
  const msg = gateMsg(code);
  res.status(403).json({ ok: false, gate: true, error: msg, message: msg });
}

// ------------------------------------------------------------ the check ----
async function courseCheck(email) {
  if (!COURSE_TOKEN) throw new Error('MEMBER_CHECK_TOKEN not set');
  const r = await fetch(COURSE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-member-token': COURSE_TOKEN },
    body: JSON.stringify({ email }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error('course check HTTP ' + r.status);
  return r.json();   // { ok, member, name, courses }
}

// Who is this email? → { member, source, program, courses } (throws if the course site can't answer)
async function lookup(email) {
  const m = state.manual[email];
  if (m) return { member: true, source: 'manual', program: m.program || '', courses: [] };
  const c = await courseCheck(email);
  return { member: !!c.member, source: 'course', program: '', courses: c.courses || [] };
}

// Course members: ask again once a day (in the background) so a refund locks
// them out. If the course site is down, they stay in.
function recheck(code) {
  const m = state.members[code];
  if (!m || !m.ok || m.source !== 'course' || m.checking) return;
  if (now() - (m.checkedAt || 0) < RECHECK_MS) return;
  m.checking = true;
  courseCheck(m.email)
    .then((c) => {
      m.checkedAt = now();
      if (!state.manual[m.email] && !c.member) { m.ok = false; m.lockedAt = now(); m.lockedWhy = 'no longer a buyer on course.99dfy.com'; }
      else m.courses = c.courses || m.courses;
      save();
    })
    .catch((e) => console.error('[members] recheck failed:', e.message))
    .finally(() => { delete m.checking; });
}

// Email guessing: at most 20 tries an hour per IP.
const tries = new Map();
function tooMany(ip) {
  const t = now(), list = (tries.get(ip) || []).filter((x) => t - x < 3600000);
  list.push(t); tries.set(ip, list);
  return list.length > 20;
}

const router = express.Router();
router.use(express.json());

router.post('/api/member/verify', async (req, res) => {
  const b = req.body || {};
  // From the app: deviceId. From the /join page: the 5-letter code the lock message showed.
  const join = String(b.joinCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const code = join ? state.shorts[join] || '' : String(b.deviceId || '').trim().toLowerCase();
  const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const email = cleanEmail(b.email);
  if (join && tooMany(req.ip)) return res.status(429).json({ ok: false, error: 'Too many tries. Please wait an hour and try again.' });
  if (join && !code) return res.status(400).json({ ok: false, error: "That code doesn't match. Type the 5 letters exactly as the app shows them." });
  if (!isCode(code)) return res.status(400).json({ ok: false, error: 'Please reinstall the app (no device code).' });
  if (!name) return res.status(400).json({ ok: false, error: 'Please type your name.' });
  if (!okEmail(email)) return res.status(400).json({ ok: false, error: "That email doesn't look right." });
  if (!join && tooMany(req.ip)) return res.status(429).json({ ok: false, error: 'Too many tries. Please wait an hour and try again.' });
  let who;
  try { who = await lookup(email); } catch (e) {
    console.error('[members] verify could not check:', e.message);
    return res.status(503).json({ ok: false, error: "We couldn't check right now. Please try again in a minute." });
  }
  if (!who.member) {
    return res.status(403).json({ ok: false, notMember: true,
      error: "We can't find a membership with this email. Use the email you joined the program with. Still stuck? Message us and we'll sort it out." });
  }
  const tz = Number(b.tz);
  state.members[code] = {
    ok: true, name, email, source: who.source, program: who.program, courses: who.courses,
    platform: String(b.platform || platformOf(join ? usage[code]?.ua : req.get('user-agent'))).slice(0, 30),
    via: join ? 'web join' : 'app',
    model: String(b.model || '').slice(0, 60), appVersion: String(b.appVersion || '').slice(0, 30),
    tz: Number.isFinite(tz) ? tz : undefined,
    verifiedAt: now(), checkedAt: now(),
  };
  if (join) { if (Number.isFinite(tz) && usage[code]) usage[code].tz = tz; }
  else touch(code, { ua: req.get('user-agent'), tz: Number.isFinite(tz) ? tz : undefined });
  save();
  res.json({ ok: true, member: true, name, email });
});

router.get('/api/member/status', (req, res) => {
  const code = String(req.query.deviceId || req.query.code || '').trim().toLowerCase();
  if (!isCode(code)) return res.status(400).json({ ok: false, error: 'Bad code' });
  recheck(code);
  const m = state.members[code];
  res.set('Cache-Control', 'no-store').json({
    ok: true, member: isMember(code), name: m?.name || '', email: m?.email || '', gate: state.gate,
  });
});

// Every minute while the app is on screen: { deviceId, event: open|alive|close, tz }
router.post('/api/member/ping', (req, res) => {
  const b = req.body || {};
  const code = String(b.deviceId || '').trim().toLowerCase();
  if (!isCode(code)) return res.status(400).json({ ok: false });
  const tz = Number(b.tz);
  // Only count it as use when the app is actually open to this phone. A new
  // app sitting on the sign-in screen pings too, and that used to show up as
  // minutes for people who never signed in.
  if (!state.gate || isMember(code)) touch(code, { ua: req.get('user-agent'), tz: Number.isFinite(tz) ? tz : undefined, close: b.event === 'close' });
  else if (Number.isFinite(tz) && usage[code]) usage[code].tz = tz;
  const m = state.members[code];
  if (m && Number.isFinite(tz)) m.tz = tz;
  if (m && b.appVersion) m.appVersion = String(b.appVersion).slice(0, 30);
  res.json({ ok: true, member: isMember(code) });
});

// "Sign out" in the app (also how a member removes their name/email from it).
router.post('/api/member/signout', (req, res) => {
  const code = String(req.body?.deviceId || '').trim().toLowerCase();
  if (!isCode(code)) return res.status(400).json({ ok: false });
  delete state.members[code];
  for (const [c, m] of Object.entries(state.members)) if (m.movedTo === code) delete state.members[c];
  save();
  res.json({ ok: true });
});

// A phone that connects a computer (/api/pair) uses the computer's id from then
// on. Same person, new id: the membership and the usage history go with it. The
// old id stays signed in (an old Shortcut may still use it) but is marked
// `movedTo`, so the dashboard shows one person, not two.
function carry(from, to) {
  const m = state.members[from];
  if (!m || !m.ok || from === to) return;
  if (!isMember(to)) state.members[to] = { ...m };
  delete state.members[to].movedTo;   // connected back to an id it once left
  const same = state.members[to].email === m.email;
  if (same) m.movedTo = to;
  const u = usage[from];
  if (same && u) {
    const t = usage[to] || (usage[to] = { sessions: [], first: u.first });
    t.sessions = [...t.sessions, ...u.sessions].sort((a, b) => a.s - b.s);
    t.first = Math.min(t.first || u.first, u.first);
    t.last = Math.max(t.last || 0, u.last || 0);
    if (!t.ua) t.ua = u.ua;
    if (!Number.isFinite(t.tz)) t.tz = u.tz;
    delete usage[from];
  }
  save();
}

// -------------------------------------------------------------- reports ----
function tzOf(code) {
  const m = state.members[code], u = usage[code];
  if (m && Number.isFinite(m.tz)) return m.tz;
  if (u && Number.isFinite(u.tz)) return u.tz;
  return DEFAULT_TZ;
}
// Real length, to the second (no minimum: work in this app takes seconds).
const lenOf = (x) => Math.max(0, x.e - x.s);
const dayKey = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(0, 10);
const hourOf = (ms, tz) => new Date(ms + tz * 60000).getUTCHours();
// Minutes WITH the seconds kept (1.5 = 1 min 30 s), rounded to the second.
const mins = (ms) => Math.round(ms / 1000) / 60;

function nameHint(code) {
  try { return require('./create').nameOf(code) || ''; } catch { return ''; }
}

// AI use per phone (from costs.js), split by section.
// R = the period shown: { from, to } in ms (to = end, not included), days = its length.
const inR = (x, R) => x.e >= R.from && x.s < R.to;
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
function aiUse(R) {
  try { return R.custom ? require('./costs').deviceUse(isoDay(R.from), isoDay(R.to - 1)) : require('./costs').deviceUse(R.days); } catch { return {}; }
}
const aiName = (id) => { try { return require('./costs').activityName(id); } catch { return id; } };
function aiOf(use) {
  const acts = Object.entries(use?.acts || {}).map(([id, r]) => ({ id, name: aiName(id), calls: r.calls, usd: r.usd, minutes: r.minutes }))
    .sort((a, b) => b.calls - a.calls);
  return { usd: use?.total || 0, older: use?.older || 0, calls: acts.reduce((a, x) => a + x.calls, 0), acts };
}

function summary(code, R, use) {
  const tz = tzOf(code), u = usage[code] || { sessions: [] }, m = state.members[code];
  // "Today" and days are on Mosh's Abu Dhabi calendar for everyone, so every
  // number on the page means the same day. (Hours of the day stay on each
  // person's own clock: that's what shows when they are free.)
  const today = dayKey(now(), DEFAULT_TZ);
  const recent = u.sessions.filter((x) => inR(x, R));
  const todayList = u.sessions.filter((x) => dayKey(x.s, DEFAULT_TZ) === today);
  const todayMs = todayList.reduce((a, x) => a + lenOf(x), 0);
  const recentMs = recent.reduce((a, x) => a + lenOf(x), 0);
  const activeDays = new Set(recent.map((x) => dayKey(x.s, DEFAULT_TZ))).size;
  return {
    code, short: code.slice(0, 6),
    member: isMember(code),
    name: m?.name || '', email: m?.email || '', source: m?.source || '', program: m?.program || '',
    courses: m?.courses || [], lockedWhy: m && !m.ok ? m.lockedWhy || '' : '',
    hint: m?.name ? '' : nameHint(code),
    platform: m?.platform || platformOf(u.ua), model: m?.model || '', appVersion: m?.appVersion || '',
    tz, tzKnown: !!(m && Number.isFinite(m.tz)) || Number.isFinite(u.tz),
    todayMin: mins(todayMs), todaySessions: todayList.length, periodMin: mins(recentMs), sessions: recent.length,
    avgSessionMin: recent.length ? mins(recentMs / recent.length) : 0,
    perActiveDayMin: activeDays ? mins(recentMs / activeDays) : 0, activeDays,
    lastSeen: u.last || 0, verifiedAt: m?.verifiedAt || 0,
    ai: aiOf((use || aiUse(R))[code]),
  };
}

function overview(R) {
  const codes = new Set([...Object.keys(usage), ...Object.keys(state.members)]);
  const use = aiUse(R);
  const users = [...codes].map((c) => summary(c, R, use)).filter((s) => !(state.members[s.code]?.movedTo && !s.sessions))
    .filter((s) => s.member || s.email || s.sessions > 0 || (s.lastSeen >= R.from && s.lastSeen < R.to));
  users.sort((a, b) => b.periodMin - a.periodMin || b.lastSeen - a.lastSeen);
  // Hours of the day (each person's own clock) and weekdays, in minutes.
  const hours = Array(24).fill(0), hoursPeople = Array.from({ length: 24 }, () => new Set());
  const weekdays = Array(7).fill(0);
  const lengths = { '<1': 0, '1-3': 0, '3-5': 0, '5-15': 0, '15-30': 0, '30+': 0 };
  for (const [code, u] of Object.entries(usage)) {
    const tz = tzOf(code);
    for (const x of u.sessions) {
      if (!inR(x, R)) continue;
      // spread the session's time (to the second) over the hours it covers
      hoursPeople[hourOf(x.s, tz)].add(code);
      for (let t = x.s; t < x.e;) {
        const next = Math.min(x.e, (Math.floor((t + tz * 60000) / 3600000) + 1) * 3600000 - tz * 60000);
        const h = hourOf(t, tz); hours[h] += (next - t) / 60000; hoursPeople[h].add(code);
        weekdays[new Date(t + tz * 60000).getUTCDay()] += (next - t) / 60000;
        t = next;
      }
      const l = lenOf(x) / 60000;
      lengths[l < 1 ? '<1' : l < 3 ? '1-3' : l < 5 ? '3-5' : l < 15 ? '5-15' : l < 30 ? '15-30' : '30+']++;
    }
  }
  const members = users.filter((u) => u.member);
  // AI use by section, across everyone on the list.
  const sec = {};
  let aiOlder = 0;
  for (const u of users) {
    aiOlder += u.ai.older;
    for (const a of u.ai.acts) {
      const t = (sec[a.id] ||= { id: a.id, name: a.name, calls: 0, usd: 0, minutes: 0, people: 0 });
      t.calls += a.calls; t.usd += a.usd; t.minutes += a.minutes; t.people++;
    }
  }
  return {
    ai: { sections: Object.values(sec).sort((a, b) => b.calls - a.calls), older: aiOlder,
      usd: users.reduce((a, u) => a + u.ai.usd, 0), calls: users.reduce((a, u) => a + u.ai.calls, 0) },
    gate: state.gate, days: R.days, from: R.from, to: R.to, custom: !!R.custom, now: now(),
    totals: {
      members: Object.values(state.members).filter((m) => m.ok && !m.movedTo).length,
      activeToday: users.filter((u) => u.todaySessions > 0).length,
      minutesToday: users.reduce((a, u) => a + u.todayMin, 0),
      minutesPeriod: users.reduce((a, u) => a + u.periodMin, 0),
      notSignedIn: users.filter((u) => !u.member).length,
      memberMinutesPeriod: members.reduce((a, u) => a + u.periodMin, 0),
    },
    hours, hoursPeople: hoursPeople.map((s) => s.size), weekdays, lengths,
    users,
    manual: Object.entries(state.manual).map(([email, m]) => ({ email, ...m })).sort((a, b) => b.addedAt - a.addedAt),
  };
}

function detail(code, R) {
  const tz = tzOf(code), u = usage[code] || { sessions: [] };
  const byDay = {};
  for (const x of u.sessions) {
    if (!inR(x, R)) continue;
    const d = dayKey(x.s, DEFAULT_TZ);
    (byDay[d] = byDay[d] || { date: d, minutes: 0, sessions: 0, first: x.s, last: x.e });
    byDay[d].minutes += lenOf(x) / 60000; byDay[d].sessions++;
    byDay[d].first = Math.min(byDay[d].first, x.s); byDay[d].last = Math.max(byDay[d].last, x.e);
  }
  return {
    ...summary(code, R),
    days: Object.values(byDay).map((d) => ({ ...d, minutes: Math.round(d.minutes * 60) / 60 })).sort((a, b) => (a.date < b.date ? 1 : -1)),
    list: u.sessions.filter((x) => inR(x, R)).slice(-500).reverse()
      .map((x) => ({ s: x.s, e: x.e, min: mins(lenOf(x)), pings: x.n })),
  };
}

// ------------------------------------------------------------------ admin --
const allowed = (req) => KEY && req.params.key === KEY;
const daysOf = (req) => Math.min(400, Math.max(1, Number(req.query.days) || 7));
// The period: ?days=7 (the last 7 days up to now), or ?from=2026-12-01&to=2026-12-06
// (whole days on Mosh's Abu Dhabi calendar, both days included). minDays widens
// a preset (a person's detail shows at least 30 days).
const ymd = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(Date.parse(s + 'T00:00:00Z')) ? s : '';
function rangeOf(req, minDays = 1) {
  const f = ymd(req.query.from), t = ymd(req.query.to);
  if (f && t) {
    let from = Date.parse(f + 'T00:00:00Z') - DEFAULT_TZ * 60000;
    let to = Date.parse(t + 'T00:00:00Z') - DEFAULT_TZ * 60000 + 86400000;
    if (to < from) [from, to] = [to - 86400000, from + 86400000];
    from = Math.max(from, to - 400 * 86400000);
    return { from, to, days: Math.round((to - from) / 86400000), custom: true };
  }
  const days = Math.max(minDays, daysOf(req));
  return { from: now() - days * 86400000, to: now() + 1, days };
}

router.get('/join', (_req, res) => {
  res.set('Cache-Control', 'no-cache').sendFile(path.join(__dirname, 'private', 'join.html'));
});

router.get('/members/:key', (req, res, next) => {
  if (!allowed(req)) return next();
  res.set('Cache-Control', 'no-store').sendFile(path.join(__dirname, 'private', 'members.html'));
});
router.get('/api/members-admin/:key/overview', (req, res, next) => {
  if (!allowed(req)) return next();
  res.set('Cache-Control', 'no-store').json(overview(rangeOf(req)));
});
router.get('/api/members-admin/:key/user/:code', (req, res, next) => {
  if (!allowed(req)) return next();
  if (!isCode(req.params.code)) return res.status(400).json({ ok: false });
  res.set('Cache-Control', 'no-store').json(detail(req.params.code, rangeOf(req, 30)));
});
router.post('/api/members-admin/:key/manual', (req, res, next) => {
  if (!allowed(req)) return next();
  const email = cleanEmail(req.body?.email);
  if (!okEmail(email)) return res.status(400).json({ ok: false, error: "That email doesn't look right." });
  state.manual[email] = {
    name: String(req.body?.name || '').trim().slice(0, 60),
    program: String(req.body?.program || '').trim().slice(0, 60),
    addedAt: now(),
  };
  // Anyone already locked out with this email gets back in.
  for (const m of Object.values(state.members)) if (m.email === email) { m.ok = true; delete m.lockedWhy; }
  save();
  res.json({ ok: true });
});
router.delete('/api/members-admin/:key/manual/:email', async (req, res, next) => {
  if (!allowed(req)) return next();
  const email = cleanEmail(req.params.email);
  delete state.manual[email];
  // Signed in through this list? Keep them only if they are also a buyer.
  const linked = Object.values(state.members).filter((m) => m.email === email && m.ok);
  if (linked.length) {
    let buyer = false;
    try { buyer = !!(await courseCheck(email)).member; } catch { buyer = false; }
    for (const m of linked) {
      if (buyer) { m.source = 'course'; m.checkedAt = now(); }
      else { m.ok = false; m.lockedAt = now(); m.lockedWhy = 'removed from your own list'; }
    }
  }
  save();
  res.json({ ok: true });
});
router.post('/api/members-admin/:key/gate', (req, res, next) => {
  if (!allowed(req)) return next();
  state.gate = !!req.body?.on;
  saveNow();
  console.log('[members] server lock', state.gate ? 'ON' : 'off');
  res.json({ ok: true, gate: state.gate });
});
// ------------------------------------------------------------ admin login --
// pocket.99dfy.com/admin (the "Admin" link in the sales page footer): Mosh types
// his password once, the page keeps the key on that device and shows the links
// to his private pages. Only a salted scrypt hash of the password is here; the
// password itself is in ~/.config/gettranscript-member.env (GT_ADMIN_PASSWORD).
const ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH || '3d454d7a9d255acd8d1301e87f133643:45535a7e63267eeefab33d664838c138d4f16be9a4186b394131d45d98c672cd';
const adminTries = new Map();
router.get('/admin', (_req, res) => {
  res.set('Cache-Control', 'no-store').sendFile(path.join(__dirname, 'private', 'admin.html'));
});
router.post('/api/admin/login', (req, res) => {
  const t = now(), list = (adminTries.get(req.ip) || []).filter((x) => t - x < 3600000);
  if (list.length >= 10) return res.status(429).json({ ok: false, error: 'Too many tries. Wait an hour.' });
  const pw = String(req.body?.password || '').trim().toLowerCase();
  const [salt, want] = ADMIN_HASH.split(':');
  const got = require('crypto').scryptSync(pw, salt, 32);
  if (!KEY || !require('crypto').timingSafeEqual(got, Buffer.from(want, 'hex'))) {
    list.push(t); adminTries.set(req.ip, list);
    return res.status(403).json({ ok: false, error: "That's not the password." });
  }
  res.json({ ok: true, key: KEY });
});
router.get('/api/admin/check/:key', (req, res) => res.json({ ok: !!KEY && req.params.key === KEY }));

// One-time clean-up (6 Dec 2026): before af84690 went live (6 Dec 04:48 UTC),
// old Android apps refreshing in the background were logged as hours of use.
// Those sittings are long and perfectly steady (a refresh every ~15 s ≈ 4 calls
// a minute). Remove them: before the fix, at least 60 min, 3–5 calls a minute.
// The removed sittings are copied to /data/usage-background-<time>.json first.
const BG_FIX_AT = Date.UTC(2026, 11, 6, 4, 48);
router.post('/api/members-admin/:key/fix-background', (req, res, next) => {
  if (!allowed(req)) return next();
  const gone = {};
  let n = 0, mins = 0;
  for (const [code, u] of Object.entries(usage)) {
    const keep = [];
    for (const x of u.sessions) {
      const len = (x.e - x.s) / 60000, rate = x.n / Math.max(1, len);
      if (x.e < BG_FIX_AT && len >= 60 && rate >= 3 && rate <= 5) { (gone[code] ||= []).push(x); n++; mins += len; }
      else keep.push(x);
    }
    u.sessions = keep;
  }
  if (n) { writeAtomic(path.join(DATA_DIR, `usage-background-${now()}.json`), gone); saveNow(); }
  console.log('[members] removed', n, 'background sittings,', Math.round(mins), 'min');
  res.json({ ok: true, removed: n, minutes: Math.round(mins), people: Object.keys(gone).length });
});

// Clear the usage log of phones that never signed in (no member record at all).
// Signed-in members and locked ex-members are kept. The removed entries are
// copied to /data/usage-cleared-<time>.json first, so nothing is lost for good.
router.post('/api/members-admin/:key/clear-guests', (req, res, next) => {
  if (!allowed(req)) return next();
  const gone = {};
  for (const code of Object.keys(usage)) if (!state.members[code]) gone[code] = usage[code];
  const n = Object.keys(gone).length;
  if (n) {
    writeAtomic(path.join(DATA_DIR, `usage-cleared-${now()}.json`), gone);
    for (const code of Object.keys(gone)) delete usage[code];
    saveNow();
  }
  console.log('[members] cleared', n, 'not-signed-in entr' + (n === 1 ? 'y' : 'ies'));
  res.json({ ok: true, cleared: n });
});
router.post('/api/members-admin/:key/signout/:code', (req, res, next) => {
  if (!allowed(req)) return next();
  delete state.members[req.params.code];
  save();
  res.json({ ok: true });
});

// For routes outside /api (Android share sheet): null = allowed, else the lock message.
function gateCheck(code) {
  if (!state.gate || isMember(code)) { if (code) touch(code, {}); return null; }
  return gateMsg(code);
}

module.exports = { router, middleware, isMember, gateCheck, carry };
