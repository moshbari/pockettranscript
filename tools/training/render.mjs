// node render.mjs [frames] : draws every screen with its ring, hand and label → public/img/training/<set>/<name>.webp ; node render.mjs thread rant/keep draws only those
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { S as comment, post } from './kit.mjs';
import { NOTE as nComment } from './notes.mjs';
import { SETS, NOTES, FOCUS } from './kit2.mjs';
// every picture is set/name, e.g. thread/copy1. Same name in lessons.mjs.
const S = {}, NOTE = {}; for (const [set, o, n] of [['comment', comment, nComment], ...Object.keys(SETS).map((k) => [k, SETS[k], NOTES[k]])]) for (const k in o) { S[`${set}/${k}`] = o[k]; if (n[k]) NOTE[`${set}/${k}`] = n[k]; }
const here = new URL('.', import.meta.url).pathname; const dir = decodeURIComponent(here);
const mode = process.argv[2]; const only = mode && mode !== 'frames' ? process.argv.slice(2) : null;
const tmp = dir + '.tmp'; mkdirSync(tmp, { recursive: true });
const port = 9300 + (process.pid % 600); const prof = `${tmp}/prof${process.pid}`; const stuck = setTimeout(() => { console.log('✗ took too long'); chrome.kill('SIGKILL'); process.exit(1); }, 90000); const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--allow-file-access-from-files', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 60; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); if (t) break; } catch {} await new Promise((r) => setTimeout(r, 200)); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const w = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) w.get(d.id)?.(d.result ?? d); };
const cdp = (method, params = {}) => new Promise((r) => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
const H = 874, W = 402;
await cdp('Emulation.setDeviceMetricsOverride', { width: 600, height: 900, deviceScaleFactor: 2, mobile: false });
const annotate = (label, over) => { // runs in the page
  const p = document.getElementById('p'); const pr = p.getBoundingClientRect(); const tap = p.querySelector('[data-tap]'); const sw = p.querySelector('[data-swipe]'); let out = '';
  const pill = (x, y, s) => { const w = s.length * 11.2 + 34; x = Math.max(8 + w / 2, Math.min(394 - w / 2, x)); return `<g><rect x="${x - w / 2}" y="${y}" width="${w}" height="42" rx="21" fill="#ff5a1f" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 28}" text-anchor="middle" font-family="system-ui" font-size="19" font-weight="800" fill="#fff">${s}</text></g>`; };
  const hand = (x, y) => `<g transform="translate(${x - 13},${y - 3}) scale(1.25)"><path d="M8 3a4 4 0 018 0v15l2-1.500c1.500-1 3.500-.500 4.300.800l2-.800c1.700-.500 3.200.400 3.700 1.700l1.300-.300c2-.300 3.700 1.200 3.700 3.200v8c0 7-4.500 11.900-11.500 11.900h-2.500c-4 0-7-1.700-9-5L3.300 27c-1.100-2 .200-4.500 2.500-4.500 1 0 1.700.4 2.200 1z" fill="#ffd9b8" stroke="#5b2c0c" stroke-width="2" stroke-linejoin="round"/></g>`;
  if (tap) { const r = tap.getBoundingClientRect(); const pad = over?.pad ?? 7; let x = r.left - pr.left - pad, y = r.top - pr.top - pad, w = r.width + pad * 2, h = r.height + pad * 2; if (x < 4) { w -= 4 - x; x = 4; } if (x + w > 398) w = 398 - x; const rx = Math.min(22, h / 2); const cx = x + w / 2, below = over?.up ? false : y + h < 700; const hx = over?.hx ?? cx;
    out = `<defs><mask id="m"><rect width="402" height="874" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#000"/></mask></defs><rect width="402" height="874" fill="#0b1220" opacity=".5" mask="url(#m)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#fff" stroke-width="10"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#ff5a1f" stroke-width="6"/>` + hand(hx, y + h - 6) + (label ? (below ? pill(over?.lx ?? cx, y + h + 52, label) : pill(over?.lx ?? cx, y - 58, label)) : ''); }
  if (sw) out = `<rect width="402" height="874" fill="#0b1220" opacity=".28"/><path d="M201 560V300" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M201 560V300M150 350l51-54 51 54" stroke="#ff5a1f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` + hand(201, 556) + pill(201, 236, label);
  p.insertAdjacentHTML('beforeend', `<svg style="position:absolute;inset:0;z-index:20" width="402" height="874" viewBox="0 0 402 874">${out}</svg>`);
  const im = [...document.images]; return Promise.all(im.map((i) => i.decode().then(() => i.naturalWidth, () => 'BROKEN ' + i.src))).then((a) => a.filter((x) => String(x).startsWith('BROKEN')).join());
};
const css = readFileSync(dir + 'screen.css', 'utf8');
const load = async (html) => { writeFileSync(dir + `.page${process.pid}.html`, `<!doctype html><meta charset=utf-8><style>${css}</style><div id="p">${html}</div>`); await cdp('Page.navigate', { url: 'file://' + encodeURI(dir + `.page${process.pid}.html`) + '?' + Math.random() }); for (let i = 0; i < 50; i++) { if (await ev('document.readyState==="complete"&&!!document.getElementById("p")')) break; await new Promise((r) => setTimeout(r, 40)); } };
const snap = async (file, scale = 1) => { const r = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale } }); writeFileSync(file, Buffer.from(r.data, 'base64')); };
try {
  if (mode === 'frames') { await cdp('Emulation.setDeviceMetricsOverride', { width: 600, height: 900, deviceScaleFactor: 3, mobile: false }); await load(post({ st: { red: 1 } }).replace(/[🚨👀👇🏽]/gu, '').replace('class="scroll"', 'class="scroll" id="sc"')); mkdirSync(tmp + '/fr', { recursive: true });
    const max = await ev('document.getElementById("sc").scrollHeight-390'); let n = 0; for (let y = 0; y <= max; y += 24) { await ev(`document.getElementById("sc").style.transform="translateY(-${y}px)"`); await snap(`${tmp}/fr/${String(n++).padStart(4, '0')}.png`); } console.log('frames', n, 'scroll', max);
  } else { const out = dir + '../../public/img/training/'; for (const d of ['comment', ...Object.keys(SETS)]) { mkdirSync(out + d, { recursive: true }); mkdirSync(`${tmp}/${d}`, { recursive: true }); } mkdirSync(out, { recursive: true }); const pos = {};
    for (const k of Object.keys(S)) { if (only && !only.includes(k) && !only.includes(k.split('/')[0])) continue; await load(S[k]()); const mid = await ev('(()=>{const t=document.querySelector("[data-tap]");if(!t)return null;const r=t.getBoundingClientRect();return Math.round((r.top+r.bottom)/2)})()'); pos[k] = { 'comment/back1': 240, 'comment/back2': 240, 'comment/reading': 480, 'comment/posted': 330, ...FOCUS }[k] ?? mid ?? 420; const [label, over] = NOTE[k] || []; const bad = await ev(`(${annotate})(${JSON.stringify(label || '')},${JSON.stringify(over || {})})`); if (bad) { console.log('✗', k, bad); continue; }
      const png = `${tmp}/${k}.png`; await snap(png); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '82', out + k + '.webp']); }
    writeFileSync(dir + 'focus.json', JSON.stringify({ ...(existsSync(dir + 'focus.json') ? JSON.parse(readFileSync(dir + 'focus.json')) : {}), ...pos })); console.log('done'); }
} finally { clearTimeout(stuck); chrome.kill(); await new Promise((r) => setTimeout(r, 400)); rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); rmSync(dir + `.page${process.pid}.html`, { force: true }); }
process.exit(0);
