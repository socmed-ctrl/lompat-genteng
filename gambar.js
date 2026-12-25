// Rupa kampung: tekstur foto, rumah model 3D (master Higgsfield), dan bentuk rute yang dihitung.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { acak, puncak } from './dunia.js';
import { MEDAN } from './medan.js';
import { siapSandal } from './sandal.js';
import { tanam } from './tanaman.js';
import { RINGAN } from './ringan.js';
import { pasangSpanduk } from './spanduk.js';
import { BERSAMA } from './rupa-rintangan.js';

export const SUASANA = {
  pagi: { foto: 'pagi', kali: [1.2, 1.4, 1.75], atas: 0x2f7fd0, kabut: 0xb4cfe4, matahari: 0xffdfb4, kuat: 5.2, langit: 0xb5d5fa, tanah: 0x9a8570, isi: 0.6, pajan: 1.12, arah: [0.75, 0.5, -0.45], jauh: 190, lampu: 0, haze: 0.22, hangat: [1.03, 1, 0.96] },
  siang: { foto: 'pagi', kali: [1.05, 1.4, 1.95], atas: 0x2277d4, kabut: 0xa9cdea, matahari: 0xfff3dc, kuat: 6, langit: 0xb8dcff, tanah: 0xa08c74, isi: 0.65, pajan: 1.08, arah: [0.45, 0.85, 0.3], jauh: 210, lampu: 0, haze: 0.12, hangat: [1.01, 1, 0.98] },
  sore: { foto: 'sore', kali: [1.45, 1.2, 1.05], atas: 0x5c5f92, kabut: 0xe0a07c, matahari: 0xffa658, kuat: 6.4, langit: 0xc4a8e8, tanah: 0xa87058, isi: 0.75, pajan: 0.95, arah: [-0.7, 0.3, -0.65], jauh: 185, lampu: 0.35, haze: 0.75, hangat: [1.03, 1, 0.97] },
  senja: { foto: 'sore', kali: [1.0, 1.0, 1.3], atas: 0x3f4688, kabut: 0xa07c96, matahari: 0xff9a66, kuat: 4.4, langit: 0xa8a0e8, tanah: 0x786470, isi: 1.15, pajan: 1.05, arah: [0.6, 0.24, -0.75], jauh: 170, lampu: 0.7, haze: 0.8, hangat: [1.02, 0.98, 1.03] },
  malam: { foto: 'malam', kali: [0.75, 0.95, 1.6], atas: 0x0a0f22, kabut: 0x222d4c, matahari: 0x9db8ff, kuat: 2.4, langit: 0x7c98e0, tanah: 0x5a4a48, isi: 1.1, pajan: 1.25, arah: [0.5, 0.7, -0.4], jauh: 150, lampu: 1, haze: 0.12, hangat: [0.98, 1, 1.05] },
  subuh: { foto: 'sore', kali: [0.5, 0.52, 0.85], atas: 0x18204a, kabut: 0x6f6488, matahari: 0xffb48c, kuat: 2.3, langit: 0x8c94e0, tanah: 0x584858, isi: 1.05, pajan: 1.2, arah: [0.55, 0.28, -0.7], jauh: 175, lampu: 1, haze: 0.6, hangat: [1, 0.99, 1.04] },
};

let A; // aset yang sudah dimuat: tekstur foto dan model rumah
export async function siapAset() {
  if (A) return A;
  const T = new THREE.TextureLoader(), G = new GLTFLoader(), a = {};
  const tek = async (n, warna = true, ulang = true) => { const t = await T.loadAsync(`aset/${n}.webp`); if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (warna) t.colorSpace = THREE.SRGBColorSpace; a[n] = t; return t; };
  const model = async (n) => { const [g, t] = await Promise.all([G.loadAsync(`aset/${n}.glb`), tek(n), tek(n + '-n', false)]); t.flipY = a[n + '-n'].flipY = false; g.scene.traverse((o) => { if (o.isMesh) a[n + '3d'] = o.geometry; }); const m = MEDAN[n]; a[n + '3d'].translate(-m.p[0], m.u[1] / 2 - m.p[1], -m.p[2]);
    for (const k of ['jauh', 'bayang']) { const q = new THREE.BufferGeometry(); for (const [x, y] of Object.entries(a[n + '3d'].attributes)) q.setAttribute(x, y); q.setIndex(RINGAN[n][k]); a[n + k] = q; } };
  await Promise.all([...['genteng', 'plester', 'beton', 'seng', 'tanah', 'fasad1', 'fasad2', 'langit-pagi', 'langit-sore', 'langit-malam'].map((n) => tek(n)), ...['genteng-n', 'seng-n', 'beton-n', 'tanah-n', 'plester-n', 'fasad1-n', 'fasad2-n', 'fasad1-k', 'fasad2-k'].map((n) => tek(n, false)), ...['rumah1', 'rumah2', 'ruko', 'masjid'].map(model)]);
  a.sandal = await siapSandal(); return (A = a);
}
function kanvas(n, gambar) {
  const c = document.createElement('canvas'); c.width = c.height = n; gambar(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const KULIT = () => { const t = kanvas(512, (c, n) => { const r = acak(9); c.fillStyle = '#8d7a66'; c.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(48,36,26,${0.15 + r() * 0.35})` : `rgba(196,178,152,${0.1 + r() * 0.3})`; c.fillRect(r() * n, r() * n, 2 + r() * 5, 14 + r() * 60); } for (let y = 0; y < n; y += 34) { c.fillStyle = 'rgba(38,28,20,.55)'; c.fillRect(0, y + r() * 6, n, 4); c.fillStyle = 'rgba(214,196,168,.35)'; c.fillRect(0, y + 8, n, 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };
const LINGKAR = () => kanvas(512, (c, n) => { const r = acak(4); c.fillStyle = '#c79d68'; c.fillRect(0, 0, n, n); for (let i = 26; i > 0; i--) { c.strokeStyle = i % 2 ? 'rgba(110,70,34,.75)' : 'rgba(232,200,150,.6)'; c.lineWidth = 3 + r() * 4; c.beginPath(); c.ellipse(n / 2 + 8, n / 2 - 6, i * 9.4, i * 9.2, 0, 0, 7); c.stroke(); } c.strokeStyle = 'rgba(70,42,20,.8)'; for (let i = 0; i < 9; i++) { const a = r() * 6.3; c.lineWidth = 2 + r() * 3; c.beginPath(); c.moveTo(n / 2 + 8, n / 2 - 6); c.lineTo(n / 2 + Math.cos(a) * n * 0.4, n / 2 + Math.sin(a) * n * 0.4); c.stroke(); } c.strokeStyle = '#5b4632'; c.lineWidth = 20; c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 9, 0, 7); c.stroke(); });
let M;
function bahan() {
  if (M) return M;
  const pbr = (n, kasar, relief = 1, o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kasar, ...(n && { map: A[n], normalMap: A[n + '-n'], normalScale: new THREE.Vector2(relief, relief) }), ...o });
  const lipatan = kanvas(256, (c, n) => { const r = acak(3); c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, n, n); c.filter = 'blur(7px)'; for (let i = 0; i < 26; i++) { const x = r() * n; c.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,.34)' : 'rgba(255,255,255,.6)'; c.lineWidth = 4 + r() * 12; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (r() - 0.5) * 50, n * 0.5, x + (r() - 0.5) * 90, n); c.stroke(); } });
  return (M = {
    genteng: pbr('genteng', 0.82, 1.1), plester: pbr('plester', 0.92), beton: pbr('beton', 0.88, 1.2), tanah: pbr('tanah', 0.95, 1.6),
    fasad1: pbr('fasad1', 1, 1, { roughnessMap: A['fasad1-k'] }), fasad2: pbr('fasad2', 1, 1, { roughnessMap: A['fasad2-k'] }),
    seng: pbr('seng', 0.5, 1.2, { metalness: 0.35 }), tandon: pbr('plester', 0.48, 1.4), cat: pbr('seng', 0.55, 1.2), polos: pbr(null, 0.7), rinci: pbr(null, 0.6), kain: pbr(null, 0.95, 1, { map: lipatan, side: THREE.DoubleSide }),
    kulit: pbr(null, 0.95, 1, { map: KULIT(), bumpMap: KULIT(), bumpScale: 3 }), lingkar: pbr(null, 0.85, 1, { map: LINGKAR() }),
    lampu: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    nyala1: new THREE.MeshBasicMaterial({ vertexColors: true, map: A.fasad1 }), nyala2: new THREE.MeshBasicMaterial({ vertexColors: true, map: A.fasad2 }),
  });
}
// Rumah model digambar berkelompok; bagian bawah digelapkan karena gang sempit jarang kena cahaya.
function bahanRumah(n) {
  const m = new THREE.MeshStandardMaterial({ map: A[n], normalMap: A[n + '-n'], roughness: 0.9, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTeduh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTeduh = mix(.5, 1., smoothstep(0., .42, position.y));'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTeduh;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTeduh;'); };
  return m;
}

// Pengumpul bentuk: semua yang berbahan sama digabung menjadi satu mesh.
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), warna = new THREE.Color();
class Tumpuk {
  constructor() { this.isi = {}; this.pot = []; }
  tambah(b, g, x, y, z, w = 0xffffff, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (b === 'kain') for (let i = 0, p = g.attributes.position; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) + 0.5, p.getY(i) + 1);
    g.applyMatrix4(m4.compose(new THREE.Vector3(x, y, z), q4.setFromEuler(e4.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    warna.set(w); const n = g.attributes.position.count, c = new Float32Array(n * 3), teduh = b === 'plester' || b === 'fasad1' || b === 'fasad2';
    for (let i = 0; i < n; i++) { const v = teduh ? 0.5 + 0.5 * Math.min(1, Math.max(0, g.attributes.position.getY(i) / 3.2)) : 1; c[i * 3] = warna.r * v; c[i * 3 + 1] = warna.g * v; c[i * 3 + 2] = warna.b * v; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    // Dipecah per petak supaya yang di luar pandangan tidak ikut digambar.
    (this.isi[b === 'tanah' ? b : `${b}|${Math.floor(x / 34)}|${Math.floor(z / 34)}`] ||= []).push(g);
  }
  // Balok dengan tekstur berukuran meter.
  balok(b, x, y, z, w, h, d, c, u = 3, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const ny = Math.abs(n.getY(i)) > 0.5, nx = Math.abs(n.getX(i)) > 0.5;
      uv.setXY(i, (nx ? p.getZ(i) : p.getX(i)) / u + x * 0.13, (ny ? p.getZ(i) : p.getY(i) - h / 2) / u + (ny ? z * 0.17 : 0));
    }
    this.tambah(b, g, x, y, z, c, 0, ry, 0);
  }
  jadi(induk, bayang = true, petak = null) {
    for (const [k, gs] of Object.entries(this.isi)) {
      const b = k.split('|')[0];
      const m = new THREE.Mesh(mergeGeometries(gs), bahan()[b]);
      m.castShadow = bayang && !['tanah', 'lampu', 'rinci', 'genteng', 'nyala1', 'nyala2'].includes(b); m.receiveShadow = !['lampu', 'kain'].includes(b); induk.add(m); if (b !== 'tanah') { m.geometry.computeBoundingSphere(); petak?.push({ m, c: m.geometry.boundingSphere.center, r: m.geometry.boundingSphere.radius, j: b === 'rinci' ? 78 : 0 }); } gs.forEach((g) => g.dispose());
    }
  }
}
// Bidang dari titik-titik keliling, uv diberikan per titik.
function bidang(titik, uv) {
  const g = new THREE.BufferGeometry(), p = [], u = [];
  for (let i = 1; i < titik.length - 1; i++) for (const k of [0, i, i + 1]) { p.push(...titik[k]); u.push(...uv[k]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
}
const CAT = [0xf1e6c8, 0xcfe4e2, 0xf0d2cb, 0xf4f3ee, 0xe2ecf2, 0xf3e6b8, 0xdcdad2];
const nada = (r, g, b) => new THREE.Color(r, g, b), GENTENG = [nada(1.25, 1.2, 1.15), nada(1.05, 0.95, 0.9), nada(1.4, 1.25, 1.1), nada(0.9, 0.82, 0.78), nada(1.15, 1.15, 1.2)];
const SENG = [nada(1, 1.05, 1.1), nada(0.75, 0.95, 0.85), nada(1.2, 1.2, 1.2), nada(1.1, 0.8, 0.65)], DAK = [nada(1.75, 1.72, 1.65), nada(1.5, 1.5, 1.5), nada(1.85, 1.7, 1.5), nada(1.45, 1.55, 1.5)];
// Dinding foto. Tiap lajur tekstur = satu rumah selebar 2,9 m; jendela dalam pecahan lajur (u0, u1, v0, v1).
const LAJUR1 = [0xe9e0c4, 0x86b9b9, 0xe3bdb8, 0xe6e4dc], PASANG = [[0, 1], [2, 0], [0, 3], [0, 2]];
const JENDELA1 = [[[0.49, 0.66], [0.74, 0.92]], [[0.54, 0.87]], [[0.49, 0.67], [0.75, 0.93]], [[0.57, 0.82]]], JENDELA2 = [[[0.1, 0.41], [0.59, 0.89]], [[0.3, 0.68]], [[0.09, 0.39], [0.59, 0.88]], [[0.28, 0.7]]];
function dinding(T, x, z, ww, dd, h, kol, r, nyala) {
  const k2 = PASANG[kol][r() < 0.5 ? 0 : 1], m = Math.max(1, Math.round(h / 3.1)), t = h / m;
  for (const [nx, nz, pj, sisi] of [[0, 1, ww, dd], [0, -1, ww, dd], [1, 0, dd, ww], [-1, 0, dd, ww]]) {
    const n = Math.max(1, Math.round(pj * 2 / 2.9)), l = pj * 2 / n, geser = r() < 0.5 ? 0 : 1;
    const petak = (b, a0, a1, y0, y1, u0, u1, v0, v1, w, luar = 0) => { const p = (a, y) => [x + nx * (sisi + luar) + nz * a, y, z + nz * (sisi + luar) - nx * a]; T.tambah(b, bidang([p(a0, y0), p(a1, y0), p(a1, y1), p(a0, y1)], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), 0, 0, 0, w); };
    for (let lt = 0; lt < m; lt++) for (let i = 0; i < n; i++) {
      const a = -pj + i * l, y = lt * t, bawah = lt === 0, c = bawah ? kol : k2, U = (u) => (c + 0.006 + u * 0.988) / 4, b = bawah ? 'fasad1' : 'fasad2', v0 = bawah ? 0.004 : 0.08, v1 = v0 + 0.62;
      const pintu = bawah && (i + geser) % 2 === 0, balik = !bawah && (i + geser) % 2;
      if (bawah && !pintu) { petak(b, a, a + l / 2, y, y + t, U(1), U(0.47), v0, v1, 0xffffff); petak(b, a + l / 2, a + l, y, y + t, U(0.47), U(1), v0, v1, 0xffffff); }
      else petak(b, a, a + l, y, y + t, U(balik ? 1 : 0), U(balik ? 0 : 1), v0, v1, 0xffffff);
      if (nyala && (pintu || !bawah)) for (const [p, q] of (bawah ? JENDELA1 : JENDELA2)[c]) { if (r() > nyala * 0.6) continue; const w0 = bawah ? 0.265 : 0.31, w1 = bawah ? 0.44 : 0.53, f = (e) => a + l * (balik ? 1 - e : e), Y = (e) => y + t * (e - v0) / 0.62; petak(bawah ? 'nyala1' : 'nyala2', f(balik ? q : p), f(balik ? p : q), Y(w0), Y(w1), U(balik ? q : p), U(balik ? p : q), w0, w1, NYALA, 0.015); }
      if (pintu && r() < 0.6) T.balok('seng', x + nx * (sisi + 0.45) + nz * (a + l * 0.24), y + t * 0.78, z + nz * (sisi + 0.45) - nx * (a + l * 0.24), nx ? 0.95 : 1.5, 0.05, nx ? 1.5 : 0.95, SENG[Math.floor(r() * 4)], 1.5);
    }
  }
}
const NYALA = nada(9, 5, 1.9);

// Genteng timbul: tiap keping punya lengkung di sisi kanan dan bibir bawah yang menindih keping di bawahnya, pas dengan tekstur foto.
const LAJUR = [[0, 0], [0.62, 0], [0.7, 0.03], [0.82, 0.055], [0.94, 0.03]], KEPING = 0.24, BARIS = 0.3;
function gentengTimbul(k, p, q, n, miring) {
  const pos = [], uv = [], ix = [], arah = k > 0 ? -1 : 1, kol = Math.ceil(2 * q / KEPING), us = []; for (let i = 0; i <= kol; i++) for (const [f, t] of LAJUR) { const u = (i + f) * KEPING; if (u < 2 * q) us.push([u, t]); } us.push([2 * q, 0]);
  const nx = n / miring, ny = p / miring; let m = 0;
  for (let b = 0; b * BARIS < miring; b++) {
    const v0 = b * BARIS, v1 = Math.min(miring, v0 + BARIS);
    for (const [v, angkat] of [[v0, -0.004], [v0, 0.036], [v1, 0.004]]) for (const [u, t] of us) { const s = v / miring, a = t + angkat; pos.push(k * (p * (1 - s) + nx * a), n * s + ny * a, k * q + arah * u * 1); uv.push(u / 2.4, v / 2.4 + (v === v1 ? -0.0008 : 0.0008)); }
    const L = us.length; for (const c of [0, 1]) for (let i = 0; i < L - 1; i++) { const e = m + c * L + i; ix.push(e, e + 1, e + L, e + 1, e + L + 1, e + L); } m += 3 * L;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

function rumah(T, s, r) {
  const { x, z, w, d, h } = s, kol = Math.floor(r() * 4), cat = s.jenis === 'tembok' ? 0xd8d2c4 : LAJUR1[kol];
  if (s.jenis === 'batang') { // batang kelapa tegak, dipotong rata sebagai pijakan
    const j = s.w * 1.12; T.tambah('kulit', BATANG, x, h / 2 - 0.02, z, nada(1, 0.96, 0.92), 0, r() * 6, 0, j, h - 0.04, j); T.tambah('lingkar', PIRING, x, h, z, 0xffffff, 0, r() * 6, 0, j * 1.01);
    for (let k = h - 0.5; k > 1; k -= 0.55) T.tambah('kulit', CINCIN, x, k, z, 0x9a8a78, Math.PI / 2, 0, 0, j * 1.05 + (h - k) * 0.012 * j);
    if (T.nyala) T.tambah('lampu', BOLA, x + s.w * 0.9, h + 0.03, z, 0xffd98a, 0, 0, 0, 0.07);
    return;
  }
  if (s.jenis === 'tembok' && D_NO >= 2 && s.i % 2) { // batang rebah sebagai titian
    T.tambah('kulit', BATANG, x, h - w, z, 0xffffff, Math.PI / 2, 0, 0, w, d * 2, w); for (const k of [-1, 1]) { T.tambah('lingkar', PIRING, x, h - w, z + k * d, 0xffffff, k * Math.PI / 2, 0, 0, w); T.balok('polos', x, (h - w) / 2, z + k * (d - 0.5), 0.3, h - w, 0.3, 0x6b4a2c); T.balok('polos', x, h - w * 1.75, z + k * (d - 0.5), 1.5, 0.16, 0.22, 0x5a3d24); }
    return;
  }
  if (s.jenis === 'tembok') {
    T.balok('plester', x, h / 2 - 0.06, z, w * 2 - 0.16, h - 0.12, d * 2 - 0.1, cat);
    T.balok('beton', x, h - 0.07, z, w * 2, 0.14, d * 2, DAK[0]);
    return;
  }
  const o = s.jenis === 'dak' ? 0.12 : 0.42, ww = w - o, dd = d - o;
  dinding(T, x, z, ww, dd, h - 0.02, kol, r, T.nyala);
  if (s.jenis === 'dak') {
    const lantai = DAK[Math.floor(r() * 4)];
    T.balok('beton', x, h - 0.09, z, w * 2, 0.18, d * 2, lantai, 4.2);
    // Bibir rendah di tepi: penanda batas, tidak menghalangi lari.
    for (const [a, b, c, e] of [[0, d - 0.07, w * 2, 0.14], [0, -d + 0.07, w * 2, 0.14], [w - 0.07, 0, 0.14, d * 2], [-w + 0.07, 0, 0.14, d * 2]]) T.balok('plester', x + a, h + 0.04, z + b, c, 0.1, e, 0xf1efe8);
    return;
  }
  // Pelana: dua lereng genteng, bubungan, dan dinding segitiga.
  const Z = s.jenis === 'pelanaZ', p = Z ? w : d, q = Z ? d : w, n = s.naik, ry = Z ? 0 : Math.PI / 2, miring = Math.hypot(p, n), U = 2.4;
  const wg = GENTENG[Math.floor(r() * GENTENG.length)], wu = nada(0.42 * wg.r, 0.17 * wg.g, 0.09 * wg.b), b = 'genteng';
  for (const k of [1, -1]) {
    const a = [[k * p, 0, k * q], [k * p, 0, -k * q], [0, n, -k * q], [0, n, k * q]], uv = [[0, 0], [2 * q / U, 0], [2 * q / U, miring / U], [0, miring / U]];
    T.tambah(b, gentengTimbul(k, p, q, n, miring), x, h, z, wg, 0, ry);
    T.tambah('polos', bidang(a.map((v) => [v[0], v[1] - 0.12, v[2]]).reverse(), uv), x, h, z, 0x6b4a35, 0, ry);
    T.tambah('polos', new THREE.BoxGeometry(0.06, 0.2, q * 2), x + (Z ? k * p : 0), h - 0.07, z + (Z ? 0 : k * p), 0xe9e2d2, 0, ry);
    T.tambah('plester', bidang([[-(p - o), -0.2, k * (q - o)], [p - o, -0.2, k * (q - o)], [0, n - 0.14, k * (q - o)]].sort((c, e) => k * (c[0] - e[0]) * (c[1] === e[1] ? 1 : 0)), [[0, 0], [1, 0], [0.5, 0.5]]), x, h, z, cat, 0, ry);
  }
  for (let t = -q + 0.2; t < q; t += 0.4) T.tambah('polos', UBIN, x + (Z ? 0 : t), h + n - 0.01, z + (Z ? t : 0), wu, Math.PI / 2, 0, Z ? 0 : Math.PI / 2, 1);
}
const BATANG = new THREE.CylinderGeometry(1, 1.06, 1, 22, 1, true), PIRING = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), CINCIN = new THREE.TorusGeometry(0.985, 0.03, 5, 22);
let D_NO = 0;
const UBIN = new THREE.CylinderGeometry(0.13, 0.16, 0.44, 8);
const BOLA = new THREE.IcosahedronGeometry(1, 1), SILINDER = new THREE.CylinderGeometry(1, 1, 1, 28), KOTAK = new THREE.BoxGeometry(1, 1, 1);

function hiasan(T, s, r) {
  const y = (a, b) => puncak(s, a, b);
  if (r() < 0.32) { // antena TV
    const ax = s.x + (s.jenis === 'pelanaZ' ? 0 : (r() < 0.5 ? 1 : -1) * (s.w - 0.35)), az = s.z + (s.jenis === 'pelanaZ' ? (r() < 0.5 ? 1 : -1) * (s.d - 0.35) : 0), h0 = y(ax, az), a = r() * 3;
    T.tambah('rinci', SILINDER, ax, h0 + 1.1, az, 0x9aa0a6, 0, 0, 0, 0.025, 2.2, 0.025);
    T.tambah('rinci', KOTAK, ax, h0 + 2.1, az, 0xb8bec4, 0, a, 0, 1.3, 0.03, 0.03);
    for (let k = -2; k <= 2; k++) T.tambah('rinci', KOTAK, ax + Math.cos(a) * k * 0.28, h0 + 2.1, az - Math.sin(a) * k * 0.28, 0xb8bec4, 0, a, 0, 0.02, 0.02, 0.75 - Math.abs(k) * 0.08);
  }
  if (s.jenis === 'dak' && r() < 0.5) { // pot tanaman di tepi
    const px = s.x + (r() < 0.5 ? 1 : -1) * (s.w - 0.35), n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const pz = s.z + s.d - 0.5 - k * 0.55; T.tambah('rinci', SILINDER, px, s.h + 0.16, pz, 0xb85c38, 0, 0, 0, 0.16, 0.32, 0.16); T.pot.push({ x: px, z: pz, y: s.h + 0.22, t: 0.75 + r() * 0.5, jenis: 'pot' }); }
  }
  if (s.isi && s.jenis === 'dak' && r() < 0.55) toren(T, s.x + (r() - 0.5) * s.w, s.h, s.z + (r() - 0.5) * s.d, r());
  if (s.isi && s.jenis === 'dak' && r() < 0.4) jemur(T, s.x, s.z + (r() - 0.5) * s.d, s.w - 0.4, s.h + 1.7, s.h, r);
}
function toren(T, x, y, z, v) {
  const c = v < 0.55 ? 0xd9691f : v < 0.8 ? 0x2a5c9c : 0xc9cdcc;
  T.balok('beton', x, y + 0.2, z, 1.2, 0.4, 1.2, DAK[1], 3);
  T.tambah('tandon', SILINDER, x, y + 1, z, c, 0, 0, 0, 0.56, 1.2, 0.56);
  for (const k of [0.6, 0.9, 1.2, 1.45]) T.tambah('tandon', SILINDER, x, y + k, z, c, 0, 0, 0, 0.6, 0.07, 0.6);
  T.tambah('tandon', new THREE.SphereGeometry(0.56, 14, 5, 0, 7, 0, 1.57), x, y + 1.6, z, c, 0, 0, 0, 1, 0.45, 1);
  T.tambah('tandon', SILINDER, x, y + 1.88, z, 0x30343a, 0, 0, 0, 0.17, 0.08, 0.17);
}
const BAJU = [0xe23b3b, 0xffffff, 0x2a62c9, 0xffcf3f, 0x35a06a, 0xf07ab0, 0x30343a, 0xff8a3c];
function jemur(T, x, z, w, y, alas, r) {
  for (const k of [-1, 1]) T.tambah('polos', SILINDER, x + k * w, (y + alas) / 2 + 0.05, z, 0xb08a4a, 0, 0, 0, 0.045, y - alas + 0.2, 0.045);
  T.tambah('polos', KOTAK, x, y, z, 0xf2f2f2, 0, 0, 0, w * 2, 0.02, 0.02);
  for (let a = -w + 0.5; a < w - 0.3; a += 0.72 + r() * 0.2) {
    const c = BAJU[Math.floor(r() * BAJU.length)], h = 0.55 + r() * 0.2;
    if (r() < 0.6) T.tambah('kain', bidang([[-0.42, 0, 0], [-0.42, -0.2, 0.02], [-0.25, -0.24, 0.03], [-0.25, -h, 0.09], [0.25, -h, 0.07], [0.25, -0.24, 0.02], [0.42, -0.2, 0], [0.42, 0, 0]].reverse(), Array(8).fill([0, 0])), x + a, y, z, c, r() * 0.2 - 0.1);
    else T.tambah('kain', bidang([[-0.3, -h - 0.05, 0.08], [0.3, -h, 0.05], [0.3, 0, 0], [-0.3, 0, 0]], Array(4).fill([0, 0])), x + a, y, z, c, r() * 0.2 - 0.1);
  }
}
// Langit foto: dipasang mengelilingi kubah berpasangan cermin supaya tidak ada sambungan, lalu melebur ke warna kabut di cakrawala.
function langit(S) {
  const u = { foto: { value: A['langit-' + S.foto] }, atas: { value: new THREE.Color(S.atas) }, kabut: { value: new THREE.Color(S.kabut) }, sinar: { value: new THREE.Color(S.matahari) }, arah: { value: new THREE.Vector3(...S.arah).normalize() }, malam: { value: S.lampu === 1 ? 1 : 0 }, kali: { value: new THREE.Vector3(...S.kali) }, bola: { value: 1 }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: u,
    vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform sampler2D foto; uniform vec3 atas,kabut,sinar,arah; uniform vec3 kali; uniform float malam,bola,t;
      void main(){ vec3 d=normalize(v); float e=asin(clamp(d.y,-1.,1.))/1.5708, a=(atan(d.x,d.z)-atan(arah.x,arah.z))/3.14159+t*.0004; a=1.-abs(mod(a+1.,2.)-1.);
        vec3 c=textureLod(foto,vec2(clamp(.5+a*.48,.02,.98),clamp(e*2.1+.14,.01,.99)),0.).rgb*kali; c=mix(c,atas,smoothstep(.34,.5,e)); c=mix(kabut,c,smoothstep(-.005,.06,e));
        float s=max(dot(d,arah),0.); c*=1.25; c+=sinar*(pow(s,10.)*.2+pow(s,90.)*.5)*(1.-malam*.6); c=mix(c,sinar*(malam>.5?2.:14.),smoothstep(.9988,.9993,s)*bola*smoothstep(-.005,.02,d.y)); if(bola<.5&&d.y<0.) c=mix(kabut,vec3(.2,.17,.14)*(malam>.5?.25:1.),smoothstep(0.,-.15,d.y));
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

// Halaman masjid level terakhir: paving, tangga, tempat sandal jemaah, dan lampu serambi. Titik adegan disimpan di W.adegan.
function halamanMasjid(T, g, M0, W) {
  const x = M0.x, d = M0.z + 12.8, KER = nada(2.1, 2.05, 1.95);
  T.balok('beton', x, 0.02, d + 8, 24, 0.06, 17, nada(1.5, 1.46, 1.4), 4.2);
  for (let i = -11; i <= 11; i++) T.balok('polos', x + i, 0.052, d + 8, 0.03, 0.012, 17, 0x5c574e);
  for (let i = 0; i < 17; i++) T.balok('polos', x, 0.052, d + i, 24, 0.012, 0.03, 0x5c574e);
  for (const [z, l, h, w] of [[d + 0.45, 1.1, 0.17, 7], [d - 0.35, 1.1, 0.36, 6.4], [d - 0.85, 0.7, 0.55, 5.8], [d - 2.2, 2.3, 0.79, 5.2]]) { T.balok('beton', x, h / 2, z, w, h, l, KER, 3); T.balok('polos', x, h - 0.02, z + l / 2 + 0.012, w, 0.045, 0.03, 0x1d6a47); }
  const pasang = []; for (let i = 0; i < 9; i++) pasang.push([x + (i < 5 ? -3 + i * 0.42 : 1.4 + (i - 5) * 0.42), 0.18, d + 0.55 + (i % 3) * 0.12, (i * 1.7 % 1 - 0.5) * 0.7, i]);
  const o = new THREE.Object3D(), C = [0x7a4a2a, 0x2b2b30, 0x4a6a3a, 0x8a2c2c, 0x3a4a7a]; // sandal jemaah lain
  const s1 = new THREE.InstancedMesh(A.sandal.badan, new THREE.MeshStandardMaterial({ roughness: 0.7 }), 9), s2 = new THREE.InstancedMesh(A.sandal.tali, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), 9);
  pasang.forEach(([a, b, c, q, i]) => { o.position.set(a, b, c); o.rotation.set(-Math.PI / 2, 0, q); o.scale.setScalar(0.3); o.updateMatrix(); for (const s of [s1, s2]) { s.setMatrixAt(i, o.matrix); s.setColorAt(i, warna.set(C[(i + (s === s2 ? 1 : 0)) % 5])); } }); s1.castShadow = true; g.add(s1, s2);
  const L = new THREE.PointLight(0xffc27a, 60, 16, 1.7); L.position.set(x, 4, d + 0.6); g.add(L); T.tambah('lampu', BOLA, x, 4.1, d - 0.2, nada(8, 5, 2.4), 0, 0, 0, 0.14);
  const bawa = new THREE.Group(); bawa.add(new THREE.Mesh(A.sandal.badan, A.sandal.mBadan), new THREE.Mesh(A.sandal.tali, A.sandal.mTali)); bawa.children[0].castShadow = true; bawa.scale.setScalar(0.31); bawa.visible = false; g.add(bawa);
  W.adegan = { x, depan: d, bawa, taruh: new THREE.Vector3(x + 0.12, 0.365, d - 0.12) };
}

// Tiang bendera titik simpan berdiri di pojok luar, menjauhi tempat datang dan tempat meloncat berikutnya.
function tiang(s, n) { const kx = s.arah[0] || (Math.abs(n.x - s.x) < 0.05 ? 1 : -Math.sign(n.x - s.x)), kz = s.arah[0] || n.arah[0] ? (s.arah[0] && n.arah[0] ? 1 : s.arah[0] ? 1 : -1) : -1, x = s.x + (s.arah[0] && n.arah[0] ? -kx : kx) * (s.w - 0.18), z = s.z + kz * (s.d - 0.18); return { x, z, y: puncak(s, x, z), kx: Math.sign(x - s.x) }; }

export function buatRupa(D) {
  const S = SUASANA[D.L.waktu], g = new THREE.Group(), T = new Tumpuk(), r = acak(D.L.benih * 31 + 5), W = {};
  bahan(); T.nyala = S.lampu; D_NO = D.L.no;
  g.add(W.langit = langit(S));
  const { bx, bz } = D.batas, lx = bx[1] - bx[0] + 260, lz = bz[1] - bz[0] + 260, cx = (bx[0] + bx[1]) / 2, cz = (bz[0] + bz[1]) / 2;
  T.balok('tanah', cx, -0.25, cz, lx, 0.5, lz, nada(0.95, 0.88, 0.8), 6);
  W.rapuh = []; W.mBahaya = new THREE.MeshBasicMaterial({ color: 0xff2015 });
  for (const s of D.jalur) {
    if (s.rapuh) { // atap rapuh: dinding diam, papan atas bisa runtuh
      dinding(T, s.x, s.z, s.w - 0.3, s.d - 0.3, s.h - 1.6, Math.floor(r() * 4), r, T.nyala); T.balok('beton', s.x, s.h - 1.6, s.z, s.w * 2 - 0.5, 0.12, s.d * 2 - 0.5, DAK[1], 4.2);
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) T.balok('polos', s.x + a * (s.w - 0.5), s.h - 0.9, s.z + b * (s.d - 0.5), 0.14, 1.5, 0.14, 0x7a5a38);
      const t = new Tumpuk(), G = new THREE.Group(); G.position.set(s.x, s.h, s.z);
      // Tanda bahaya: seng merah, bingkai belang merah putih, silang putih, dan lampu merah berkedip di pojok.
      t.balok('cat', 0, -0.05, 0, s.w * 2, 0.1, s.d * 2, nada(1.9, 0.13, 0.1), 1.6);
      for (const [pj, tetap, z] of [[s.w, s.d, 0], [s.d, s.w, 1]]) { const n = Math.round(pj * 2 / 0.5), l = pj * 2 / n; for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const a = -pj + (i + 0.5) * l, b = q * (tetap - 0.13); t.balok('polos', z ? b : a, 0.02, z ? a : b, z ? 0.26 : l, 0.05, z ? l : 0.26, i % 2 ? 0xf4f1ea : 0xc4101a); } }
      { const sd = Math.atan2(s.w - 0.5, s.d - 0.5), pj = Math.hypot(s.w - 0.5, s.d - 0.5) * 2; for (const q of [-1, 1]) t.balok('polos', 0, 0.015, 0, 0.3, 0.03, pj, 0xf4f1ea, 3, q * sd); }
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = new THREE.Mesh(BOLA, W.mBahaya); m.scale.setScalar(0.13); m.position.set(a * (s.w - 0.13), 0.14, b * (s.d - 0.13)); G.add(m); }
      t.jadi(G); g.add(G); W.rapuh.push({ s, g: G }); continue;
    }
    rumah(T, s, r); if (s.jenis !== 'tembok' && s.jenis !== 'batang' && r() < 0.6) hiasan(T, s, r);
  }
  for (const h of D.halangan) toren(T, h.x, h.bawah, h.z, h.warna);
  for (const j of D.jemuran) { const q = acak(j.benih * 1e6 | 0); jemur(T, j.x, j.z, j.w, j.y, j.y - 1.75, q); }
  tanam(g, [...D.pohon, ...T.pot], r);
  // Rumah pengisi: tiap model satu kelompok. Yang jauh di belakang kamera tidak digambar.
  W.rumah = ['rumah1', 'rumah2', 'ruko'].map((n) => {
    const U = MEDAN[n].u, isi = D.isi.filter((s) => s.mdl === n).map((s) => { const q = s.putar % 2, m = new THREE.Matrix4().compose(new THREE.Vector3(s.x, 0, s.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.putar * Math.PI / 2), new THREE.Vector3(2 * (q ? s.d : s.w) / U[0], s.tm / U[1], 2 * (q ? s.w : s.d) / U[2])), v = 0.86 + s.rona * 0.26; return { x: s.x, z: s.z, m, c: nada(v, v * (0.97 + (s.rona * 7 % 1) * 0.06), v * (0.93 + (s.rona * 13 % 1) * 0.12)) }; });
    // Tiga tingkat: rinci di dekat kamera, ringan di kejauhan, dan sangat ringan khusus bayangan di sekitar pemain.
    const bh = bahanRumah(n), buat = (k, bhn) => { const o = new THREE.InstancedMesh(A[n + k], bhn, Math.max(1, isi.length)); o.frustumCulled = false; o.setColorAt(0, nada(1, 1, 1)); g.add(o); return o; };
    const L = [buat('3d', bh), buat('jauh', bh), buat('bayang', new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))]; L[0].receiveShadow = L[1].receiveShadow = true; L[2].castShadow = true; return { L, isi };
  });
  W.saring = (kam, ax, az, jauh) => { for (const { L, isi } of W.rumah) {
    const k = [0, 0, 0], taruh = (i, s) => { L[i].setMatrixAt(k[i], s.m); if (i < 2) L[i].setColorAt(k[i], s.c); k[i]++; };
    for (const s of isi) { const dx = s.x - kam.x, dz = s.z - kam.z, j = Math.hypot(dx, dz); if (j < 60) taruh(2, s); if (j > jauh + 6 || (j > 14 && (dx * ax + dz * az) / j < 0.42 - 6 / j)) continue; taruh(j < 55 ? 0 : 1, s); }
    L.forEach((o, i) => { o.count = k[i]; o.instanceMatrix.needsUpdate = true; if (i < 2) o.instanceColor.needsUpdate = true; });
  } };

  // Tiang listrik dan kabel melintas gang.
  const kabel = [];
  for (let i = 1; i < D.jalur.length - 1; i += 3) {
    const s = D.jalur[i], a = [s.x - s.w - 0.8, s.z + s.d + 0.4], b = [s.x + s.w + 1.1, s.z - s.d - 0.5], t = s.h + 5.6;
    for (const [x, z] of [a, b]) { if (D.dekat(x, z).some((q) => Math.abs(q.x - x) < q.w && Math.abs(q.z - z) < q.d) || D.celah.some((q) => Math.abs(q.x - x) < q.w + 0.3 && Math.abs(q.z - z) < q.d + 0.3)) continue; T.tambah('polos', SILINDER, x, t / 2, z, 0x77716a, 0, 0, 0, 0.1, t, 0.1); T.tambah('polos', KOTAK, x, t - 0.3, z, 0x5a4a3a, 0, 0.6, 0, 1.3, 0.09, 0.09); }
    for (const o of [-0.4, 0, 0.4]) { let v; for (let k = 0; k <= 12; k++) { const f = k / 12, n = [a[0] + (b[0] - a[0]) * f + o, t - 0.25 - Math.sin(Math.PI * f) * 0.6, a[1] + (b[1] - a[1]) * f]; if (v) kabel.push(...v, ...n); v = n; } }
  }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(kabel, 3)); g.add(new THREE.LineSegments(kg, new THREE.LineBasicMaterial({ color: 0x1c1c22 })));

  // Untaian lampu dan bendera segitiga di tepi atap rute; malam hari menjadi penunjuk jalan.
  D.jalur.forEach((s, i) => {
    if (s.jenis === 'tembok' || s.jenis === 'batang' || s.rapuh) return;
    if (S.lampu === 1) for (const k of [-1, 1]) for (let t = -1; t <= 1; t += 0.5) { const ez = s.z + t * (s.d - 0.1), ex = s.x + k * (s.w - 0.1); T.tambah('lampu', BOLA, ex, puncak(s, ex, ez) + 0.16, ez, [0xffd98a, 0xff8f6b, 0x9fe3ff][(i + Math.round(t * 2) + 4) % 3], 0, 0, 0, 0.075); }
    if (s.titik) { const { x, z, y } = tiang(s, D.jalur[i + 1]); T.tambah('polos', SILINDER, x, y + 1.6, z, 0xf4f1e8, 0, 0, 0, 0.05, 3.2, 0.05); }
  });
  // Bendera titik simpan
  W.bendera = D.jalur.filter((s) => s.titik).map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.8, 8, 1).translate(0.63, 0, 0), new THREE.MeshStandardMaterial({ color: 0xb9bcc6, side: THREE.DoubleSide, roughness: 0.8 })); { const t = tiang(s, D.jalur[s.i + 1]); m.position.set(t.x, t.y + 2.75, t.z); m.scale.x = t.kx; } m.castShadow = true; g.add(m); return { s, m }; });

  pasangSpanduk(g, T, D, S, SILINDER);

  // Garis akhir: gapura merah putih.
  const f = D.jalur.at(-1), gy = f.h, gz = f.z - 1.5;
  for (const k of [-1, 1]) { T.balok('plester', f.x + k * 2.6, gy + 1.8, gz, 0.6, 3.6, 0.6, 0xf7f4ee); T.balok('polos', f.x + k * 2.6, gy + 0.5, gz, 0.72, 1, 0.72, 0xd8232a); T.tambah('polos', new THREE.ConeGeometry(0.55, 0.8, 4), f.x + k * 2.6, gy + 4, gz, 0xd8232a, 0, Math.PI / 4); }
  T.balok('polos', f.x, gy + 3.35, gz, 5.8, 0.18, 0.5, 0xd8232a);
  const papan = kanvas(512, (c, n) => { c.fillStyle = '#d8232a'; c.fillRect(0, 0, n, n); c.fillStyle = '#fff'; c.font = '800 330px "Fira Sans Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.scale(0.62, 1); c.fillText('FINIS', n / 2 / 0.62, n / 2 + 20); c.restore(); });
  const pm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 0.12), new THREE.MeshStandardMaterial({ map: papan, emissive: 0xffffff, emissiveMap: papan, emissiveIntensity: 0.3 })); pm.position.set(f.x, gy + 2.75, gz); pm.castShadow = true; g.add(pm);

  // Masjid di belakang garis akhir sebagai penanda arah.
  const akhir = D.L.waktu === 'subuh', M0 = D.masjid, mj = new THREE.Mesh(akhir ? A.masjid3d : A.masjidjauh, bahanRumah('masjid')); mj.scale.setScalar(27); mj.position.set(M0.x, 0, M0.z); mj.castShadow = mj.receiveShadow = true; g.add(mj);
  if (akhir) halamanMasjid(T, g, M0, W);
  W.petak = []; T.jadi(g, true, W.petak);

  // Lampu gang: bola lampu dan genangan cahaya hangat di tanah serta kaki dinding.
  if (S.lampu) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), h = k.createRadialGradient(64, 64, 0, 64, 64, 64); h.addColorStop(0, 'rgba(255,255,255,1)'); h.addColorStop(0.35, 'rgba(255,255,255,.35)'); h.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = h; k.fillRect(0, 0, 128, 128);
    const buat = (geo, u) => { const o = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: nada(1, 0.55, 0.2).multiplyScalar(u * S.lampu), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide }), D.isi.length); o.frustumCulled = false; g.add(o); return o; };
    const redup = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb *= 1. - smoothstep(fogNear, fogFar, vFogDepth);'); };
    const lantai = buat(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), 0.75), tembok = buat(new THREE.PlaneGeometry(4.6, 3.6), 0.8), o = new THREE.Object3D(); let n = 0;
    for (const s of D.isi) { if (s.rona < 0.3) continue; const x = s.x, z = s.z + s.d * 0.93; o.position.set(x, 0.06, z + 1); o.updateMatrix(); lantai.setMatrixAt(n, o.matrix); o.position.set(x, 1.35, z); o.updateMatrix(); tembok.setMatrixAt(n++, o.matrix); }
    lantai.count = tembok.count = n; lantai.material.onBeforeCompile = tembok.material.onBeforeCompile = redup;
  }

  // Layangan di langit.
  W.layangan = [];
  for (let i = 0; i < (S.lampu === 1 ? 3 : 9); i++) {
    const c = [0xe23b3b, 0xffcf3f, 0x35a06a, 0x2a62c9, 0xffffff][i % 5], G = new THREE.Group();
    G.add(new THREE.Mesh(bidang([[0, 1.1, 0], [-0.85, 0.2, 0], [0, -1, 0], [0.85, 0.2, 0]], Array(4).fill([0, 0])), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.25 })));
    const e = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 2.6).translate(0, -2.2, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })); G.add(e);
    const s = D.jalur[Math.floor((i + 0.5) / 9 * D.jalur.length)]; G.position.set(s.x + (i % 2 ? 1 : -1) * (12 + r() * 22), 19 + r() * 13, s.z - 14 - r() * 16); G.scale.setScalar(1.3); g.add(G); W.layangan.push({ g: G, p: G.position.clone(), f: r() * 6 });
  }

  // Sandal yang dikumpulkan
  W.sandal = [['badan', 'mBadan'], ['tali', 'mTali']].map(([a, b]) => { const o = new THREE.InstancedMesh(A.sandal[a], A.sandal[b], D.koin.length); o.castShadow = a === 'badan'; o.frustumCulled = false; g.add(o); return o; });
  // Penunjuk atap berikutnya
  W.panah = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffe14d, toneMapped: false })); g.add(W.panah);

  W.S = S; W.g = g;
  W.buang = () => g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (BERSAMA().has(o.geometry)) return; if (!Object.values(A).includes(o.geometry) && !Object.values(A.sandal).includes(o.geometry) && !o.isInstancedMesh && o.geometry !== BOLA) o.geometry?.dispose(); });
  return W;
}
