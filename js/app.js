/* The screens. One thing at a time: every screen has one picture and one main button. */
const app = document.getElementById('app');
const S = () => Store.s;
let RUN = 0;                       // leaving a session makes every waiting step of it stop

/* ---------- small helpers ---------- */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  kids.flat().forEach(k => { if (k != null && k !== false) e.append(k); });
  return e;
}
const show = (...kids) => { app.replaceChildren(...kids.flat().filter(Boolean)); };
const never = () => new Promise(() => {});
async function on(run, promise) { const v = await promise; return run === RUN ? v : never(); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[Math.floor(Math.random() * a.length)];

function pic(item, cls) {
  if (item.kind === 'phrase') {
    return h('div', { class: 'chips ' + (cls || '') }, item.chips.map(c => {
      const b = h('button', { class: 'chip', type: 'button', html: `<span class="pic">${c.pic}</span>`, 'aria-label': 'Hear this part' });
      b.append(h('span', { class: 'chip-tone', html: Tone.svg(c.tones) }));
      if (S().letters) b.append(h('span', { class: 'th', lang: 'th' }, c.th));
      b.addEventListener('click', () => Voice.play(c.key, c.th));
      return b;
    }));
  }
  return h('div', { class: 'pic ' + (cls || ''), html: item.pic });
}
const letters = item => S().letters && item.kind === 'word' ? h('p', { class: 'th', lang: 'th' }, item.th) : null;
const toneLine = (item, opt) => h('div', { class: 'tonebox', html: Tone.svg(item.tones, opt) });

/* The listen button. A small robot shows that this is not a real person yet. */
function listenButton(item, opt) {
  const b = h('button', { class: 'listen', type: 'button', 'aria-label': 'Listen' }, h('span', { class: 'ear', html: SPEAKER }), h('span', { class: 'robot', title: 'Computer voice: no real recording yet' }, '🤖'));
  b.go = async () => {
    b.classList.add('on');
    const kind = await Voice.play(item.key, item.th, opt);
    if (kind === 'stopped') return kind;
    b.classList.remove('on');
    b.classList.toggle('is-robot', kind === 'robot');
    b.classList.toggle('is-silent', kind === 'none');
    return kind;
  };
  b.classList.toggle('is-robot', opt && opt.who ? opt.who === 'robot' : !Voice.real(item.key).length);
  b.addEventListener('click', b.go);
  return b;
}
const SPEAKER = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18v12h8l12 9V9L16 18z" fill="currentColor"/><path d="M34 17c4 4 4 10 0 14M39 12c7 7 7 17 0 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';

/* English only while the finger is on it */
function peek(item) {
  const b = h('button', { class: 'peek', type: 'button' }, h('span', { class: 'off' }, 'Peek'), h('span', { class: 'en' }, item.en));
  const set = v => () => b.classList.toggle('open', v);
  b.addEventListener('pointerdown', set(true));
  ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(e => b.addEventListener(e, set(false)));
  b.addEventListener('keydown', e => { if (e.key === 'Enter') b.classList.toggle('open'); });
  b.addEventListener('contextmenu', e => e.preventDefault());
  return b;
}
const button = (text, cls, props) => h('button', Object.assign({ class: 'btn ' + (cls || ''), type: 'button' }, props), text);
const pressed = (...buttons) => new Promise(r => buttons.forEach((b, i) => b.addEventListener('click', () => r(i), { once: true })));

const PARTS = [['ear', '👂', 'Ear'], ['say', '🗣️', 'Say it'], ['new', '✨', 'New'], ['out', '🚪', 'Mission']];
function topBar(part, done, parts) {
  return h('header', { class: 'top' },
    h('button', { class: 'x', type: 'button', 'aria-label': 'Stop', onclick: home }, '✕'),
    h('ol', { class: 'parts' }, PARTS.filter(p => parts.includes(p[0])).map(p =>
      h('li', { class: p[0] === part ? 'now' : '', 'aria-label': p[2] }, h('span', {}, p[1]),
        h('i', { style: `--done:${p[0] === part ? done : parts.indexOf(p[0]) < parts.indexOf(part) ? 1 : 0}` })))));
}

/* Space = the main button, L = listen, 1-4 = the choices */
document.addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.target.matches('input, textarea')) return;
  const click = q => { const b = document.querySelector(q); if (b && !b.disabled) { e.preventDefault(); b.click(); } };
  if (e.code === 'Space') click('.btn.main');
  else if (e.code === 'KeyL') click('.listen');
  else if (/^Digit[1-4]$/.test(e.code)) click(`.card:nth-child(${e.code.slice(5)})`);
});

/* ---------- home ---------- */
function home() {
  RUN++; Voice.stop(); Mic.close();
  if (!S().sex) return onPhone() && !wantsBrowser ? install() : first();
  const days = S().days.length, did = S().days.includes(Store.today());
  const start = button(did ? 'Once more' : 'Start', 'main big', { onclick: () => session(false) });
  show(
    h('section', { class: 'home' },
      h('div', { class: 'count' }, h('b', {}, String(days)), h('span', {}, days === 1 ? 'day with Thai' : 'days with Thai')),
      h('div', { class: 'week', 'aria-hidden': 'true' }, lastDays(14).map(d => h('i', { class: S().days.includes(d) ? 'yes' : '' }))),
      h('p', { class: 'hello' }, did ? '✅' : '🙏'),
      Store.failed ? h('p', { class: 'hint' }, 'This browser does not save your progress. Is it a private window?') : null,
      start,
      button('Only 3 minutes', 'soft', { onclick: () => session(true) }),
      h('nav', {},
        h('button', { type: 'button', onclick: myWords }, h('span', {}, '🗂️'), 'My words'),
        h('button', { type: 'button', onclick: settings }, h('span', {}, '⚙️'), 'Settings'))));
  start.focus({ preventScroll: true });
}
function lastDays(n) {
  const out = [], d = new Date();
  for (let i = 0; i < n; i++) { out.unshift(Store.today(d.getTime())); d.setDate(d.getDate() - 1); }
  return out;
}
/* A phone keeps the progress best when the app is on the home screen (on an iPhone that is
   also a separate place, so it has to happen before the first lesson). */
let wantsBrowser = false;
const onPhone = () => /^https/.test(location.protocol) && matchMedia('(pointer: coarse)').matches && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
function install() {
  const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  const step = (icon, ...text) => h('li', {}, h('span', { html: icon }), h('p', {}, ...text));
  show(h('section', { class: 'first' }, h('p', { class: 'lead' }, 'First, put Thai on your home screen. Your progress is safest there.'),
    h('ol', { class: 'steps' },
      apple ? step(SHARE, 'Touch ', h('b', {}, 'Share')) : step('⋮', 'Open the ', h('b', {}, 'menu'), ' of the browser'),
      step('＋', h('b', {}, 'Add to Home Screen')),
      step('<img src="img/icon-180.png" alt="">', 'Open ', h('b', {}, 'Thai'), ' from there')),
    button('Stay in the browser', 'soft', { onclick: () => { wantsBrowser = true; first(); } })));
}
const SHARE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 30V7M15 15l9-9 9 9M16 21h-5v21h26V21h-5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* The very first screen: which polite ending is yours */
function first() {
  const choose = sex => () => { S().sex = sex; Store.save(); Store.keep(); home(); };
  const card = (sex, face) => {
    const p = Words.part('P', sex);
    return h('div', { class: 'choice' }, h('span', { class: 'face' }, face), h('b', { lang: 'th', class: 'th' }, p.th),
      h('button', { class: 'mini', type: 'button', 'aria-label': 'Listen', html: SPEAKER, onclick: () => Voice.play(p.key, p.th) }),
      button('This is me', '', { onclick: choose(sex) }));
  };
  show(h('section', { class: 'first' }, h('p', { class: 'lead' }, 'Men and women end polite sentences with different words. Which one is yours?'),
    h('div', { class: 'two' }, card('m', '👨'), card('f', '👩'))));
}

/* ---------- a session ---------- */
const MAX_REVIEWS = 20;            // never more in one day, whatever has piled up
const TOO_MANY = 25;               // with more waiting than this, no new words today

const card = id => S().cards[id];
function due() {
  const end = FSRS.morning(Date.now(), 1), now = Date.now();
  return Object.keys(S().cards).filter(id => card(id).due < end)
    .sort((a, b) => FSRS.recall(card(a), now) - FSRS.recall(card(b), now));
}
async function session(short) {
  Store.keep();
  const run = ++RUN, waiting = due();
  const fresh = !short && S().lessons < Words.lessons() && S().lastLesson !== Store.today() && waiting.length <= TOO_MANY;
  const reviews = waiting.slice(0, short ? 8 : MAX_REVIEWS);
  const has = { ear: true, say: reviews.length > 0, new: fresh, out: !!S().mission || S().lessons > 0 || fresh };
  const parts = PARTS.map(p => p[0]).filter(p => has[p]);
  await missionBack(run);
  await ear(run, short ? 8 : 20, parts);
  if (has.say) await sayIt(run, reviews, parts);
  Store.markDay();
  if (fresh) await lesson(run, parts);
  if (has.out) await mission(run, parts);
  finish(run);
}

/* ---------- 1. ear ---------- */
function earItem(id) { return Words.word(id, S().sex); }
function lineOf(step, id) {
  const e = EAR[step], strong = e.strong && e.strong.includes(id);
  if (e.cue === 'air') return { air: strong };
  if (e.cue === 'length') return { len: [strong ? 1 : 0.45] };
  return {};
}
async function ear(run, count, parts) {
  const me = S().ear;
  if (me.v !== EAR_VERSION) Object.assign(me, { v: EAR_VERSION, step: 0, hist: {} });
  if (!(me.hist[me.step] || []).length) await meet(run, me.step, parts);
  for (let i = 0; i < count; i++) {
    // mostly this step, sometimes an older one, so that nothing is lost
    const step = me.step > 0 && Math.random() < 0.3 ? Math.floor(Math.random() * me.step) : me.step;
    const ok = await earTrial(run, step, i / count, parts);
    me.trials++;
    const list = me.hist[step] = (me.hist[step] || []).concat(ok ? 1 : 0).slice(-20);
    Store.save();
    if (step === me.step && step < EAR.length - 1 && list.length >= 20 && list.reduce((a, b) => a + b, 0) >= 17) {
      me.step++;
      Store.save();
      if (i < count - 4) await meet(run, me.step, parts);
    }
  }
}
/* New sounds: touch each one before the exercise starts */
async function meet(run, step, parts) {
  for (const set of EAR[step].sets) {
    const heard = new Set(), go = button('Ready', 'main', { disabled: true });
    const who = Voice.same(set.map(id => earItem(id).key), true);
    const cards = set.map(id => {
      const w = earItem(id);
      const c = h('button', { class: 'card', type: 'button', 'aria-label': 'Listen' }, pic(w), toneLine(w, lineOf(step, id)), letters(w));
      c.addEventListener('click', async () => {
        cards.forEach(x => x.classList.remove('on'));
        c.classList.add('on');
        await Voice.play(w.key, w.th, { who });
        c.classList.remove('on'); c.classList.add('heard');
        heard.add(id);
        if (heard.size === set.length) go.disabled = false;
      });
      return c;
    });
    show(topBar('ear', 0, parts), h('section', { class: 'stage' }, h('p', { class: 'ask' }, 'Touch and listen'), h('div', { class: 'cards n' + set.length }, cards)), h('footer', {}, go));
    await on(run, pressed(go));
  }
}
async function earTrial(run, step, done, parts) {
  const set = one(EAR[step].sets), target = one(set), items = shuffle(set).map(earItem);
  const w = earItem(target), who = Voice.same(items.map(it => it.key), S().ear.trials < 100);
  const listen = listenButton(w, { who });
  const next = button('Next', 'main', { hidden: true });
  let picked;
  const cards = items.map(it => h('button', { class: 'card', type: 'button', 'aria-label': it.en }, pic(it), toneLine(it, lineOf(step, it.id)), letters(it)));
  const choice = new Promise(r => cards.forEach((c, i) => c.addEventListener('click', () => { if (picked == null) { picked = i; r(i); } })));
  show(topBar('ear', done, parts), h('section', { class: 'stage' }, listen, h('div', { class: 'cards n' + items.length }, cards)), h('footer', {}, next));
  await on(run, wait(250));
  listen.go();
  await on(run, choice);
  const right = items.findIndex(it => it.id === target), ok = picked === right;
  Voice.stop();
  cards[right].classList.add('right');
  if (ok) { await on(run, wait(650)); return true; }
  // Wrong: hear the one you chose, then the one it was
  cards[picked].classList.add('wrong');
  next.hidden = false;
  const go = pressed(next);
  (async () => {
    const mine = RUN, still = () => mine === RUN && next.isConnected;
    for (const i of [picked, right]) {
      await wait(300);
      if (!still()) return;
      cards[i].classList.add('on');
      await Voice.play(items[i].key, items[i].th, { who });
      cards[i].classList.remove('on');
    }
  })();
  await on(run, go);
  Voice.stop();
  return false;
}

/* ---------- 2. say it ---------- */
async function sayIt(run, ids, parts) {
  const queue = ids.slice(), again = {}, total = ids.length;
  let good = 0;
  while (queue.length) {
    const id = queue.shift(), ok = await sayCard(run, Words.item(id, S().sex), topBar('say', good / total, parts));
    if (!again[id]) S().cards[id] = FSRS.rate(card(id), ok ? 3 : 1);
    Store.save();
    if (ok || again[id] >= 2) good++;
    else { again[id] = (again[id] || 0) + 1; queue.splice(Math.min(3, queue.length), 0, id); }
  }
}
/* Picture → say it aloud → hear it → was it right? */
async function sayCard(run, item, head) {
  const listen = button('Listen', 'main');
  const stage = h('section', { class: 'stage' }, h('p', { class: 'ask' }, '🗣️ Say it'), pic(item, 'huge hush'), peek(item));
  show(head, stage, h('footer', {}, listen));
  await on(run, pressed(listen));
  const ear = listenButton(item), no = button('Not yet', 'soft'), yes = button('I said it', 'main');
  show(head, h('section', { class: 'stage' }, pic(item, 'huge'), item.kind === 'word' && toneLine(item), letters(item), h('div', { class: 'tools' }, ear, peek(item))),
    h('footer', { class: 'pair' }, no, yes));
  ear.go();
  const a = await on(run, pressed(no, yes));
  Voice.stop();
  return a === 1;
}

/* ---------- 3. new ---------- */
async function lesson(run, parts) {
  const n = S().lessons, L = Words.lesson(n), all = L.words.concat(L.phrases), steps = all.length + L.words.length + all.length;
  let i = 0;
  const head = () => topBar('new', i++ / steps, parts);
  for (const id of all) await meetWord(run, Words.item(id, S().sex), head());
  for (const id of shuffle(L.words)) await findIt(run, id, L.words, head());
  const missed = [];
  for (const id of shuffle(L.words).concat(L.phrases)) {
    const ok = await sayCard(run, Words.item(id, S().sex), head());
    S().cards[id] = FSRS.rate(null, ok ? 2 : 1);              // it comes back tomorrow
    if (!ok) missed.push(id);
  }
  S().lessons = n + 1;
  S().lastLesson = Store.today();
  Store.save();
  Mic.close();
  for (const id of missed) await sayCard(run, Words.item(id, S().sex), topBar('new', 1, parts));
}
async function meetWord(run, item, head) {
  const listen = listenButton(item), next = button('Next', 'main', { disabled: true });
  const box = item.kind === 'word' ? toneLine(item) : null;
  let times = 0;
  const inner = listen.go;
  const count = async () => { times++; if (times >= 2) next.disabled = false; };
  listen.addEventListener('click', count);
  show(head, h('section', { class: 'stage' }, pic(item, 'huge'), box, letters(item), h('div', { class: 'tools' }, listen, mine(run, item, box), peek(item)),
    h('p', { class: 'hint' }, 'Listen and say it, two times')), h('footer', {}, next));
  await on(run, wait(300));
  inner(); count();
  await on(run, pressed(next));
  Voice.stop();
}
/* Hear a word, find its picture */
async function findIt(run, id, among, head) {
  const w = Words.word(id, S().sex), listen = listenButton(w);
  const ids = shuffle(shuffle(among.filter(x => x !== id)).slice(0, 3).concat(id));
  const cards = ids.map(x => { const v = Words.word(x, S().sex); return h('button', { class: 'card', type: 'button', 'aria-label': v.en }, pic(v)); });
  show(head, h('section', { class: 'stage' }, listen, h('div', { class: 'cards n4' }, cards)), h('footer', {}));
  await on(run, wait(250));
  listen.go();
  for (;;) {
    const i = await on(run, pressed(...cards));
    if (ids[i] === id) { cards[i].classList.add('right'); await on(run, wait(650)); return; }
    cards[i].classList.add('wrong');
    listen.go();
  }
}
/* Your own voice next to the word: hear it back and see its line. No marks. */
function mine(run, item, box) {
  if (!Mic.can || item.kind !== 'word') return null;
  const b = h('button', { class: 'mic', type: 'button', 'aria-label': 'Record myself' }, '🎤');
  b.addEventListener('click', async () => {
    if (b.classList.contains('on')) return;
    Voice.stop();
    b.classList.add('on');
    try {
      const t = await Mic.take(5);
      const f = Tone.fit(t.line, item.tones, S().voice);
      if (f) {
        S().voice = S().voice.concat(Math.round(f.here)).slice(-12);
        Store.save();
        box.innerHTML = Tone.svg(item.tones, { mine: f.pts });
      }
      b.classList.toggle('empty', !f);
      const a = new Audio(t.url);
      a.onended = () => URL.revokeObjectURL(t.url);
      if (f) await a.play();
    } catch (e) { b.classList.add('empty'); }
    b.classList.remove('on');
  });
  return b;
}

/* ---------- 4. mission ---------- */
function newMission() {
  const done = S().missions.map(m => m.id);
  const known = Object.keys(S().cards).filter(id => id.startsWith('p:'));
  const fresh = known.filter(id => !done.includes(id));
  const latest = PHRASES.map(f => 'p:' + f.id).filter(id => fresh.includes(id)).pop();
  return latest || one(known);
}
async function mission(run, parts) {
  if (!S().mission) {
    const id = newMission();
    if (!id) return;
    S().mission = { id, date: Store.today() };
    Store.save();
  }
  const item = Words.item(S().mission.id, S().sex), listen = listenButton(item), ok = button("I'll do it", 'main');
  show(topBar('out', 0.5, parts), h('section', { class: 'stage' }, h('p', { class: 'ask' }, 'Say this to someone today'), pic(item, 'huge'), h('div', { class: 'tools' }, listen, peek(item))), h('footer', {}, ok));
  await on(run, wait(300));
  listen.go();
  await on(run, pressed(ok));
  Voice.stop();
}
/* The next day: how did it go? */
async function missionBack(run) {
  const m = S().mission;
  if (!m || m.date === Store.today()) return;
  const item = Words.item(m.id, S().sex), listen = listenButton(item);
  const yes = button('😀 They understood', 'main'), hard = button('🤔 It was hard', 'soft'), no = button('Not yet', 'soft');
  show(h('header', { class: 'top' }, h('button', { class: 'x', type: 'button', 'aria-label': 'Stop', onclick: home }, '✕')),
    h('section', { class: 'stage' }, h('p', { class: 'ask' }, 'Did you say it?'), pic(item, 'huge'), h('div', { class: 'tools' }, listen, peek(item))),
    h('footer', { class: 'stack' }, yes, hard, no));
  const a = await on(run, pressed(yes, hard, no));
  Voice.stop();
  if (a === 2) m.date = Store.today();                        // the same one again today
  else { S().missions.push({ id: m.id, date: m.date, ok: a === 0 }); S().mission = null; }
  Store.save();
}
function finish(run) {
  if (run !== RUN) return;
  const n = S().days.length;
  show(h('section', { class: 'done' }, h('p', { class: 'hello' }, '🎉'), h('div', { class: 'count' }, h('b', {}, String(n)), h('span', {}, n === 1 ? 'day with Thai' : 'days with Thai')),
    h('ul', { class: 'facts' },
      h('li', {}, h('span', {}, '🗂️'), h('b', {}, String(Object.keys(S().cards).filter(id => !id.startsWith('p:')).length)), 'words'),
      h('li', {}, h('span', {}, '🚪'), h('b', {}, String(S().missions.length)), 'missions')),
    button('Done', 'main big', { onclick: home })));
}

/* ---------- my words, settings ---------- */
function bar(title) {
  return h('header', { class: 'top' }, h('button', { class: 'x', type: 'button', 'aria-label': 'Back', onclick: home }, '✕'), h('h1', {}, title));
}
function myWords() {
  const ids = Object.keys(S().cards), words = ids.filter(id => !id.startsWith('p:')), phrases = ids.filter(id => id.startsWith('p:'));
  const row = id => { const it = Words.item(id, S().sex), l = listenButton(it); return h('li', {}, pic(it), l, peek(it)); };
  const tile = id => {
    const it = Words.item(id, S().sex);
    return h('button', { class: 'card', type: 'button', 'aria-label': it.en, onclick: () => Voice.play(it.key, it.th) }, pic(it), toneLine(it), letters(it));
  };
  show(bar('My words'), h('section', { class: 'list' },
    ids.length ? null : h('p', { class: 'hint' }, 'Your first five words come with the first lesson.'),
    h('div', { class: 'cards small' }, words.map(tile)), h('ul', { class: 'rows' }, phrases.map(row))));
}
function settings(text) {
  const s = S(), keys = recordingList(s.sex).map(x => x.key), have = keys.filter(k => Voice.real(k).length).length;
  const file = h('input', { type: 'file', accept: '.json', hidden: true });
  const note = h('p', { class: 'hint', role: 'status' }, typeof text === 'string' ? text : '');
  file.addEventListener('change', async () => {
    try { Store.restore(await file.files[0].text()); settings('Your progress is back.'); }
    catch (e) { note.textContent = 'This file is not a backup of this app. Nothing changed.'; }
    file.value = '';
  });
  const pick = (label, on, go) => h('button', { type: 'button', class: 'opt', 'aria-pressed': on ? 'true' : 'false', onclick: () => { go(); Store.save(); settings(); } }, label);
  show(bar('Settings'), h('section', { class: 'list set' },
    h('h2', {}, 'I say'), h('div', { class: 'opts th', lang: 'th' }, pick('ครับ', s.sex === 'm', () => { s.sex = 'm'; }), pick('ค่ะ', s.sex === 'f', () => { s.sex = 'f'; })),
    h('h2', {}, 'Thai letters'), h('div', { class: 'opts' }, pick('Hide', !s.letters, () => { s.letters = false; }), pick('Show', s.letters, () => { s.letters = true; })),
    h('h2', {}, 'Voices'), h('p', { class: 'hint' }, `${have} of ${keys.length} words and phrases have a real voice. ${Voice.robot ? 'The computer reads the others 🤖.' : 'This device has no Thai voice, so the others are silent.'}`),
    h('h2', {}, 'My progress'), h('div', { class: 'opts' }, button('Save a copy', 'soft', { onclick: Store.backup }), button('Bring back a copy', 'soft', { onclick: () => file.click() })), file, note,
    h('p', { class: 'hint' }, 'It is saved on this device after every answer. To go on with it on another one, save a copy here and bring it back there: the two are put together.'),
    h('p', { class: 'hint' }, h('a', { href: 'credits.html' }, 'Photos and voices: thank you'))));
}

home();
