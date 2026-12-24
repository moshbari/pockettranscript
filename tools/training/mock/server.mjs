// A pretend server for the simulator: one made-up video, so training screenshots show no real person's content.
// node mock/server.mjs [seconds the jobs take]
import http from 'node:http'; import { createReadStream, statSync } from 'node:fs';
const dir = decodeURIComponent(new URL('.', import.meta.url).pathname); const slow = Number(process.argv[2] || 6) * 1000;
const title = '3 free Google tools you already have'; const src = 'https://www.youtube.com/shorts/dailytechtips';
const transcript = 'You already have three free tools on your phone, and most people never open them. Number one, Google Lens. Point your camera at a sign in another language and it reads it to you. Number two, Google Keep. Say your shopping list out loud and it writes it down. Number three, Password Checkup. It tells you in thirty seconds which of your passwords leaked. Try one of them today. It costs nothing.';
const main = { url: 'http://localhost:8899/video.mp4', width: 1080, height: 1920, duration: 42, isHD: true, title, platform: 'youtube', sourceUrl: src, thumbnail: 'http://localhost:8899/thumb.jpg' };
const rants = [{ at: 14, script: 'Hold on. My uncle points his phone at a menu for ten minutes and then asks the waiter. The waiter is from the same village. Use the tool, uncle. It is free.' }, { at: 29, script: 'I love this one. We pay for three apps to remember milk and eggs, and the free one was sitting there the whole time.' }];
const ending = 'Honestly, this is a good video. Three tools, zero money. If you have an hour and a half after your 9-to-5 and want extra income, message me 99 and I will send you a free masterclass.';
const t0 = {}; const since = (k) => Date.now() - (t0[k] ??= Date.now());
http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x'); const p = u.pathname; for await (const _ of q); console.log(q.method, p);
  const j = (o) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o)); };
  if (p === '/video.mp4' || p === '/thumb.jpg') { const f = dir + p.slice(1); const size = statSync(f).size; const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); const a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1; r.writeHead(m ? 206 : 200, { 'content-type': p.endsWith('4') ? 'video/mp4' : 'image/jpeg', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) }); return createReadStream(f, { start: a, end: b }).pipe(r); }
  if (p === '/api/member/status') return j({ member: true, name: 'You', email: '' });
  if (p === '/api/prompts') return j(await (await fetch('https://pocket.99dfy.com/api/prompts' + u.search)).json());
  if (p === '/api/create/quota') return j(await (await fetch('https://pocket.99dfy.com/api/create/quota' + u.search)).json());
  if (p === '/api/grab') { delete t0.g; since('g'); return j({ id: 'g1', expect: 30 }); }
  if (p.startsWith('/api/grab/')) { const w = Math.max(0, Math.min(slow, slow - since('g'))); await new Promise((s) => setTimeout(s, w)); return j({ state: 'done', title, url: src, words: transcript.split(' ').length, transcript, preview: transcript, expect: 30 }); }
  if (p === '/api/live-react/grab') { delete t0.r; since('r'); return j({ grabId: 'r1', status: 'working', stage: 'Downloading in 1080p…', progress: 5 }); }
  if (p.startsWith('/api/live-react/grab/')) { const e = since('r'); return j(e < slow ? { grabId: 'r1', status: 'working', stage: 'Downloading in 1080p…', progress: Math.round(e / slow * 90) } : { grabId: 'r1', status: 'done', progress: 100, main }); }
  if (p === '/api/live-react/ready-rant') { delete t0.w; since('w'); return j({ jobId: 'w1', status: 'working' }); }
  if (p.startsWith('/api/live-react/ready-rant/')) return j(since('w') < slow ? { jobId: 'w1', status: 'working' } : { jobId: 'w1', status: 'done', rants, ending });
  if (p === '/api/status') return j({ name: 'You', online: true, everSeen: true, jobs: [] });
  if (p === '/api/app-versions') return j({ ok: true });
  j({ ok: true, items: [], rants: [], channels: [] });
}).listen(8899, '127.0.0.1');
