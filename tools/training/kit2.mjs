// Pictures for the thread, Facebook post and RANT trainings. Real Get Transcript screens: sim/*.png (made-up video from mock/server.mjs).
import { status, kbd, ic, APP, gptTop, gptBar, switcher, emojis, cbox, FB, ME, AV, post as cpost } from './kit.mjs';
const at = (x, y, w, h) => `<div data-tap class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`;
const sim = (n) => `<img class="full" src="sim/${n}.png">`;
const SLIDE = '<div class="slide"><b>DAILY TECH TIPS</b><h1>3 free tools<br>you already have</h1><i></i></div>';
// ── YouTube
const short = (tap) => `<div class="yt">${status({ dark: 1 })}${SLIDE}<div class="yside"><span>${ic.like}<small>1.2K</small></span><span>${ic.comment}<small>84</small></span><span ${tap}>${ic.share}<small>Share</small></span><span>⟳<small>Remix</small></span></div><p class="ycap">${AV} <b>@DailyTechTips</b><br>3 free Google tools you already have</p><div class="ynav"><span>⌂<br>Home</span><span>Shorts</span><span class="p">+</span><span>▤<br>Subs</span><span>${ME}</span></div></div>`;
// ── The post and its comments
const MAIN = ['Your phone has 3 free helpers.', 'Most people never open them.', 'One reads any sign, in any language.', 'One writes down what you say.', 'One tells you if your password leaked.', 'The full story is in the comments 👇'];
const COM = [
  ['1/6', 'Last month my uncle held his phone over a menu for ten minutes.', 'Then he gave up and asked the waiter.', 'The tool he needed was already on his phone.'],
  ['2/6', 'It is called Google Lens.', 'Point the camera at the words and it reads them in your language.', 'Try it on a medicine box first.'],
  ['3/6', 'Helper number two is Google Keep.', 'Tap the microphone and say your shopping list out loud.', 'It writes the list while you drive home.'],
  ['4/6', 'The third one saved me from a big headache.', 'Password Checkup tells you which passwords leaked.', 'It takes about thirty seconds.'],
  ['5/6', 'All three are free.', 'None of them needs a new app or a new phone.'],
  ['6/6', 'If you have an hour and a half after your 9-to-5 and want extra income, message me “99” 📩'],
];
const block = (label, lines, tap = '', id = '') => `<h5 ${id}>${label}</h5><div class="plain"><div class="ph2">Plain text<span ${tap}>${ic.copy}</span></div>${lines.map((l) => `<p>${l}</p>`).join('')}</div>`;
const threadAns = (y, tapAt = -1) => `${status({ crumb: 'Get Transcript' })}${gptTop()}<div class="gscroll"><div style="transform:translateY(-${y}px);padding-top:112px"><div class="mebub">My input is the text above. Use it as-is; don’t ask me for it.</div><h4>FACEBOOK THREAD</h4>${block('MAIN POST', MAIN, tapAt === 0 ? 'data-tap' : '')}${COM.map((c, i) => block('COMMENT ' + c[0], c, tapAt === i + 1 ? 'data-tap' : '')).join('')}</div></div>${gptBar()}`;
const gtop0 = `<div class="gtop"><span class="gb">${ic.menu}</span><span class="gb wide seg"><b>Chat</b>Work</span><span class="gb">◌</span></div>`;
const paste = (t, from, tap = 'data-tap') => `<span class="paste" ${tap}>${t}<small>Paste from ${from}</small></span>`;
const gptEmpty = (t, from) => `${status({ crumb: 'Get Transcript' })}${gtop0}<div class="gsug"><p>▧ &nbsp;Create an image or sticker</p><p>✎ &nbsp;Write or edit</p><p>◍ &nbsp;Search the web</p></div><div class="gin">${ic.plus}<span>Ask ChatGPT</span>${ic.mic}${ic.wave}</div><div class="bottom">${kbd(paste(t, from))}</div>`;
const gptFull = (t) => `${status({ crumb: 'Get Transcript' })}${gtop0}<div class="gin tall"><p>${t}</p><div>${ic.plus}<span></span>${ic.mic}<span class="round blue" data-tap>${ic.up}</span></div></div><div class="bottom">${kbd(undefined, false)}</div>`;
const VID = '3 free Google tools you already have<br><br>You already have three free tools on your phone, and most people never open them. Number one, Google Lens…';
// ── Facebook
const homeScreen = () => { const a = [['📷', 'Camera', '#d9dde3'], ['🖼️', 'Photos', '#fff'], ['✉️', 'Mail', '#3b9bff'], ['🗺️', 'Maps', '#dff0d8'], ['☀️', 'Weather', '#4aa8ff'], ['🕙', 'Clock', '#111'], ['📝', 'Notes', '#fff4c2'], ['⚙️', 'Settings', '#c9ccd2']]; return `<div class="home"></div>${status({ dark: 1 })}<div class="apps">${a.map(([e, n, c]) => `<div><i style="background:${c}">${e}</i>${n}</div>`).join('')}<div data-tap><i style="background:#0866ff;color:#fff;font:900 46px Helvetica">f</i>Facebook</div><div><i style="background:#fff">✺</i>ChatGPT</div><div>${APP}Get Transcript</div><div><i style="background:#f00;color:#fff">▶</i>YouTube</div></div>`; };
const PIC = '<div class="tpic"><h2>3 FREE</h2><h3>HELPERS</h3><p>already on your phone</p><i></i></div>';
const feedTop = (tapText, tapPic) => `<div class="fhead"><b>facebook</b><span>${ic.search}</span></div><div class="mind">${ME}<span ${tapText || ''}>What’s on your mind?</span><i ${tapPic || ''}>${ic.pic}</i></div><div class="stories"><div style="background:#0866ff">Create<br>story</div><div class="g2"></div><div class="g3"></div></div>`;
const you = (sub, extra = '') => `<div class="phead sm">${ME}<div><b>You</b><small>${sub} · 🌐</small></div><i ${extra}>${ic.dots}</i></div>`;
const txt = (l) => `<div class="ptx big">${l.map((x) => `<p>${x}</p>`).join('')}</div>`;
const acts = (tap, n = '') => `<div class="counts"><span>${ic.like}</span><span ${tap || ''}>${ic.comment} ${n}</span><span>${ic.share}</span></div>`;
const other = `<div class="gap"></div><div class="phead sm">${AV}<div><b>Daily Tech Tips</b><small>3h · 🌐</small></div><i>${ic.dots}</i></div><div class="pic"></div>`;
const chips = '<p class="chips"><u>🌐 Public ▾</u><u>+ Album ▾</u><u>+ AI label off ▾</u></p>';
const tools = '<div class="ctools">🖼️ <span>👤</span> 📍 <b>Aa</b> 🙂 📷</div>';
const head = (l, t, r, tap = '', on = true) => `<div class="chead"><span>${l}</span><b>${t}</b><em class="${on ? 'on' : ''}" ${tap}>${r}</em></div>`;
const composer = ({ lines, pic, next, sug }) => `${status()}${head('✕', 'Create post', 'Next', next ? 'data-tap' : '', !!lines || !!pic)}<div class="cwho">${ME}<div><b>You</b>${chips}</div></div>${lines ? txt(lines) : '<p class="ghost">What’s on your mind?</p>'}${pic ? `<div class="cpic">${PIC}</div>` : ''}<div class="bottom">${tools}${kbd(sug, !lines)}</div>`;
const settings = () => `${status()}<div class="chead"><span>‹</span><b>Post settings</b><em class="btn" data-tap>Post</em></div><div class="sets">${[['Post audience', 'Public'], ['Schedule', 'Publish now'], ['Share to your story', 'Off'], ['Sharing to Facebook Groups', 'You can share to groups'], ['Boost post', 'Turn it into an ad'], ['AI label', 'For realistic pictures made with AI']].map(([a, b]) => `<div><i></i><p><b>${a}</b><small>${b}</small></p><span>›</span></div>`).join('')}</div>`;
const roll = (sel, done) => `${status()}${head('✕', 'Camera roll ⌄', 'Done', done ? 'data-tap' : '', !!sel)}<div class="roll"><div class="${sel ? 'sel' : ''}" ${done ? '' : 'data-tap'}>${PIC}</div>${['#8fb7d9', '#e0b38a', '#a6c79a', '#c7a6cf', '#b9bec7', '#e3c25a', '#86a9a0', '#d98f8f', '#93a0c9', '#c9b79a', '#9fc3cf'].map((c) => `<div style="background:linear-gradient(150deg,${c},#5b6473)"></div>`).join('')}</div>`;
const ownPost = (o = {}) => `${status()}<div class="phead">${ic.back}${ME}<div><b>You</b><small>Just now · 🌐</small></div><i ${o.dots || ''}>${ic.dots}</i></div><div class="scroll" style="transform:translateY(-${o.y || 0}px)">${txt(MAIN)}${o.pic ? `<div class="cpic wide">${PIC}</div>` : ''}${acts('', o.n || '')}${(o.coms || []).map((c) => `<div class="cm">${ME}<div><b>You</b> <small>· Just now · <u>✎ Author</u></small><p>${c.join('<br><br>')}</p><small class="rp">Reply</small></div></div>`).join('')}</div><div class="bottom">${emojis}${o.box || cbox('Comment as You')}${kbd(o.sug, o.upper)}</div>`;
const cbig = (t) => `<div class="cbox big">${ic.camera}<div class="cin">${t.join('<br><br>')}</div><i class="snd" data-tap>${ic.send}</i></div>`;
const gico = '<span class="gpico">✺</span> ChatGPT';
const sw = (left, right, first) => switcher(left, right).replace('</span> Facebook</h6>', '</span> Facebook</h6>');
const swGpt = (inner, r) => `<div class="home"></div><div class="sw l"><h6>${gico}</h6><div class="mini" data-tap><div class="inner">${inner}</div></div></div><div class="sw r"><h6>${r[0]}</h6><div class="mini"><div class="inner">${r[1]}</div></div></div>`;
// ── Pictures in ChatGPT
const imgAsk = 'Create a high CTR YouTube thumbnail quality image, but the size is for a Facebook page post…';
const gimg = (tap) => `${status({ crumb: 'Get Transcript' })}${gptTop()}<div class="gpt" style="top:112px"><div class="mebub">${imgAsk}</div><div class="gpic" ${tap}>${PIC}</div><p style="color:#888">${ic.copy} &nbsp;👍 👎 &nbsp;•••</p></div>${gptBar()}`;
const viewer = `<div class="view">${status({ dark: 1 })}<div class="vtop"><i>✕</i><span></span><i>•••</i><i data-tap>${ic.down}</i><b>Share</b></div><div class="vpic">${PIC}</div><div class="vbot"><span>✎<br>Edit</span><span>⤢<br>Resize</span><span>◇<br>Remove</span></div></div>`;
// ── The Facebook post
const STORY = ['Rosa held her phone over the menu and frowned.', '“It’s in French,” she said. “I’ll just point at something.”', 'She works nights at a care home in Leeds. She points at a lot of things.', 'The trouble was, last time she pointed, she got snails. 🐌'];
const fin = (tap) => `${status({ crumb: 'Get Transcript' })}${gptTop()}<div class="gpt" style="top:104px"><p><b>7.</b> It hits the pain and the dream: 9/10<br><b>8.</b> Natural spoken English: 10/10<br><b>9.</b> Funny and human: 10/10</p><p>What misses: the ending came a little fast.</p><h4>✅ FINAL STORY (copy this one)</h4><div class="plain wrap"><div class="ph2">Plain text<span ${tap}>${ic.copy}</span></div>${STORY.map((l) => `<p>${l}</p>`).join('')}<p>That night her son showed her one button.</p></div></div>${gptBar()}`;
// ── RANT
const person = (shift = 0) => `<svg class="person" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="r" x2="1" y2="1"><stop stop-color="#f3d9bd"/><stop offset="1" stop-color="#b98f73"/></linearGradient></defs><rect width="200" height="200" fill="url(#r)"/><rect x="146" y="14" width="40" height="52" rx="4" fill="#fff" opacity=".45"/><g transform="translate(0 ${shift})"><path d="M20 210c0-52 34-70 80-70s80 18 80 70z" fill="#2f6f8f"/><rect x="84" y="112" width="32" height="36" rx="14" fill="#c98d68"/><ellipse cx="100" cy="84" rx="35" ry="42" fill="#dfa47c"/><path d="M62 84c-4-40 18-54 40-54s42 14 36 52c-6-20-16-28-38-28s-32 10-38 30z" fill="#33241c"/><circle cx="87" cy="86" r="4" fill="#33241c"/><circle cx="113" cy="86" r="4" fill="#33241c"/><path d="M87 104c6 8 20 8 26 0" stroke="#7a3f28" stroke-width="4" fill="none" stroke-linecap="round"/></g></svg>`;
const cam = (x, y, w, h, r = 0, shift = 0) => `<div class="abs cam" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}">${person(shift)}</div>`;
const win = (n, x, y, w, h, r = 9) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;background:url(sim/${n}.png) -${x}px -${y}px/402px 874px"></div>`;
const gthd = (t) => `<div class="abs gthd">${status()}<div class="gthead"><span>Close</span><b>${t}</b></div></div>`;
const script = (n, x) => `${sim(n)}${cam(17, 396, 368, 255, '0 0 14px 14px', -8)}${win(n, 27, 469, 102, 173)}${x}`;
export const SETS = {
  video: {
    yt1: () => short('data-tap'),
    yt2: () => `${short('')}<div class="dim lite"></div><div class="ysheet"><i class="grab"></i><h5>Share</h5><div class="tos"><div><i class="ma">✉</i>Mail</div><div><i class="wa">✆</i>Messages</div><div><i style="background:#2aa7e8;color:#fff">➤</i>Telegram</div><div data-tap><i>•••</i>More</div></div><p>${ic.copy} &nbsp;Copy link</p></div>`,
    yt3: () => `${short('')}<div class="dim lite"></div><div class="iosheet"><div class="ihead">${AV}<div><b>3 free Google tools you already…</b><small>youtube.com</small></div></div><div class="irow"><div><i class="ad">◎</i>AirDrop</div><div data-tap>${APP}Get Transcript</div><div><i class="wa">✆</i>WhatsApp</div><div><i class="ms">✉</i>Messages</div></div><div class="irow act"><div><i>${ic.copy}</i>Copy</div><div><i>${ic.bookmark}</i>Save for later</div><div><i>${ic.chevdown}</i>View More</div></div></div>`,
    getting: () => sim('v-getting'),
    done: () => `${sim('v-done')}<div data-swipe></div>`,
    paste: () => gptEmpty('3 free Google tools you alre…', 'Get Transcript'),
    send: () => gptFull(VID),
    home: homeScreen,
  },
  thread: {
    ask: () => sim('v-ask') + at(17, 620, 369, 49),
    wait: () => `${status({ crumb: 'Get Transcript' })}${gptTop()}<div class="gpt" style="top:112px"><div class="mebub">My input is the text above. Use it as-is; don’t ask me for it.</div><h4>FACEBOOK THREAD</h4>${block('MAIN POST', MAIN.slice(0, 3))}</div>${gptBar(ic.stop)}`,
    copymain: () => threadAns(0, 0),
    mind: () => `${status()}${feedTop('data-tap')}${other}`,
    pastemain: () => composer({ sug: paste('Your phone has 3 free helpers.…', 'ChatGPT') }),
    next: () => composer({ lines: MAIN, next: 1 }),
    settings,
    posting: () => `${status()}${feedTop()}<div class="gap"></div><p class="posting">◌ &nbsp;Posting…</p><div style="opacity:.45">${you('Just now')}${txt(MAIN)}</div>`,
    open: () => `${status()}${feedTop()}<div class="gap"></div>${you('Just now')}${txt(MAIN)}${acts('data-tap')}${other}`,
    togpt: () => swGpt(threadAns(0), [`${FB} Facebook`, ownPost()]),
    copy1: () => threadAns(300, 1),
    tofb: () => sw(ownPost(), [gico, threadAns(300)]),
    paste1: () => ownPost({ sug: paste('1/6 Last month my uncle hel…', 'ChatGPT') }),
    send1: () => ownPost({ y: 120, box: cbig(COM[0]), upper: false }),
    copy2: () => threadAns(545, 2),
    posted: () => ownPost({ n: 6, y: 175, coms: COM.slice(0, 3) }),
    pic: () => `${status({ crumb: 'Get Transcript' })}${gptTop()}<div class="gpt" style="top:108px"><h5>IMAGE PROMPT</h5><div class="plain"><div class="ph2">Plain text<span>${ic.copy}</span></div><p>A high CTR YouTube thumbnail quality image,</p><p>sized for a Facebook page post, 4:5 portrait</p></div><div class="gpic" data-tap>${PIC}</div></div>${gptBar()}`,
    save: () => viewer,
    dots: () => ownPost({ dots: 'data-tap', n: 6, coms: COM.slice(0, 1) }),
    edit: () => `${ownPost({ n: 6 })}<div class="dim"></div><div class="fbsheet menu"><i class="grab"></i><div>${ic.bookmark} Save post</div><div data-tap>${ic.edit} Edit post</div><div>🔒 Who can comment on your post?</div><div>🗑 Delete</div></div>`,
    photo: () => `${status()}${head('✕', 'Edit post', 'Save', '', false)}<div class="cwho">${ME}<div><b>You</b>${chips}</div></div>${txt(MAIN)}<div class="fbsheet menu flat"><i class="grab"></i><div data-tap>🖼️ Photo/video</div><div>👤 Tag people</div><div>📍 Check in</div><div>🙂 Feeling/activity</div></div>`,
    roll: () => roll(0), rolldone: () => roll(1, 1),
    savepost: () => `${status()}${head('✕', 'Edit post', 'Save', 'data-tap')}<div class="cwho">${ME}<div><b>You</b>${chips}</div></div>${txt(MAIN)}<div class="cpic wide">${PIC}</div>`,
    final: () => `${status()}<div class="phead ctr">${ic.back}<b>You</b>${ic.search}</div><div class="tabs"><b>Posts</b><span>About</span><span>Photos</span></div>${you('2m')}${txt(MAIN)}<div class="cpic wide">${PIC}</div>${acts('', 6)}`,
  },
  post: {
    ask: () => sim('v-ask') + at(17, 570, 369, 49),
    wait: () => `${fin('')}<div data-swipe></div>`,
    imgpaste: () => fin('').replace(/<div class="gbar">.*$/s, '') + `<div class="gin" style="z-index:5">${ic.plus}<span>Ask ChatGPT</span>${ic.mic}${ic.wave}</div><div class="bottom">${kbd(paste('Create a high CTR YouTube t…', 'Safari'))}</div>`,
    imgsend: () => gptFull(imgAsk + ' Avoid adding any CTA.'),
    pic: () => gimg('data-tap'),
    save: () => viewer,
    copy: () => fin('data-tap'),
    mind: () => `${status()}${feedTop('', 'data-tap')}${other}`,
    pick: () => `${status()}${head('✕', 'Create post', 'Next', '', false)}<div class="roll" style="margin-top:8px"><div data-tap>${PIC}</div>${['#8fb7d9', '#e0b38a', '#a6c79a', '#c7a6cf', '#b9bec7', '#e3c25a', '#86a9a0', '#d98f8f'].map((c) => `<div style="background:linear-gradient(150deg,${c},#5b6473)"></div>`).join('')}</div>`,
    picknext: () => `${status()}${head('✕', 'Create post', 'Next', 'data-tap')}<div class="roll" style="margin-top:8px"><div class="sel">${PIC}</div>${['#8fb7d9', '#e0b38a', '#a6c79a', '#c7a6cf', '#b9bec7', '#e3c25a', '#86a9a0', '#d98f8f'].map((c) => `<div style="background:linear-gradient(150deg,${c},#5b6473)"></div>`).join('')}</div>`,
    paste: () => composer({ pic: 1, sug: paste('Rosa held her phone over the…', 'ChatGPT') }),
    next: () => composer({ lines: STORY, next: 1 }),
    popup: () => `${composer({ lines: STORY })}<div class="dim lite"></div><div class="alert ev"><b>Get the word out to more people</b><p>Creating an event is easy and can help you grow your following.</p><span>Create event</span><span data-tap>Publish Original Post</span></div>`,
    settings,
    final: () => `${status()}${feedTop()}<div class="gap"></div>${you('Just now')}${txt(STORY.slice(0, 2))}<div class="cpic wide">${PIC}</div>${acts()}`,
  },
  rant: {
    ready: () => sim('v-done') + at(209, 403, 178, 46),
    saving: () => sim('r-saving'),
    write: () => sim('r-write') + at(39, 611, 325, 50),
    writing: () => sim('r-writing'),
    record: () => sim('r-ready') + at(21, 719, 360, 50),
    camera: () => sim('r-camera') + at(205, 522, 140, 47),
    mic: () => sim('r-mic') + at(205, 533, 140, 47),
    play: () => sim('r-play') + at(16, 781, 370, 50),
    watch: () => sim('r-watch') + `<div class="status dark" style="position:absolute;left:0;right:0;top:0"></div>` + cam(267, 524, 107, 142, '10px'),
    script: () => script('r-script', at(16, 707, 370, 62)),
    talk: () => sim('r-talk') + cam(17, 381, 368, 311, '0 0 14px 14px', 6) + win('r-talk', 27, 510, 98, 173) + win('r-talk', 156, 645, 90, 35, 18) + at(16, 768, 370, 63),
    keep: () => sim('r-keep') + cam(16, 135, 370, 558, '16px', 20) + win('r-keep', 29, 147, 145, 29, 15) + at(16, 706, 370, 63),
    script2: () => script('r-script2', at(16, 707, 370, 62)),
    finished: () => sim('r-finished') + at(16, 758, 370, 63),
    review: () => sim('r-review') + gthd('Review') + cam(16, 200, 370, 379, '14px', 0) + '<b class="abs pill">Preview of you</b><div data-swipe></div>',
    make: () => sim('r-make') + gthd('Review') + at(30, 758, 342, 52),
    making: () => `<div class="gtpage">${status()}<div class="gthead"><span>Close</span><b>Review</b></div><div class="mk"><b>Making your RANT…</b><h2>62%</h2><i><u></u></i><p>You can close this. The video keeps rendering and is here when you come back.</p></div></div>`,
    copy: () => sim('r-done2') + cam(276, 250, 88, 108, '10px') + at(32, 668, 338, 52),
    done: () => sim('r-done') + cam(258, 500, 88, 118, '10px'),
  },
};
export const NOTES = {
  video: { yt1: ['Tap Share'], yt2: ['Tap More'], yt3: ['Tap Get Transcript'], done: ['Slide up'], paste: ['Tap here to paste', { up: 1 }], send: ['Tap the blue arrow', { up: 1 }], home: ['Tap Facebook'] },
  thread: { ask: ['Tap here'], copymain: ['Tap copy'], mind: ['Tap here'], pastemain: ['Tap here to paste', { up: 1 }], next: ['Tap Next'], settings: ['Tap Post'], open: ['Tap the speech bubble'], togpt: ['Tap ChatGPT'], copy1: ['Tap copy'], tofb: ['Tap Facebook'], paste1: ['Tap here to paste', { up: 1 }], send1: ['Tap the blue arrow', { up: 1 }], copy2: ['Now copy 2/6'], pic: ['Tap the picture'], save: ['Tap the down arrow'], dots: ['Tap the 3 dots'], edit: ['Tap Edit post'], photo: ['Tap Photo/video'], roll: ['Tap your picture'], rolldone: ['Tap Done'], savepost: ['Tap Save'] },
  post: { ask: ['Tap here'], wait: ['Slide up'], imgpaste: ['Tap here to paste', { up: 1 }], imgsend: ['Tap the blue arrow', { up: 1 }], pic: ['Tap the picture'], save: ['Tap the down arrow'], copy: ['Tap copy'], mind: ['Tap the small picture'], pick: ['Tap your picture'], picknext: ['Tap Next'], paste: ['Tap here to paste', { up: 1 }], next: ['Tap Next'], popup: ['Tap this one'], settings: ['Tap Post'] },
  rant: { ready: ['Tap Ready-made RANT'], write: ['Tap Write my RANTs'], record: ['Tap Record my RANTs'], camera: ['Tap Allow', { pad: 4 }], mic: ['Tap Allow', { pad: 4 }], play: ['Tap Play video'], script: ['Tap to record', { up: 1 }], talk: ['Tap Stop when done', { up: 1 }], keep: ['Tap Keep', { up: 1 }], script2: ['Tap to record', { up: 1 }], finished: ['Tap here', { up: 1 }], review: ['Slide up'], make: ['Tap Make my RANT', { up: 1 }], copy: ['Tap Copy post'] },
};
// Where a picture without a ring should sit when it is cropped on a phone.
export const FOCUS = { 'thread/wait': 380, 'video/getting': 380, 'thread/posting': 420, 'thread/posted': 330, 'thread/final': 500, 'post/final': 500, 'thread/togpt': 300, 'thread/tofb': 300, 'rant/saving': 330, 'rant/writing': 260, 'rant/watch': 480, 'rant/making': 300, 'rant/done': 420, 'rant/script': 640, 'rant/script2': 640, 'rant/talk': 680, 'rant/keep': 600 };
