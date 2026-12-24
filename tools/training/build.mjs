// node build.mjs → public/training.html (and, with "preview", a copy for a private preview page)
import { writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { LESSONS } from './lessons.mjs';
const dir = decodeURIComponent(new URL('.', import.meta.url).pathname); const pub = dir + '../../public/'; const preview = process.argv[2] === 'preview';
const focus = JSON.parse(readFileSync(dir + 'focus.json'));
// On a phone each picture shows the part around the ring: how far down (0 top, 100 bottom) that part sits.
const pic = (L, img) => (img.includes('/') ? img : `${L.id}/${img}`);
const down = (img) => Math.round(Math.max(0, Math.min(1, (focus[img] - 230) / (874 - 460))) * 100);
const strip = (h) => h.replace(/<[^>]+>/g, '');
const menu = (skip) => `<nav class="menu" aria-label="Trainings">${LESSONS.map((L, i) => (L.id === skip ? '' : `<a href="#${L.id}" data-lesson="${L.id}"><b>${i + 1}</b><span>${L.short}<small>${L.sub}</small></span></a>`)).join('')}</nav>`;
const lesson = (L) => { let tap = 0; const total = L.parts.flatMap((p) => p.steps).filter((x) => x.kind === 'tap').length; let k = 0;
  const step = (x) => { k++; const tag = x.tag || (x.kind === 'tap' ? `Tap ${++tap} of ${total}` : { move: 'Slide', wait: 'Wait', first: 'First time only', again: 'Repeat', done: 'Finished' }[x.kind]);
    return `<li class="step ${x.kind}" id="${L.id}-${k}" data-tag="${tag}"><div class="words"><span class="tag">${tag}</span><h4>${x.title}</h4><p>${x.say}</p>${x.copy ? `<button class="copy" type="button" data-copy="${x.copy.replace(/"/g, '&quot;')}">Copy the words</button>` : ''}${x.android ? `<p class="droid"><b>Android:</b> ${x.android}</p>` : ''}</div>
<img class="shot" style="--y:${down(pic(L, x.img))}%" src="/img/training/${pic(L, x.img)}.webp" width="804" height="1748" alt="${strip(x.title)}. ${strip(x.say).replace(/"/g, '&quot;')}" ${k > 2 ? 'loading="lazy"' : ''}>
<div class="after">${x.next ? `<p class="next"><b>What you see next</b>${x.next}</p>` : ''}${x.help.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></li>`; };
  const n0 = L.parts.map((p, i) => ({ i, p }));
  let at = 0; const first = L.parts.map((p) => { const r = at + 1; at += p.steps.length; return r; });
  return `<section class="lesson" id="${L.id}" data-steps="${at}"><div class="wrap">
<h2>${L.h}</h2><p class="lead">${L.intro}</p><ul class="facts">${L.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
<h3 class="big">1. Watch the video</h3><p>Watch it once to see the whole thing. Too fast? That is fine. The pictures below go at your speed.</p>
${preview ? `<a class="vid" href="${L.watch}"><span>▶</span>Play the video</a>` : `<div class="vid${L.tall ? ' tall' : ''}"><iframe src="${L.video}" title="${L.vtitle}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`}
${L.note ? `<p class="newer">${L.note}</p>` : ''}
<h3 class="big">2. Do it with the pictures</h3><p>Every picture is one thing to do. Tap where the <b class="or">orange ring</b> is. Then come back here for the next picture. Your place is kept.</p>
<div class="need"><b>Have these ready</b><ul>${L.need.map((x) => `<li>${x}</li>`).join('')}</ul></div>
<ol class="parts">${n0.map(({ i, p }) => `<li><a href="#${L.id}-${first[i]}"><b>${'ABCDEF'[i]}</b>${p.t}</a></li>`).join('')}</ol>
${L.parts.map((p, i) => `<div class="part"><h3><b>${'ABCDEF'[i]}</b>${p.t}</h3><ol>${p.steps.map(step).join('\n')}</ol></div>`).join('\n')}
<div class="need tips"><b>${L.head}</b><ul>${L.after.map((x) => `<li>${x}</li>`).join('')}</ul></div>
<h3 class="big">What do you want to make next?</h3><p>Pick another training.</p>${menu(L.id)}</div></section>`; };
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Picture training: Get Transcript</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Step by step picture training for Get Transcript. One picture, one tap. Stop, scroll and follow at your own speed.">
<link rel="canonical" href="https://pocket.99dfy.com/training"><link rel="icon" href="/img/sales/icon.jpg"><meta name="theme-color" content="#0ea5e9">
<meta property="og:type" content="website"><meta property="og:site_name" content="Get Transcript by Mosh Bari"><meta property="og:url" content="https://pocket.99dfy.com/training">
<meta property="og:title" content="Video too fast? Follow the pictures."><meta property="og:description" content="Get Transcript picture training. One picture, one tap. Stop, scroll and go at your own speed.">
<meta property="og:image" content="https://pocket.99dfy.com/img/training/og.jpg"><meta property="og:image:secure_url" content="https://pocket.99dfy.com/img/training/og.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Get Transcript picture training. Two phone screens, each with an orange ring showing where to tap.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Video too fast? Follow the pictures."><meta name="twitter:description" content="Get Transcript picture training. One picture, one tap."><meta name="twitter:image" content="https://pocket.99dfy.com/img/training/og.jpg">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--bg:#f7fafd;--card:#fff;--ink:#0f172a;--muted:#4b5668;--line:#dfe7f0;--blue:#0369a1;--or:#d9440b;--grad:linear-gradient(120deg,#0ea5e9,#6366f1)}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;--bg:#0b0f14;--card:#151c25;--ink:#eef3f8;--muted:#aab6c4;--line:#2a3542;--blue:#5cc4f7;--or:#ff8a5c}}
:root[data-theme=dark]{color-scheme:dark;--bg:#0b0f14;--card:#151c25;--ink:#eef3f8;--muted:#aab6c4;--line:#2a3542;--blue:#5cc4f7;--or:#ff8a5c}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--bg);color:var(--ink);font:19px/1.6 Inter,system-ui,sans-serif;overflow-x:clip;padding-bottom:110px}a{color:var(--blue)}.wrap{max-width:980px;margin:0 auto;padding:0 20px}
header .wrap{display:flex;justify-content:space-between;align-items:center;padding-top:16px;padding-bottom:16px;gap:12px}.brand{display:flex;gap:10px;align-items:center;font-weight:800;text-decoration:none;color:inherit}.brand img{width:36px;border-radius:9px}header a:last-child{font-weight:700;font-size:16px}
.hero{background:var(--grad);color:#fff}.hero .wrap{padding-top:52px;padding-bottom:52px}h1{font-size:clamp(36px,8vw,58px);line-height:1.06;margin:0 0 14px;letter-spacing:-.02em}.hero p{margin:0;font-size:21px;max-width:32em}
.lesson{padding:52px 0 20px}h2{font-size:clamp(30px,6vw,44px);line-height:1.12;margin:0 0 12px;letter-spacing:-.015em}.lead{font-size:21px;color:var(--muted);margin:0 0 16px;max-width:34em}.facts{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}.facts li{border:1px solid var(--line);background:var(--card);border-radius:30px;padding:5px 15px;font-size:16px;font-weight:600}
h3.big{font-size:28px;margin:52px 0 6px}h3.big+p{margin:0 0 18px;max-width:36em}.or{color:var(--or)}
.vid{display:block;aspect-ratio:16/9;border-radius:20px;overflow:hidden;background:#0b1220;color:#fff;box-shadow:0 14px 40px #0f28502b}.vid iframe{width:100%;height:100%;border:0;display:block}a.vid{display:grid;place-content:center;justify-items:center;text-decoration:none;font-weight:700}a.vid span{font-size:52px}
.vid.tall{aspect-ratio:9/16;width:min(100%,340px);margin:0 auto}.newer{background:#fff3d6;color:#4d3800;border-radius:16px;padding:14px 18px;margin:18px 0 0}
.pick{padding-top:44px}.pick h2{margin-bottom:18px}.menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:12px}.menu a{display:flex;gap:15px;align-items:center;padding:16px 18px;border-radius:20px;background:var(--card);border:2px solid var(--line);color:inherit;text-decoration:none;font-weight:800;font-size:21px;line-height:1.25}.menu b{flex:none;width:44px;height:44px;border-radius:50%;background:var(--grad);color:#fff;display:grid;place-content:center}.menu small{display:block;font-weight:500;font-size:16.5px;color:var(--muted);margin-top:2px}.menu a[aria-current=true]{border-color:#0ea5e9;box-shadow:0 0 0 3px #0ea5e933}.lesson[hidden]{display:none}
.copy{font:800 18px Inter,system-ui;border:0;border-radius:16px;min-height:54px;padding:0 24px;margin-top:14px;background:#0369a1;color:#fff;cursor:pointer}.again .tag{background:#6b4fc9}
.need{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px 22px;margin:22px 0}.need>b{font-size:21px}.need ul{margin:8px 0 0;padding-left:24px}.need li{margin:9px 0}
.parts{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.parts a{display:flex;gap:12px;align-items:center;height:100%;padding:12px 15px;border-radius:16px;background:var(--card);border:1px solid var(--line);color:inherit;text-decoration:none;font-weight:700;font-size:17px;line-height:1.3}
.parts b,.part h3 b{flex:none;width:36px;height:36px;border-radius:50%;background:var(--grad);color:#fff;display:grid;place-content:center;font-size:18px}.part{padding-top:58px}.part h3{display:flex;gap:14px;align-items:center;font-size:29px;line-height:1.15;margin:0 0 8px}.part h3 b{width:46px;height:46px;font-size:23px}.part ol{list-style:none;margin:0;padding:0}
.step{scroll-margin-top:12px;background:var(--card);border:1px solid var(--line);border-radius:26px;padding:24px 20px;margin:20px 0;display:grid;gap:18px;justify-items:center}.words,.after{width:100%;max-width:440px}.tag{display:inline-block;background:#c93f0a;color:#fff;font-weight:800;font-size:16px;border-radius:30px;padding:4px 15px}.move .tag,.wait .tag{background:#0369a1}.first .tag{background:#6b4fc9}.done .tag{background:#137a4d}
.step h4{font-size:29px;line-height:1.15;margin:12px 0 8px}.step p{margin:0}.droid{margin-top:12px!important;border-left:5px solid #1f9d61;padding-left:12px;font-size:17px}
.shot{width:min(100%,330px);height:auto;border-radius:34px;border:7px solid #0b1220;background:#0b1220;display:block}
.next{background:#1f9d6120;border-radius:14px;padding:12px 16px}.next b{display:block;font-size:16px}details{border:1px solid var(--line);border-radius:14px;margin-top:10px}summary{padding:13px 16px;font-weight:700;font-size:17px;cursor:pointer}details p{padding:0 16px 15px;font-size:18px}
@media(max-width:859px){.shot{height:clamp(320px,calc(100svh - 345px),600px);object-fit:cover;object-position:50% var(--y)}.step{padding:20px 18px;gap:14px}.step h4{font-size:26px;margin:9px 0 5px}}
@media(min-width:860px){.step{grid-template-columns:1fr 330px;padding:36px 44px;column-gap:48px;align-items:start}.words{align-self:end}.shot{grid-column:2;grid-row:1/3}}
footer{padding:40px 20px;text-align:center;color:var(--muted);font-size:16px}footer nav{display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:center;margin-bottom:12px}
.bar{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);box-shadow:0 -6px 24px #0f28501f;z-index:9}.bar .wrap{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding-top:11px;padding-bottom:calc(11px + env(safe-area-inset-bottom))}.bar span{text-align:center;font-weight:700;font-size:16px;line-height:1.25}.bar button{font:800 18px Inter,system-ui;border:0;border-radius:16px;min-height:54px;padding:0 24px;background:#c93f0a;color:#fff;cursor:pointer}.bar button#back{background:none;border:2px solid var(--line);color:inherit;padding:0 17px}.bar i{position:absolute;left:0;top:-4px;height:4px;background:#c93f0a;transition:width .2s}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #0ea5e9;outline-offset:3px}
</style></head><body>
<header><div class="wrap"><a class="brand" href="/"><img src="/img/sales/icon.jpg" alt="">Get Transcript</a><a href="/#download">Get the app</a></div></header>
<div class="hero"><div class="wrap"><h1>One picture. One tap.</h1><p>Was the video too fast? Here are the same trainings in pictures. Stop, scroll and follow at your own speed.</p></div></div>
<main><div class="wrap pick"><h2>What do you want to make?</h2>${menu()}</div>${LESSONS.map(lesson).join('\n')}</main>
<footer><nav><a href="/">Get Transcript</a><a href="/app">Web app</a><a href="https://zpresso.org/terms">Terms</a><a href="https://zpresso.org/privacy">Privacy</a></nav>Get Transcript by Mosh Bari · © ZPresso LLC</footer>
<div class="bar"><i></i><div class="wrap"><button id="back" type="button">Back</button><span id="where" aria-live="polite"></span><button id="next" type="button">Start</button></div></div>
<script>{
  const all=[...document.querySelectorAll('.lesson')],bar=document.querySelector('.bar i'),where=document.getElementById('where'),next=document.getElementById('next'),back=document.getElementById('back');
  const mem={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  let cur,steps=[],at=-1,saved=-1;
  // One training on the page at a time. Your place is kept for each one.
  const open=id=>{cur=all.find(l=>l.id===id)||all[0];all.forEach(l=>l.hidden=l!==cur);document.querySelectorAll('.menu a').forEach(a=>a.setAttribute('aria-current',a.dataset.lesson===cur.id));steps=[...cur.querySelectorAll('.step')];at=-1;saved=steps.findIndex(s=>s.id===mem.get('training-place-'+cur.id));mem.set('training-last',cur.id)};
  const show=()=>{const resume=at<0&&saved>0;back.style.visibility=at<0?'hidden':'visible';where.textContent=at<0?(resume?'You stopped at: '+steps[saved].dataset.tag:'Ready when you are'):steps[at].dataset.tag;next.textContent=resume?'Carry on':at<0?'Start':at===steps.length-1?'Again':'Next';bar.style.width=(at+1)/steps.length*100+'%'};
  const read=()=>{let n=-1;steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)n=i});if(n!==at){at=n;if(n>=0){saved=n;mem.set('training-place-'+cur.id,steps[n].id)}show()}};
  const go=i=>steps[i].scrollIntoView();
  const hash=()=>{const h=location.hash.slice(1),id=h.split('-')[0];if(!all.some(l=>l.id===id))return false;if(!cur||cur.id!==id)open(id);show();document.getElementById(h)?.scrollIntoView({behavior:'instant'});return true};
  next.onclick=()=>go(at<0?(saved>0?saved:0):at===steps.length-1?0:at+1);
  back.onclick=()=>at>0?go(at-1):cur.scrollIntoView();
  document.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(b.dataset.copy)}catch(e){const t=document.createElement('textarea');t.value=b.dataset.copy;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}b.textContent=ok?'Copied ✓ Now go to ChatGPT':'Copy did not work. Write it yourself.'});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();hash()}});
  addEventListener('hashchange',hash);addEventListener('scroll',read,{passive:true});addEventListener('resize',read);
  if(!hash())open(mem.get('training-last'));read();show();
}</script></body></html>
`;
if (preview) { const o = dir + '.tmp/preview/'; rmSync(o, { recursive: true, force: true }); mkdirSync(o, { recursive: true }); cpSync(pub + 'img/training', o + 'img/training', { recursive: true }); mkdirSync(o + 'img/sales', { recursive: true }); cpSync(pub + 'img/sales/icon.jpg', o + 'img/sales/icon.jpg');
  writeFileSync(o + 'index.html', html.replaceAll('src="/img/', 'src="img/').replaceAll('href="/img/', 'href="img/').replaceAll('href="/', 'href="https://pocket.99dfy.com/').replace(/(<title>.*?<\/title>)/, '$1<meta name="claude:search" content="Step by step picture training for the Get Transcript phone app. Each phone picture has one orange ring showing where to tap. Covers writing a helpful comment under a Facebook post with ChatGPT.">'));
} else writeFileSync(pub + 'training.html', html);
