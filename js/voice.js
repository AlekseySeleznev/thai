/* Playing Thai. Real recordings first; the computer's Thai voice only stands in
 * until there is one. RECORDINGS (recordings.js) says which files exist. */
const Voice = (function () {
  const player = new Audio();
  let robot = null, last = '', stopNow = null;
  function find() {
    const v = window.speechSynthesis ? speechSynthesis.getVoices().filter(x => /^th/i.test(x.lang)) : [];
    robot = v.find(x => /premium|enhanced/i.test(x.name)) || v[0] || null;
  }
  if (window.speechSynthesis) { find(); speechSynthesis.addEventListener('voiceschanged', find); }

  const names = () => Object.keys(window.RECORDINGS || {});
  const real = key => names().filter(n => RECORDINGS[n][key]);

  /* One voice that can say all these words. In the ear exercise the voice must not give
     the answer away, so a set is always said by the same one; the folders "native" and "native2"
     are a mix of many people and do not count. few = stay with the first voice (the beginning). */
  function same(keys, few) {
    const v = names().filter(n => !n.startsWith('native') && keys.every(k => RECORDINGS[n][k]));
    return v.length ? v[few ? 0 : Math.floor(Math.random() * v.length)] : 'robot';
  }
  function pick(key) {
    const v = real(key);
    if (!v.length) return '';
    const other = v.filter(n => n !== last);
    return (other.length ? other : v)[Math.floor(Math.random() * (other.length || v.length))];
  }
  function stop() {
    if (stopNow) stopNow();
    player.pause();
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  /* → a promise that ends with the sound: 'real', 'robot', 'none' or 'stopped' */
  function play(key, th, opt) {
    opt = opt || {};
    stop();
    const who = opt.who === 'robot' ? '' : opt.who || pick(key);
    return new Promise(done => {
      let over = false;
      const end = kind => { if (!over) { over = true; stopNow = null; done(kind); } };
      stopNow = () => end('stopped');
      if (who) {
        last = who;
        player.src = RECORDINGS[who][key];
        player.playbackRate = 1;
        player.onended = () => end('real');
        player.onerror = () => speak(th, end);
        player.play().catch(e => { if (e.name !== 'AbortError') speak(th, end); });
      } else speak(th, end);
    });
  }
  function speak(th, end) {
    if (!robot) { find(); if (!robot) return end('none'); }
    const u = new SpeechSynthesisUtterance(th);
    u.voice = robot; u.lang = robot.lang; u.rate = 0.8;
    u.onend = () => end('robot');
    u.onerror = () => end('none');
    speechSynthesis.speak(u);
    setTimeout(() => end('robot'), 1500 + th.length * 220);     // some browsers forget to say when it ends
  }
  return { play, stop, real, same, names, get robot() { return robot; } };
})();
