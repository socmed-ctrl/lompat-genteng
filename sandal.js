// Sandal jepit putih-biru dari game "Tembak Sendal Terbang", digabung menjadi dua bentuk supaya ringan digambar banyak sekaligus.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function telapak(m, susut = 0) { // ujung jari di +y, sisi dalam di +x (m = 1) atau -x (m = -1)
  const p = [[0, -0.5], [0.13, -0.47], [0.165, -0.34], [0.145, -0.12], [0.165, 0.1], [0.2, 0.3], [0.13, 0.46], [0.01, 0.5], [-0.13, 0.43], [-0.21, 0.26], [-0.2, 0.06], [-0.165, -0.14], [-0.165, -0.34], [-0.13, -0.47]], k = 1 - susut;
  return new THREE.Shape(new THREE.CatmullRomCurve3(p.map(([x, y]) => V(x * m * k, y * k, 0)), true).getPoints(36).slice(0, -1).map((q) => new THREE.Vector2(q.x, q.y)));
}
function pita(kurva, lebar, tebal, v0) { // v0: separuh atas tekstur bertulisan, separuh bawah bergelombang
  const N = 14, pos = [], uv = [], idx = [], T = V(), S = V(), U = V(), Z = V(0, 0, 1);
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = kurva.getPoint(t); kurva.getTangent(t, T); S.crossVectors(Z, T).normalize(); U.crossVectors(T, S).normalize(); const w = lebar(t) / 2;
    for (const [a, b, v] of [[-1, 0, 0], [-0.7, 1, 0.08], [0.7, 1, 0.92], [1, 0, 1], [0, -0.4, 0.5]]) { pos.push(p.x + S.x * w * a + U.x * tebal * b, p.y + S.y * w * a + U.y * tebal * b, p.z + S.z * w * a + U.z * tebal * b); uv.push(t, v0 + v * 0.5); }
    if (i < N) for (let k = 0; k < 5; k++) { const a = i * 5 + k, b = i * 5 + ((k + 1) % 5); idx.push(a, a + 5, b, b, a + 5, b + 5); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}
function teksturTali(emblem) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#1238a8'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#0c2878'; g.lineWidth = 3;
  for (const o of [0, 192]) for (let x = 0; x < 1024; x += 12) { g.beginPath(); g.moveTo(x, o + 8); g.lineTo(x, o + 34); g.moveTo(x, o + 158); g.lineTo(x, o + 184); g.stroke(); }
  const e = document.createElement('canvas'); e.width = e.height = 104; const q = e.getContext('2d'); q.drawImage(emblem, 0, 0, 104, 104); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#e3202b'; q.fillRect(0, 0, 104, 104);
  g.drawImage(e, 205, 44); g.fillStyle = '#e3202b'; g.font = '900 108px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('SWALLOW', 318, 101, 520);
  g.strokeStyle = '#2b57cf'; g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= 1024; x += 6) g.lineTo(x, 288 + Math.sin(x / 34) * 26); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Hasil: { badan, tali, mBadan, mTali }. Sepasang sandal, panjang 1 satuan, telapak di bidang xy menghadap +z.
export async function siapSandal() {
  const emblem = (await new THREE.ImageLoader().loadAsync('aset/emblem.png')), badan = [], tali = [], warna = new THREE.Color();
  const beri = (g, h) => { g = g.index ? g.toNonIndexed() : g; warna.set(h); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) warna.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  for (const m of [1, -1]) {
    const geser = (g) => g.rotateZ(m * 0.06).translate(-m * 0.25, 0, 0), ex = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 1 });
    const jari = V(0.02 * m, 0.27, 0.17), ki = new THREE.CubicBezierCurve3(V(-0.17, -0.14, 0.075), V(-0.2, 0, 0.2), V(-0.11, 0.16, 0.24), jari), ka = new THREE.CubicBezierCurve3(jari, V(0.11, 0.16, 0.24), V(0.2, 0, 0.2), V(0.17, -0.14, 0.075));
    const lebar = (akhir) => (t) => 0.055 + 0.065 * Math.sin(Math.PI * Math.min(1, (akhir ? t : 1 - t) * 0.95 + 0.05));
    badan.push(geser(beri(ex(telapak(m), 0.06), 0x1f7fe0)), geser(beri(ex(telapak(m, 0.012), 0.016).translate(0, 0, 0.062), 0xffffff)), geser(beri(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 8).rotateX(Math.PI / 2).translate(jari.x, jari.y + 0.005, 0.12), 0x1238a8)));
    tali.push(geser(pita(ki, lebar(true), 0.018, m > 0 ? 0.5 : 0)), geser(pita(ka, lebar(false), 0.018, m > 0 ? 0 : 0.5)));
  }
  return { badan: mergeGeometries(badan), tali: mergeGeometries(tali), mBadan: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), mTali: new THREE.MeshStandardMaterial({ map: teksturTali(emblem), roughness: 0.42, side: THREE.DoubleSide }) };
}
