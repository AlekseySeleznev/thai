/* Turns data.js into things the exercises can use (also used by record.html).
 * An item: { key, id, kind: 'word' | 'phrase', th, tones, en, pic, chips }.
 * key is the name of its sound file; ครับ/ค่ะ and ผม/ฉัน have their own files (-m, -f). */
const Words = (function () {
  const POLITE = {
    P: { m: { th: 'ครับ', tones: ['high'] }, f: { th: 'ค่ะ', tones: ['falling'] } },
    Q: { m: { th: 'ครับ', tones: ['high'] }, f: { th: 'คะ', tones: ['high'] } },
    I: { m: { th: 'ผม', tones: ['rising'] }, f: { th: 'ฉัน', tones: ['rising'] } },
  };
  const byId = {};
  WORDS.concat(EAR_WORDS).forEach(w => { byId[w.id] = w; });

  const picture = w => w.photo
    ? `<span class="photo"><img src="img/${w.photo}.jpg" alt="" draggable="false">${w.badge ? `<span class="badge">${w.badge}</span>` : ''}</span>` : w.pic;

  function part(id, sex) {
    if (POLITE[id]) {
      const v = POLITE[id][sex];
      return { id, key: id + '-' + sex, th: v.th, tones: v.tones, pic: byId[id === 'Q' ? 'P' : id].pic };
    }
    const w = byId[id] || EXTRA[id];
    if (!w) throw new Error('data.js: no word "' + id + '"');
    return { id, key: id, th: w.th, tones: w.tones, pic: picture(w) };
  }
  function word(id, sex) {
    const w = byId[id], p = part(id, sex);
    return { id, key: p.key, kind: 'word', th: p.th, tones: p.tones, en: w.en, pic: picture(w) };
  }
  function phrase(id, sex) {
    const f = PHRASES.find(x => x.id === id), chips = f.parts.map(p => part(p, sex));
    return {
      id: 'p:' + id, kind: 'phrase', en: f.en, chips,
      key: id + (f.parts.some(p => POLITE[p]) ? '-' + sex : ''),
      th: chips.map(c => c.th).join(''), tones: chips.flatMap(c => c.tones),
    };
  }
  const item = (id, sex) => id.startsWith('p:') ? phrase(id.slice(2), sex) : word(id, sex);
  const needs = f => f.parts.map(p => p === 'Q' ? 'P' : p === 'piece' ? 'thisone' : p).filter(p => !EXTRA[p]);

  const lessons = () => Math.ceil(WORDS.length / PER_LESSON);
  /* The new things of lesson n (0, 1, 2 …): five words, then at most two phrases
     (three from the fifth lesson on)
     whose words are all known by now; the others wait for the next lesson. */
  function lesson(n) {
    const waiting = PHRASES.slice();
    let phrases = [];
    for (let i = 0; i <= n; i++) {
      const known = new Set(WORDS.slice(0, (i + 1) * PER_LESSON).map(w => w.id));
      phrases = waiting.filter(f => needs(f).every(x => known.has(x))).slice(0, i === lessons() - 1 ? 9 : i < 4 ? 2 : 3);
      phrases.forEach(f => waiting.splice(waiting.indexOf(f), 1));
    }
    return {
      words: WORDS.slice(n * PER_LESSON, (n + 1) * PER_LESSON).map(w => w.id),
      phrases: phrases.map(f => 'p:' + f.id),
    };
  }
  return { word, phrase, item, lesson, lessons, part };
})();

/* Everything that needs a recording for one voice: used by the settings and by record.html */
function recordingList(sex) {
  // the ear exercise needs real voices most, so its words come first
  const ears = [...new Set(EAR.flatMap(e => e.sets.flat()))];
  const ids = ears.concat(WORDS.concat(EAR_WORDS).map(w => w.id).filter(id => !ears.includes(id)));
  const list = ids.map(id => Words.word(id, sex));
  if (sex === 'f') { const q = Words.part('Q', 'f'); list.splice(ears.length, 0, { id: 'Q', key: q.key, kind: 'word', th: q.th, tones: q.tones, en: 'the polite ending of a question', pic: q.pic }); }
  return list.concat(PHRASES.map(f => Words.phrase(f.id, sex)));
}
