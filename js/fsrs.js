/* When to show a card again: FSRS-5 with its standard weights, two buttons
 * (1 = not yet, 3 = I said it). A card is { s: stability in days,
 * d: difficulty 1-10, last: time, due: time, reps, lapses }. */
const FSRS = (function () {
  const w = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
             1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const DAY = 864e5, F = 19 / 81, C = -0.5;
  const KEEP = 0.9;            // the chance to still know it on the day it comes back
  const MAX_DAYS = 365;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const d0 = g => clamp(w[4] - Math.exp(w[5] * (g - 1)) + 1, 1, 10);

  function recall(card, now) {
    const t = Math.max(0, (now - card.last) / DAY);
    return Math.pow(1 + F * t / card.s, C);
  }
  function days(s) {
    return clamp(Math.round(s / F * (Math.pow(KEEP, 1 / C) - 1)), 1, MAX_DAYS);
  }
  /* The card comes back in the morning of its day, not at the exact hour */
  function morning(now, n) {
    const d = new Date(now);
    d.setHours(4, 0, 0, 0);
    if (d.getTime() > now) d.setDate(d.getDate() - 1);
    d.setDate(d.getDate() + n);
    return d.getTime();
  }
  function rate(card, g, now) {
    now = now || Date.now();
    let s, d, reps = 1, lapses = 0;
    if (!card) {
      s = w[g - 1];
      d = d0(g);
    } else {
      reps = card.reps + 1;
      lapses = card.lapses + (g === 1 ? 1 : 0);
      const r = recall(card, now);
      d = card.d - w[6] * (g - 3) * (10 - card.d) / 9;
      d = clamp(w[7] * d0(4) + (1 - w[7]) * d, 1, 10);
      if (now - card.last < DAY / 2) {
        s = card.s * Math.exp(w[17] * (g - 3 + w[18]));
      } else if (g === 1) {
        s = Math.min(card.s, w[11] * Math.pow(card.d, -w[12]) * (Math.pow(card.s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r)));
      } else {
        s = card.s * (1 + Math.exp(w[8]) * (11 - card.d) * Math.pow(card.s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1));
      }
    }
    s = clamp(s, 0.1, 36500);
    return { s, d, last: now, due: morning(now, g === 1 ? 1 : days(s)), reps, lapses };
  }
  return { rate, recall, days, morning };
})();
