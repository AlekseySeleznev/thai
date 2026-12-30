/* Hearing the melody of a voice. detectPitch() comes from Alex's earlier project
 * "Pitch Runner" (shared/pitch-engine.js), where it was tested with real voices.
 * Nothing here gives marks: it only draws your line over the line of the word. */
const PITCH = { MIN_HZ: 70, MAX_HZ: 500, RMS_GATE: 0.010, CLARITY_GATE: 0.90, DECIM: 3 };

function detectPitch(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < PITCH.RMS_GATE) return 0;
  const D = PITCH.DECIM, n = Math.floor(buf.length / D), sr = sampleRate / D;
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < D; k++) s += buf[i * D + k]; x[i] = s / D; }
  const minLag = Math.max(2, Math.floor(sr / PITCH.MAX_HZ));
  const maxLag = Math.min(n - 2, Math.floor(sr / PITCH.MIN_HZ));
  if (maxLag <= minLag) return 0;
  const nsdf = new Float32Array(maxLag + 1);
  let top = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let r = 0, m = 0;
    for (let i = 0; i < n - lag; i++) { const a = x[i], b = x[i + lag]; r += a * b; m += a * a + b * b; }
    nsdf[lag] = m > 1e-12 ? 2 * r / m : 0;
    if (nsdf[lag] > top) top = nsdf[lag];
  }
  if (top < 0.5) return 0;                       // a breath or a rustle, not a voice
  const thr = top * PITCH.CLARITY_GATE;
  let lag = minLag;
  while (lag < maxLag && !(nsdf[lag] > 0 && nsdf[lag] >= nsdf[Math.max(minLag, lag - 1)])) lag++;
  for (; lag < maxLag; lag++) {
    if (nsdf[lag] > nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1] && nsdf[lag] >= thr) {
      const y0 = nsdf[lag - 1], y1 = nsdf[lag], y2 = nsdf[lag + 1], den = 2 * (2 * y1 - y0 - y2);
      const hz = sr / (lag + (Math.abs(den) > 1e-9 ? (y2 - y0) / den : 0));
      return hz < PITCH.MIN_HZ || hz > PITCH.MAX_HZ ? 0 : hz;
    }
  }
  return 0;
}

const Mic = (function () {
  let ctx, analyser, stream, buf;
  const can = !!(window.isSecureContext && navigator.mediaDevices && window.MediaRecorder);

  async function open() {
    if (stream && stream.active) return;
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false } });
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    buf = new Float32Array(2048);
    ctx.createMediaStreamSource(stream).connect(analyser);
  }
  function close() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
  }
  /* Waits for the voice (4 s at most) and stops by itself after a short silence.
     → { url: the recording, line: [{ t, hz }] } ; line is empty when nothing was heard */
  async function take(maxSeconds) {
    await open();
    const chunks = [], rec = new MediaRecorder(stream);
    rec.ondataavailable = e => chunks.push(e.data);
    const stopped = new Promise(r => { rec.onstop = r; });
    rec.start();
    const start = performance.now();
    let line = [], lastVoice = 0;
    await new Promise(done => {
      const timer = setInterval(() => {
        const now = (performance.now() - start) / 1000;
        analyser.getFloatTimeDomainData(buf);
        const hz = detectPitch(buf, ctx.sampleRate);
        if (hz) { line.push({ t: now, hz }); lastVoice = now; }
        if (line.length && line.length < 4 && now - lastVoice > 0.25) line = [];     // a click
        const quiet = line.length ? now - lastVoice > 0.6 : now > 4;
        if (quiet || now > (maxSeconds || 6)) { clearInterval(timer); done(); }
      }, 16);
    });
    rec.stop();
    await stopped;
    return { url: URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })), line };
  }
  return { can, take, close };
})();
