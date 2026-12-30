/* What you have done, saved in this browser under one key. */
const Store = (function () {
  const KEY = 'thai.v1';
  const EMPTY = {
    v: 1, sex: '', letters: false,
    cards: {},                 // progress of words and phrases (FSRS)
    lessons: 0, lastLesson: '',
    days: [],                  // every day with Thai; a break takes nothing away
    ear: { step: 0, trials: 0, hist: {} },
    mission: null,             // { id, date }
    missions: [],              // { id, date, ok }
    voice: [],                 // your usual pitch, from the last recordings
  };
  let failed = false, s = load();
  function load() {
    let text = null;
    try { text = localStorage.getItem(KEY); return Object.assign(structuredClone(EMPTY), JSON.parse(text || '{}')); }
    catch (e) {
      try { if (text) localStorage.setItem(KEY + '.broken', text); } catch (e2) { /* no storage at all */ }   // never lose it silently
      return structuredClone(EMPTY);
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); failed = false; } catch (e) { failed = true; }
  }
  /* Ask the browser never to clean this up by itself. It may say no; a home screen app gets a yes most easily. */
  async function keep() {
    try { return await navigator.storage.persisted() || await navigator.storage.persist(); } catch (e) { return false; }
  }
  function today(now) {
    const d = new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function markDay() {
    const t = today();
    if (!s.days.includes(t)) s.days.push(t);
    save();
  }
  /* On a phone the share sheet opens (Files, a message to yourself …), on a computer the file is downloaded */
  async function backup() {
    const file = new File([JSON.stringify(s)], 'thai-' + today() + '.json', { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function restore(text) {
    const n = JSON.parse(text);
    if (!n || n.v !== 1 || typeof n.cards !== 'object' || !Array.isArray(n.days)) throw new Error('not a backup');
    s = merge(s, Object.assign(structuredClone(EMPTY), n));
    save();
  }
  /* Two devices, one progress: nothing is lost, the newer answer about a word wins. */
  function merge(a, b) {
    const m = structuredClone(a), more = b.ear.trials > a.ear.trials;
    for (const [id, c] of Object.entries(b.cards)) if (!m.cards[id] || c.last > m.cards[id].last) m.cards[id] = c;
    m.sex = a.sex || b.sex;
    if (!a.sex) m.letters = b.letters;
    m.lessons = Math.max(a.lessons, b.lessons);
    m.lastLesson = a.lastLesson > b.lastLesson ? a.lastLesson : b.lastLesson;
    m.days = [...new Set(a.days.concat(b.days))].sort();
    if (more) m.ear = b.ear;
    const done = new Set(a.missions.map(x => x.id + x.date));
    m.missions = a.missions.concat(b.missions.filter(x => !done.has(x.id + x.date))).sort((x, y) => x.date < y.date ? -1 : 1);
    m.mission = a.mission || b.mission;
    if (m.mission && m.missions.some(x => x.id === m.mission.id && x.date === m.mission.date)) m.mission = null;
    if (b.voice.length > a.voice.length) m.voice = b.voice;
    return m;
  }
  return { get s() { return s; }, get failed() { return failed; }, save, keep, today, markDay, backup, restore };
})();
