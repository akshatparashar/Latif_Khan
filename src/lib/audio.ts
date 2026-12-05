// One audio graph for the whole site:
//   live dholak recording ─┐
//   synthesised strokes  ──┼─► analyser ─► speakers
// The analyser feeds the drum-head visualiser in the Music section.

export type Stroke = 'bass' | 'treble' | 'tip' | 'both';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let liveEl: HTMLAudioElement | null = null;
let liveGain: GainNode | null = null;

function graph() {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.82;
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(analyser);
  analyser.connect(ctx.destination);
  return ctx;
}

/** Call from a click/tap so browsers allow sound. */
export function unlock() {
  const c = graph();
  if (c?.state === 'suspended') void c.resume();
}

export const getAnalyser = () => analyser;

/* ───────── live recording ───────── */
function live() {
  const c = graph();
  if (!c) return null;
  if (!liveEl) {
    liveEl = new Audio('/media/dholak-live.mp4');
    liveEl.loop = true;
    liveEl.preload = 'auto';
    liveEl.crossOrigin = 'anonymous';
    liveGain = c.createGain();
    liveGain.gain.value = 0;
    c.createMediaElementSource(liveEl).connect(liveGain).connect(master!);
  }
  return liveEl;
}

export function playLive() {
  const el = live();
  if (!el || !ctx || !liveGain) return;
  unlock();
  void el.play().catch(() => {});
  liveGain.gain.cancelScheduledValues(ctx.currentTime);
  liveGain.gain.setTargetAtTime(1, ctx.currentTime, 0.4); // fade in
}

export function stopLive() {
  if (!liveEl || !ctx || !liveGain) return;
  liveGain.gain.cancelScheduledValues(ctx.currentTime);
  liveGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25); // fade out, then pause
  const el = liveEl;
  window.setTimeout(() => { if (liveGain && liveGain.gain.value < 0.05) el.pause(); }, 1200);
}

/* ───────── synthesised strokes ───────── */
function tone(c: AudioContext, t: number, f0: number, f1: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(c: AudioContext, t: number, dur: number, freq: number, q: number, gain: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = buf;
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(master!);
  src.start(t);
}

export function strike(kind: Stroke, vol = 1) {
  const c = graph();
  if (!c) return;
  unlock();
  const t = c.currentTime + 0.005;
  if (kind === 'bass' || kind === 'both') {
    tone(c, t, 160, 62, 0.65, 0.9 * vol);
    tone(c, t, 320, 130, 0.08, 0.2 * vol, 'triangle');
    noise(c, t, 0.04, 900, 1, 0.18 * vol);
  }
  if (kind === 'treble' || kind === 'both') {
    tone(c, t, 540, 490, 0.3, 0.3 * vol);
    tone(c, t, 1080, 1010, 0.12, 0.1 * vol);
    noise(c, t, 0.05, 3200, 2, 0.28 * vol);
  }
  if (kind === 'tip') {
    noise(c, t, 0.05, 4300, 3, 0.42 * vol);
    tone(c, t, 780, 720, 0.07, 0.15 * vol, 'triangle');
  }
}
