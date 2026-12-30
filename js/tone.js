/* The five tones as lines. Height in semitones around your usual pitch. */
const Tone = (function () {
  const SHAPE = {
    mid:     [[0, 0], [0.7, -0.1], [1, -0.5]],
    low:     [[0, -1.4], [0.5, -2.6], [1, -3.2]],
    falling: [[0, 3.2], [0.3, 3.8], [0.65, 1.6], [1, -2.2]],
    high:    [[0, 1.2], [0.5, 1.2], [1, 3.6]],
    rising:  [[0, -1], [0.4, -3], [0.65, -2.2], [1, 2]],
  };
  const TOP = 5, BOTTOM = -4.4;
  const mean = t => SHAPE[t].reduce((a, p) => a + p[1], 0) / SHAPE[t].length;

  function smooth(p) {
    let d = 'M' + p[0].map(n => n.toFixed(1)).join(' ');
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      d += ' C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]]
        .map(n => n.toFixed(1)).join(' ');
    }
    return d;
  }
  /* opt.len: [0.5] draws a short sound; opt.air: a puff before it; opt.mine: your own line */
  function svg(tones, opt) {
    opt = opt || {};
    const H = 60, W = 64, GAP = 14, n = tones.length;
    const lens = tones.map((_, i) => (opt.len && opt.len[i]) || 1);
    const full = n * W + (n - 1) * GAP, pad = 12, left = opt.air ? 30 : pad;
    const y = st => 6 + (TOP - Math.max(BOTTOM, Math.min(TOP, st))) / (TOP - BOTTOM) * (H - 12);
    let x = left, out = '';
    out += `<line class="t-mid" x1="${left - 4}" x2="${left + full + 4}" y1="${y(0)}" y2="${y(0)}"/>`;
    if (opt.air) out += `<g class="t-air"><circle cx="8" cy="${y(0) - 7}" r="2.4"/><circle cx="16" cy="${y(0)}" r="3.2"/><circle cx="8" cy="${y(0) + 7}" r="2.4"/></g>`;
    tones.forEach((t, i) => {
      out += `<path class="t-line" d="${smooth(SHAPE[t].map(p => [x + p[0] * W * lens[i], y(p[1])]))}"/>`;
      x += W + GAP;
    });
    if (opt.mine && opt.mine.length > 1) {
      out += `<path class="t-mine" d="${smooth(opt.mine.map(p => [left + p[0] * full, y(p[1])]))}"/>`;
    }
    return `<svg class="tone" viewBox="0 0 ${left + full + pad} ${H}" style="--w:${left + full + pad}" aria-hidden="true">${out}</svg>`;
  }

  /* Your recording as a line that fits over the word: [[0..1, semitones], …].
     past = your usual pitch from earlier recordings, so that no test is needed first. */
  function fit(line, tones, past) {
    if (line.length < 5) return null;
    const med = a => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)];
    const mid = med(line.map(p => p.hz));
    const flat = line.map(p => { let h = p.hz; while (h > mid * 1.6) h /= 2; while (h < mid / 1.6) h *= 2; return { t: p.t, h }; });
    const want = tones.reduce((a, t) => a + mean(t), 0) / tones.length;
    const here = med(flat.map(p => p.h)) / Math.pow(2, want / 12);
    const base = past.length >= 4 ? med(past.concat(here)) : here;
    const t0 = flat[0].t, span = Math.max(0.05, flat[flat.length - 1].t - t0), N = 14, pts = [];
    for (let i = 0; i <= N; i++) {
      const c = t0 + span * i / N;
      const near = flat.filter(p => Math.abs(p.t - c) <= Math.max(0.03, span / N));
      if (near.length) pts.push([i / N, 12 * Math.log2(med(near.map(p => p.h)) / base)]);
    }
    return { pts, here };
  }
  return { svg, fit };
})();
