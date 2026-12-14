// Content Autopilot's door into Get Transcript (autopilot.99dfy.com, its own
// server on Hetzner). Autopilot needs transcripts and channel video lists from
// Mosh's OWN Mac + Chrome — never the proxy transcriber — and this server
// already holds the live long-poll line to his YT Transcript Scraper extension.
// So Autopilot queues jobs here for that one device, and reads the results back.
//
//   POST /api/autopilot/jobs       {kind:'video', videoId} | {kind:'list', listId}
//   GET  /api/autopilot/jobs/:id   -> {job:{status, plain, title, error, videos}}
//   GET  /api/autopilot/status     -> {mac:{online, lastSeen}}
//   GET  /api/autopilot/channels   -> the Content inspiration list
//   GET  /api/autopilot/prompts    -> the live 🧵 Thread prompts (English, Bangla)
//
// Locked by AUTOPILOT_KEY (header x-autopilot-key). AUTOPILOT_DEVICE is the
// extension deviceId of Mosh's Mac; jobs only ever go to that device.
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

module.exports = function autopilot(h) {
  // h: { getDevice, wakeWaiters, save, now, ONLINE_MS, DATA_DIR, prompts }
  const router = express.Router();
  const KEY = process.env.AUTOPILOT_KEY || '';
  const DEVICE = process.env.AUTOPILOT_DEVICE || '';

  router.use('/api/autopilot', (req, res, next) => {
    const got = Buffer.from(String(req.get('x-autopilot-key') || ''));
    const want = Buffer.from(KEY);
    if (!KEY || got.length !== want.length || !crypto.timingSafeEqual(got, want)) {
      return res.status(401).json({ ok: false, error: 'Not allowed.' });
    }
    if (!/^[a-f0-9]{32}$/.test(DEVICE)) return res.status(500).json({ ok: false, error: 'AUTOPILOT_DEVICE is not set.' });
    next();
  });

  router.post('/api/autopilot/jobs', (req, res) => {
    const { kind, videoId, listId } = req.body || {};
    const d = h.getDevice(DEVICE);
    const id = crypto.randomBytes(8).toString('hex');
    let job;
    if (kind === 'video' && /^[A-Za-z0-9_-]{11}$/.test(videoId || '')) {
      job = { id, kind: 'video', videoId, url: `https://www.youtube.com/watch?v=${videoId}` };
    } else if (kind === 'list' && /^(UU|UULF|PL)[A-Za-z0-9_-]{10,}$/.test(listId || '')) {
      job = { id, kind: 'list', listId, url: `https://www.youtube.com/playlist?list=${listId}` };
    } else {
      return res.status(400).json({ ok: false, error: 'Bad job.' });
    }
    Object.assign(job, { status: 'queued', worker: 'extension', autopilot: true, createdAt: h.now(), updatedAt: h.now(), dev: DEVICE });
    d.jobs.set(id, job);
    h.save();
    h.wakeWaiters(d);
    res.json({ ok: true, job: { id, status: job.status } });
  });

  router.get('/api/autopilot/jobs/:id', (req, res) => {
    const job = h.getDevice(DEVICE).jobs.get(req.params.id);
    if (!job || !job.autopilot) return res.status(404).json({ ok: false, error: 'Job not found.' });
    res.json({ ok: true, job: {
      id: job.id, kind: job.kind, status: job.status, title: job.title || '', error: job.error || '',
      plain: job.status === 'done' && job.kind === 'video' ? (job.plain || '') : '',
      videos: job.kind === 'list' ? (job.videos || []) : undefined,
    } });
  });

  router.get('/api/autopilot/status', (_req, res) => {
    const d = h.getDevice(DEVICE);
    res.json({ ok: true, mac: { online: d.lastSeen > 0 && h.now() - d.lastSeen < h.ONLINE_MS, lastSeen: d.lastSeen || 0 } });
  });

  router.get('/api/autopilot/channels', (_req, res) => {
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(h.DATA_DIR, 'inspiration.json'), 'utf8'));
      const channels = (raw.items || []).filter((i) => i.site === 'YouTube').map((i) => ({ name: i.name || i.handle || i.url, url: i.url }));
      res.json({ ok: true, channels });
    } catch (e) {
      res.status(500).json({ ok: false, error: `Could not read the Content inspiration list: ${e.message}` });
    }
  });

  router.get('/api/autopilot/prompts', (_req, res) => {
    const list = h.prompts() || [];
    const find = (re) => (list.find((p) => re.test(p.name || '')) || {}).text || '';
    res.json({ ok: true, en: find(/Thread post \(Facebook, English/), bn: find(/Thread post \(Facebook, Bangla/) });
  });

  return router;
};
