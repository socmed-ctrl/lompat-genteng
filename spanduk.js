// Spanduk merek di arena. Isi SPANDUK untuk sponsor: "semua" berlaku di setiap level, nomor level (1 sampai 10) menggantinya khusus di level itu.
// judul dan teks: tulisan spanduk. latar dan tinta: warna. gambar: berkas di folder aset (misalnya 'aset/merek.png'), dipakai sebagai pengganti tulisan; ukuran terbaik 2048x512.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const SPANDUK = {
  semua: { judul: 'Merek Anda di sini', teks: 'Sponsor: DST Studio 0812-1215-7582', latar: ['#ffc85a', '#ffffff'], tinta: '#151833', gambar: '' },
  // 3: { judul: 'Nama Merek', teks: 'Slogan merek', latar: ['#d8232a'], tinta: '#ffffff', gambar: '' },
};
const simpan = new Map(); // tekstur dipakai ulang antar level
function kain(m, latar, w, h) {
  const k = [m.judul, m.teks, latar, m.tinta, m.gambar, w, h].join('|'); if (simpan.has(k)) return simpan.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const dasar = () => { x.fillStyle = latar; x.fillRect(0, 0, w, h); };
  const tulis = (s, y, besar, tebal) => { x.font = `${tebal} ${besar}px "Fira Sans Condensed", sans-serif`; const l = x.measureText(s).width, muat = w * 0.9; if (l > muat) x.font = `${tebal} ${besar * muat / l}px "Fira Sans Condensed", sans-serif`; x.fillText(s, w / 2, y); };
  dasar(); x.fillStyle = m.tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; tulis(m.judul, h * 0.42, Math.min(h * 0.5, w * 0.16), 800); tulis(m.teks, h * 0.8, Math.min(h * 0.2, w * 0.07), 800);
  if (m.gambar) { const i = new Image(); i.onload = () => { dasar(); const s = Math.min(w * 0.94 / i.width, h * 0.88 / i.height); x.drawImage(i, (w - i.width * s) / 2, (h - i.height * s) / 2, i.width * s, i.height * s); t.needsUpdate = true; }; i.src = m.gambar; }
  simpan.set(k, t); return t;
}
// Lembar kain sedikit melendut dan bergelombang, dengan sisi belakang yang juga terbaca.
function lembar(w, h) {
  const g = new THREE.PlaneGeometry(w, h, 16, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = p.getX(i) / w; p.setZ(i, Math.sin(f * 11) * 0.05 * (1 - 4 * f * f) + 0.012); p.setY(i, p.getY(i) - (1 - 4 * f * f) * 0.09); }
  g.computeVertexNormals(); return g;
}
export function pasangSpanduk(g, T, D, S, tiang) {
  const m = SPANDUK[D.L.no + 1] || SPANDUK.semua, kelompok = new Map();
  D.spanduk.forEach((s, i) => {
    const latar = m.latar[i % m.latar.length], tex = kain(m, latar, 1024, s.lintang ? 256 : 512), px = Math.cos(s.yaw), pz = -Math.sin(s.yaw);
    if (!kelompok.has(tex)) kelompok.set(tex, []);
    for (const b of [0, Math.PI]) kelompok.get(tex).push(lembar(s.w, s.h).applyMatrix4(new THREE.Matrix4().makeRotationY(s.yaw + b).setPosition(s.x, s.y, s.z)));
    for (const k of [-1, 1]) { const a = s.w / 2 + 0.14, x = s.x + px * k * a, z = s.z + pz * k * a, y0 = s.alas[(k + 1) / 2], y1 = s.y + s.h / 2 + 0.25; T.tambah('polos', tiang, x, (y0 + y1) / 2, z, 0xb08a4a, 0, 0, 0, 0.055, y1 - y0, 0.055); }
    for (const v of [-1, 1]) T.tambah('polos', new THREE.BoxGeometry(1, 1, 1), s.x, s.y + v * s.h / 2, s.z, 0xf2f2f2, 0, s.yaw, 0, s.w + 0.28, 0.025, 0.025);
  });
  for (const [tex, gs] of kelompok) { const o = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 + S.lampu * 0.25 })); o.castShadow = true; o.name = 'spanduk'; g.add(o); }
}
