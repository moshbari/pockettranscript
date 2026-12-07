// Content inspiration (7 Dec 2026): YouTube channels and social pages Mosh picks,
// shown to every member as ready-made content ideas. Like Saved, but one shared
// list, for channels/pages only.
//
// Members read it (the members lock applies, like any /api route). Only Mosh
// changes it. A signed-in EMAIL is not proof it's him (sign-in has no password),
// so changes need one of:
//   - the admin key (header x-gt-admin; the browser gets it from /admin), or
//   - a phone code he put on the "can add" list himself (with the admin key).
//
// Kept in /data/inspiration.json; pictures in /data/inspiration/<id>.jpg.
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || '/data';
const FILE = path.join(DATA_DIR, 'inspiration.json');
const PIC_DIR = path.join(DATA_DIR, 'inspiration');
const KEY = process.env.REPLY_KEY || '';
const MAX = 500;
const BOT = 'Mozilla/5.0 (compatible; facebookexternalhit/1.1; +http://www.facebook.com/externalhit_uatext.php)';

// Mosh's first list (7 Dec 2026), in his order. Used once, when there's no file yet.
const FIRST = [
  ['danmartell', 'Dan Martell'],
  ['alexhormozi', 'Alex Hormozi'],
  ['codiesanchezct', 'Codie Sanchez'],
  ['keypersonofinfluence', 'Daniel Priestley (Key Person Of Influence)'],
  ['scoreapp', 'ScoreApp'],
  ['moremozi', 'MoreMozi'],
  ['aniksingal', 'Anik Singal'],
  ['garyvee', 'GaryVee'],
  ['thekoerneroffice', 'Chris Koerner (The Koerner Office)'],
  ['ryandeissofficial', 'Ryan Deiss'],
  ['sharran', 'Sharran Srivatsaa'],
];

const SITES = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.watch)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)threads\.(net|com)$/, 'Threads'],
  [/(^|\.)linkedin\.com$/, 'LinkedIn'],
  [/(^|\.)(x|twitter)\.com$/, 'X'],
  [/(^|\.)pinterest\.[a-z.]+$/, 'Pinterest'],
  [/(^|\.)reddit\.com$/, 'Reddit'],
];

// A channel/page link, tidied (no ?si=… tracking, no /shorts or /videos tail).
// → { url, site, handle } or { error } (a video, a single post, or another site).
function tidy(raw) {
  let u;
  try { u = new URL(raw); } catch { return { error: "That doesn't look like a link." }; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile|web)\./, '');
  const site = (SITES.find(([re]) => re.test(host)) || [])[1];
  if (!site) return { error: `${host} isn't a social site. Add a YouTube channel or a social media page.` };
  let parts = u.pathname.split('/').filter(Boolean);
  try { parts = parts.map(decodeURIComponent); } catch { /* keep as they are */ }
  if (!parts.length) return { error: `That's just ${site}'s front page. Open the channel or page, then copy its link.` };
  const post = { error: `That's one ${site === 'YouTube' || site === 'TikTok' ? 'video' : 'post'}, not a channel or page. Open the channel or page, then copy its link.` };
  const join = (base, p) => base + p.map((x) => encodeURIComponent(x).replace(/%40/g, '@')).join('/');

  if (site === 'YouTube') {
    if (parts[0].startsWith('@') && parts[0].length > 1) return { site, handle: parts[0], url: join('https://www.youtube.com/', [parts[0]]) };
    if (/^(channel|c|user)$/.test(parts[0]) && parts[1]) return { site, handle: parts[0] === 'channel' ? '' : parts[1], url: join('https://www.youtube.com/', parts.slice(0, 2)) };
    return post;
  }
  if (site === 'TikTok') {
    if (!parts[0].startsWith('@')) return host === 'tiktok.com' ? post : { site, handle: '', url: u.origin + u.pathname };   // vm.tiktok.com short link
    return parts[1] === 'video' ? post : { site, handle: parts[0], url: join('https://www.tiktok.com/', [parts[0]]) };
  }
  if (site === 'Instagram') {
    if (/^(p|reel|reels|tv|stories|explore)$/.test(parts[0]) || /^(p|reel)$/.test(parts[1] || '')) return post;
    return { site, handle: '@' + parts[0], url: join('https://www.instagram.com/', [parts[0]]) };
  }
  if (site === 'Threads') return parts[1] === 'post' ? post : { site, handle: parts[0], url: join('https://www.threads.com/', [parts[0]]) };
  if (site === 'X') return parts[1] === 'status' ? post : { site, handle: '@' + parts[0], url: join('https://x.com/', [parts[0]]) };
  if (site === 'LinkedIn') {
    if (!/^(in|company|school|showcase|newsletters)$/.test(parts[0]) || !parts[1]) return post;
    return { site, handle: '', url: join('https://www.linkedin.com/', parts.slice(0, 2)) };
  }
  if (site === 'Facebook') {
    if (parts[0] === 'profile.php' && u.searchParams.get('id')) return { site, handle: '', url: 'https://www.facebook.com/profile.php?id=' + encodeURIComponent(u.searchParams.get('id')) };
    if (parts[0] === 'groups' && parts[1] && !parts[2]) return { site, handle: '', url: join('https://www.facebook.com/', parts.slice(0, 2)) };
    if (parts[0] === 'share' && !/^(p|v|r)$/.test(parts[1] || '')) return { site, handle: '', url: u.origin + u.pathname };
    if (parts[0] === 'people' && parts[2]) return { site, handle: '', url: join('https://www.facebook.com/', parts.slice(0, 3)) };
    if (/^(watch|reel|reels|share|story\.php|permalink\.php|photo|photo\.php|groups|people|profile\.php|events|marketplace)$/.test(parts[0]) || /^(posts|videos|photos|reel)$/.test(parts[1] || '') && parts[2]) return post;
    if (host === 'fb.watch') return post;
    return { site, handle: '', url: join('https://www.facebook.com/', [parts[0]]) };
  }
  return { site, handle: '', url: u.origin + u.pathname.replace(/\/+$/, '') };
}

const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const fromLink = (it) => {
  const last = it.url.startsWith('https://www.facebook.com/profile.php') ? '' : it.url.split('/').filter(Boolean).pop() || '';
  let h = it.handle || last;
  try { h = decodeURIComponent(h); } catch { /* fine */ }
  return h.replace(/^@/, '') || `${it.site} page`;
};

// help = server.js's own page readers: pageMeta(url, viaProxy), fetchVia(url, viaProxy, opts), decodeEntities(s)
module.exports = function inspiration(help) {
  let state = { items: [], editors: [] };
  let broken = false;

  function saveNow() {
    if (broken) return false;   // never write over a file we couldn't read
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(FILE + '.tmp', JSON.stringify(state));
      fs.renameSync(FILE + '.tmp', FILE);
      return true;
    } catch (e) { console.error('[inspiration] could not save:', e.message); return false; }
  }

  const make = (t, name = '') => ({
    id: crypto.randomBytes(8).toString('hex'), url: t.url, site: t.site, handle: t.handle,
    name, note: '', pic: false, named: !!name, createdAt: Date.now(),
  });

  try {
    if (fs.existsSync(FILE)) {
      const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      state = { items: raw.items || [], editors: raw.editors || [] };
    } else {
      state.items = FIRST.map(([h, name]) => make(tidy('https://www.youtube.com/@' + h), name));
      saveNow();
    }
  } catch (e) { broken = true; console.error('[inspiration] could not load:', e.message); }

  // YouTube puts a channel's name and picture ~1 MB into the page, past where
  // pageMeta stops reading.
  async function channelMeta(url, viaProxy) {
    const r = await help.fetchVia(url, viaProxy, { timeout: 20000, headers: { 'User-Agent': BOT, 'Accept-Language': 'en' } });
    if (!r || !r.ok) return null;
    const html = await r.text();
    const tag = (p) => help.decodeEntities((html.match(new RegExp(`<meta property="${p}" content="([^"]*)"`)) || [])[1] || '');
    return tag('og:title') ? { title: tag('og:title'), image: tag('og:image') } : null;
  }

  // The page's real name and picture (straight first, then through the proxy).
  // A name Mosh typed, or one from the first list, is never replaced.
  async function fill(it) {
    for (const viaProxy of [false, true]) {
      const m = await (it.site === 'YouTube' ? channelMeta : help.pageMeta)(it.url, viaProxy).catch(() => null);
      if (!m) continue;
      const name = squash(m.title)
        .replace(/\s*\(@[^)]*\).*$/, '')                                       // Jane (@jane) • Instagram photos…
        .replace(/\s*[|•·-]\s*(YouTube|Facebook|Instagram|LinkedIn|Threads|TikTok|X|Pinterest)\b.*$/i, '')
        .replace(/ on (TikTok|Instagram|Threads)$/i, '')
        .slice(0, 100);
      const wall = !name || /^(youtube|tiktok|instagram|facebook|linkedin|threads|x|before you continue.*|.*log ?in.*|.*sign up.*|error.*)$/i.test(name);
      if (!wall && !it.named) it.name = name;
      if (!wall && m.image && !it.pic) await keepPic(it, m.image);
      if (!wall && it.pic) break;
    }
    if (!it.name) it.name = fromLink(it);
    it.filled = true;
    // Deleted while we were reading it: don't leave its picture behind.
    if (!state.items.includes(it)) return dropPic(it);
    saveNow();
  }

  async function keepPic(it, imageUrl) {
    for (const viaProxy of [false, true]) {
      try {
        const r = await help.fetchVia(imageUrl, viaProxy, { timeout: 12000 });
        if (!r || !r.ok || !/^image\/(jpeg|png|webp)/.test(r.headers.get('content-type') || '')) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 500 || buf.length > 3e6) continue;
        fs.mkdirSync(PIC_DIR, { recursive: true });
        fs.writeFileSync(path.join(PIC_DIR, `${it.id}.jpg`), buf);
        it.pic = true;
        return;
      } catch { /* try the next way */ }
    }
  }
  const dropPic = (it) => fs.rm(path.join(PIC_DIR, `${it.id}.jpg`), { force: true }, () => {});

  // One at a time, so a pasted batch doesn't hit YouTube all at once.
  let queue = Promise.resolve();
  const later = (it) => { queue = queue.then(() => fill(it)).catch((e) => console.error('[inspiration]', e.message)); };
  setTimeout(() => state.items.filter((it) => !it.filled || !it.pic).forEach(later), 5000).unref();

  const codeOf = (req) => String(req.query.code || req.query.deviceId || '').trim().toLowerCase();
  const isAdmin = (req) => !!KEY && req.get('x-gt-admin') === KEY;
  const canEdit = (req) => isAdmin(req) || state.editors.includes(codeOf(req));
  const show = (it) => ({
    id: it.id, url: it.url, name: it.name || fromLink(it), handle: it.handle, site: it.site, note: it.note,
    // What people read next to the name: youtube.com/@danmartell
    link: it.url.replace(/^https?:\/\/(www\.)?/, ''),
    // YouTube: straight to the short videos, the easiest ones to turn into a post.
    shorts: it.site === 'YouTube' ? it.url + '/shorts' : '',
    pic: it.pic ? `/api/inspiration-pic/${it.id}` : '',
    reading: !it.filled && !it.named, createdAt: it.createdAt,
  });
  const onlyMosh = (req, res, next) => (canEdit(req) ? next() : res.status(403).json({ ok: false, error: 'Only Mosh can change this list.' }));
  const find = (req) => state.items.find((it) => it.id === req.params.id);
  const gone = (res) => res.status(404).json({ ok: false, error: "That one isn't on the list any more." });
  const notKept = (res) => res.status(500).json({ ok: false, error: "That couldn't be saved on the server. Please try again." });

  const router = express.Router();

  router.get('/inspiration', (_req, res) => {
    res.set('Cache-Control', 'no-cache').sendFile(path.join(__dirname, 'public', 'inspiration.html'));
  });

  router.get('/api/inspiration', (req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true, canEdit: canEdit(req), items: state.items.map(show) });
  });

  // Public profile pictures, so a plain <img> works (no code in the address).
  router.get('/api/inspiration-pic/:id', (req, res) => {
    const it = find(req);
    if (!it || !it.pic) return res.status(404).end();
    res.set('Cache-Control', 'public, max-age=86400').set('X-Content-Type-Options', 'nosniff').type('jpg');
    res.sendFile(path.join(PIC_DIR, `${it.id}.jpg`), (err) => { if (err && !res.headersSent) res.status(404).end(); });
  });

  // { text }: one link, or a whole pasted chat with many links in it.
  router.post('/api/inspiration', onlyMosh, (req, res) => {
    const text = String(req.body?.text || '').slice(0, 50000);
    let links = text.match(/https?:\/\/[^\s<>"']+/g) || [];
    // "youtube.com/@name" typed without https://
    if (!links.length && /^[\w.-]+\.[a-z]{2,}\/\S+$/i.test(text.trim())) links = ['https://' + text.trim()];
    if (!links.length) return res.status(400).json({ ok: false, error: "I didn't find a link in that. Copy the channel's or page's link and paste it here." });
    const added = [], already = [], skipped = [];
    for (const raw of links) {
      const t = tidy(raw.replace(/[),.;\]]+$/, ''));
      if (t.error) { skipped.push({ link: raw.slice(0, 200), error: t.error }); continue; }
      const same = state.items.find((it) => it.url.toLowerCase() === t.url.toLowerCase());
      if (same) { if (!added.includes(same) && !already.includes(same)) already.push(same); continue; }
      if (state.items.length >= MAX) { skipped.push({ link: raw.slice(0, 200), error: `The list is full (${MAX}).` }); continue; }
      const it = make(t);
      // New ones on top, a pasted batch in the order it was pasted.
      state.items.splice(added.length, 0, it);
      added.push(it);
    }
    if (!added.length && !already.length) return res.status(400).json({ ok: false, error: skipped[0].error, skipped });
    if (added.length && !saveNow()) { state.items = state.items.filter((it) => !added.includes(it)); return notKept(res); }
    added.forEach(later);
    res.json({ ok: true, added: added.map(show), already: already.map(show), skipped });
  });

  // { name?, note? }
  router.patch('/api/inspiration/:id', onlyMosh, (req, res) => {
    const it = find(req);
    if (!it) return gone(res);
    if (typeof req.body?.name === 'string' && squash(req.body.name)) { it.name = squash(req.body.name).slice(0, 100); it.named = true; }
    if (typeof req.body?.note === 'string') it.note = req.body.note.trim().slice(0, 500);
    if (!saveNow()) return notKept(res);
    res.json({ ok: true, item: show(it) });
  });

  router.delete('/api/inspiration/:id', onlyMosh, (req, res) => {
    const it = find(req);
    if (!it) return gone(res);
    state.items = state.items.filter((x) => x !== it);
    if (!saveNow()) return notKept(res);
    dropPic(it);
    res.json({ ok: true });
  });

  // Which phones can add from the app. Admin key only: a phone can't let others in.
  router.post('/api/inspiration-editors', (req, res) => {
    if (!isAdmin(req)) return res.status(403).json({ ok: false, error: 'Only Mosh can do that.' });
    const code = String(req.body?.code || '').replace(/\s/g, '').toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(code) || code === '0'.repeat(32)) return res.status(400).json({ ok: false, error: "That isn't a whole code. It's 32 letters and numbers (app ▸ Settings ▸ Your code)." });
    state.editors = state.editors.filter((c) => c !== code);
    if (req.body?.on !== false) state.editors.push(code);
    if (!saveNow()) return notKept(res);
    res.json({ ok: true, phones: state.editors.length });
  });

  return router;
};
module.exports.tidy = tidy;
