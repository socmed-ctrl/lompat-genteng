// Efek dan musik disintesis; hanya teriakan emak-emak yang memakai berkas (master/teriak.py).
let ctx, out, musik, noise, mati = false, ketuk = 0, berikut = 0, jalan = false, nadaDasar = 0;
export const aktif = () => ctx?.state === 'running';
export function mulai() {
  if (!ctx) {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = mati ? 0 : 0.6; out.connect(ctx.destination);
    musik = ctx.createGain(); musik.gain.value = 0.32; musik.connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (let i = 0; i < 8; i++) fetch(`aset/teriak${i}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { klip[i] = b; }).catch(() => {});
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
export function bisu() { mati = !mati; if (out) out.gain.value = mati ? 0 : 0.6; return mati; }
function amplop(vol, at, dur, ke = out) { const g = ctx.createGain(); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur); g.connect(ke); return g; }
function desis(vol, dur, type, f0, f1, at, ke) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur); s.connect(f).connect(amplop(vol, at, dur, ke)); s.start(at, Math.random() * 0.5); s.stop(at + dur); }
function nada(vol, dur, type, f0, f1, at, ke) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); o.connect(amplop(vol, at, dur, ke)); o.start(at); o.stop(at + dur); }
const klip = [];
// Teriakan dari gang: makin jauh makin pelan, dan terdengar dari sisi tempat emaknya berdiri.
export function teriak(i, jarak, kiri) { if (!aktif() || !klip[i]) return; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = klip[i]; s.playbackRate.value = 0.96 + Math.random() * 0.1; g.gain.value = 1.5 / (1 + jarak * 0.045); p.pan.value = Math.max(-0.8, Math.min(0.8, kiri)); s.connect(g).connect(p).connect(out); s.start(); musik.gain.setTargetAtTime(0.14, ctx.currentTime, 0.05); musik.gain.setTargetAtTime(0.32, ctx.currentTime + Math.min(2.4, s.buffer.duration), 0.3); }
const S = {
  lempar: (t) => desis(0.4, 0.5, 'bandpass', 500, 2400, t),
  gagak: (t) => { for (const k of [0, 0.24, 0.5]) { nada(0.2, 0.17, 'sawtooth', 920, 560, t + k); desis(0.2, 0.15, 'bandpass', 1700, 1000, t + k); } },
  desir: (t) => { for (let i = 0; i < 6; i++) desis(0.16, 0.06, 'highpass', 2600, 2000, t + i * 0.075); },
  kena: (t, j) => { desis(0.55, 0.1, 'lowpass', 2200, 300, t); nada(0.5, 0.16, 'sine', 210, 70, t); if (j === 'ember') nada(0.3, 0.3, 'triangle', 480, 300, t); if (j === 'burung') S.gagak(t + 0.05); if (j === 'layangan') desis(0.35, 0.25, 'highpass', 1800, 3600, t); },
  gedebuk: (t, j) => { if (j === 'ember') for (const k of [0, 0.13, 0.24]) nada(0.28, 0.14, 'triangle', 430, 260, t + k); else if (j === 'kardus') desis(0.4, 0.13, 'lowpass', 700, 150, t); else for (const k of [0, 0.1]) nada(0.22, 0.07, 'square', 620, 330, t + k); },
  langkah: (t, d) => { const v = 0.85 + Math.random() * 0.3; if (d === 'genteng') { nada(0.09, 0.06, 'triangle', 1150 * v, 620 * v, t); desis(0.13, 0.05, 'bandpass', 2300 * v, 1300, t); } else if (d === 'seng') { nada(0.12, 0.13, 'square', 260 * v, 190, t); desis(0.16, 0.12, 'bandpass', 1500, 800, t); } else desis(0.17, 0.06, 'lowpass', 900 * v, 260, t); },
  loncat: (t) => { nada(0.2, 0.17, 'sine', 300, 640, t); desis(0.12, 0.14, 'bandpass', 700, 1900, t); },
  loncat2: (t) => { nada(0.2, 0.2, 'sine', 470, 980, t); desis(0.14, 0.2, 'bandpass', 900, 2600, t); },
  terjang: (t) => desis(0.42, 0.26, 'bandpass', 600, 3400, t),
  selip: (t) => desis(0.3, 0.5, 'bandpass', 1900, 700, t),
  panjat: (t) => { desis(0.2, 0.1, 'lowpass', 1100, 300, t); nada(0.16, 0.16, 'triangle', 220, 330, t + 0.06); },
  mendarat: (t, v) => { nada(Math.min(0.5, 0.12 + v * 0.025), 0.13, 'sine', 130, 48, t); desis(Math.min(0.4, v * 0.03), 0.1, 'lowpass', 1500, 300, t); },
  sangkut: (t) => { desis(0.4, 0.22, 'lowpass', 2400, 400, t); nada(0.2, 0.25, 'sawtooth', 260, 120, t); },
  koin: (t, k) => { const f = 880 * 2 ** ((k % 8) / 12); nada(0.14, 0.08, 'square', f, f, t); nada(0.14, 0.22, 'square', f * 1.5, f * 1.5, t + 0.07); },
  retak: (t) => { for (let i = 0; i < 4; i++) desis(0.25, 0.05, 'highpass', 1500 + i * 500, 1200, t + i * 0.07); },
  runtuh: (t) => { desis(0.6, 0.5, 'lowpass', 1800, 120, t); nada(0.4, 0.4, 'sawtooth', 110, 35, t); },
  jatuh: (t) => { nada(0.35, 0.5, 'triangle', 620, 90, t); nada(0.6, 0.22, 'sine', 120, 40, t + 0.42); },
  titik: (t) => [523, 659, 784].forEach((f, i) => nada(0.2, 0.25, 'triangle', f, f, t + i * 0.09)),
  finis: (t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nada(0.24, 0.4, 'square', f, f, t + i * 0.13)),
  kalah: (t) => [392, 349, 311, 262].forEach((f, i) => nada(0.24, 0.4, 'square', f, f * 0.98, t + i * 0.2)),
  taruh: (t) => { desis(0.3, 0.07, 'lowpass', 1400, 300, t); nada(0.25, 0.09, 'sine', 170, 80, t); desis(0.24, 0.06, 'lowpass', 1300, 300, t + 0.13); },
  pilih: (t) => nada(0.16, 0.08, 'square', 620, 820, t),
};
export const bunyi = (n, d) => { if (aktif() && S[n]) S[n](ctx.currentTime, d); };
// Irama kendang koplo sederhana dengan bas dan suling pentatonik.
const KENDANG = 'D..t.tD.D.t.Dt.t', BAS = [0, 0, 7, 0, 5, 5, 0, -5], SULING = [0, 3, 5, 7, 5, 3, 0, -2, 0, 5, 7, 10, 7, 5, 3, 5], f = (n) => 220 * 2 ** (n / 12);
export function main(ya, level = 0) { jalan = ya; nadaDasar = [0, 2, -3, 4, -1][level % 5]; if (ctx) berikut = Math.max(berikut, ctx.currentTime + 0.05); }
export function detak() {
  if (!jalan || !aktif()) return;
  if (berikut < ctx.currentTime - 0.3) berikut = ctx.currentTime;
  while (berikut < ctx.currentTime + 0.15) {
    const k = ketuk % 16, bar = Math.floor(ketuk / 16), t = berikut, c = KENDANG[k];
    if (c === 'D') nada(0.8, 0.2, 'sine', 125, 62, t, musik);
    if (c === 't') { nada(0.45, 0.07, 'triangle', 430, 310, t, musik); desis(0.25, 0.04, 'bandpass', 2200, 1600, t, musik); }
    if (k % 2 === 0) desis(0.12, 0.03, 'highpass', 7000, 6500, t, musik);
    if (k % 4 === 0) { const n = f(BAS[(bar * 4 + k / 4) % 8] + nadaDasar) / 2; nada(0.55, 0.26, 'triangle', n, n, t, musik); }
    if (k % 2 === 0 && bar % 4 > 1) { const n = f(SULING[(bar % 2) * 8 + k / 2] + nadaDasar) * 2; nada(0.16, 0.2, 'triangle', n, n * 1.004, t, musik); }
    berikut += 60 / 132 / 4; ketuk++;
  }
}
