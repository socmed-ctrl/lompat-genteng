// Pohon 3D: kelapa dengan pelepah melengkung dan mangga berdaun rimbun. Daunnya bergoyang tertiup angin.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acak } from './dunia.js';
export const angin = { value: 0 };
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function warnai(g, f) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
let J;
function siap() {
  if (J) return J;
  const r = acak(5), goyang = (m, k) => { m.onBeforeCompile = (s) => { s.uniforms.angin = angin; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float angin;').replace('#include <project_vertex>', `{ float f=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4, q=length(transformed.xz)*${k}; transformed.y+=sin(angin*1.7+f+transformed.x*1.3)*q; transformed.x+=sin(angin*1.1+f)*q*.8; }\n#include <project_vertex>`); }; return m; };
  // Pelepah: tulang daun di tengah, anak daun meruncing ke kiri dan kanan.
  const pelepah = kanvas(256, 1024, (g, w, h) => { for (let i = 0; i < 74; i++) for (const k of [-1, 1]) { const y = h - 20 - i / 74 * (h - 70), l = w * 0.47 * Math.sin(Math.PI * Math.min(1, 0.16 + i / 74 * 0.86)) ** 0.6 * (0.85 + r() * 0.15), n = 60 + r() * 45; g.fillStyle = `rgb(${n * 0.95 | 0},${n * 1.42 | 0},${n * 0.42 | 0})`; g.beginPath(); g.moveTo(w / 2, y + 7); g.quadraticCurveTo(w / 2 + k * l * 0.55, y - 14, w / 2 + k * l, y - 58 - r() * 16); g.quadraticCurveTo(w / 2 + k * l * 0.5, y - 34, w / 2, y - 6); g.fill(); } g.strokeStyle = '#b9b46a'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 40); g.stroke(); });
  const rumpun = kanvas(512, 512, (g, w) => { for (let i = 0; i < 95; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * w * 0.34, n = 50 + (i / 95) * 62 + r() * 18; g.save(); g.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); g.rotate(a + (r() - 0.5) * 1.8); g.fillStyle = `rgb(${n * 0.62 | 0},${n * 1.15 | 0},${n * 0.36 | 0})`; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(22, -17, 76, 0); g.quadraticCurveTo(22, 17, -14, 0); g.fill(); g.strokeStyle = 'rgba(210,225,150,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, 0); g.lineTo(66, 0); g.stroke(); g.restore(); } });
  const kulit = kanvas(128, 512, (g, w, h) => { g.fillStyle = '#9b8f7e'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 26) { g.fillStyle = `rgba(50,40,30,${0.35 + r() * 0.3})`; g.fillRect(0, y + r() * 6, w, 5 + r() * 5); } for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,32,24,.18)' : 'rgba(230,220,200,.16)'; g.fillRect(r() * w, r() * h, 2 + r() * 4, 8 + r() * 30); } });
  // Batang kelapa setinggi 1 satuan, melengkung ke +x; mahkota dibuat berukuran meter.
  const batang = new THREE.CylinderGeometry(0.13, 0.2, 1, 9, 9, true).translate(0, 0.5, 0); { const p = batang.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0.06 ? 1.5 : 1; p.setXYZ(i, p.getX(i) * k + y * y * 1.3, y, p.getZ(i) * k); } batang.computeVertexNormals(); }
  const daun = []; for (let i = 0; i < 21; i++) {
    const a = i * 2.4 + r() * 0.3, tua = i / 21, l = 3 + r() * 0.7, naik = 1.15 - tua * 1.45, p = [], u = [], n = [], ix = [], N = 7;
    for (let k = 0; k <= N; k++) { const t = k / N, s = t * l, x = s * Math.cos(naik * 0.7) * (1 - t * 0.12), y = Math.sin(naik) * s * 0.75 - t * t * (1.5 + tua * 1.1); for (const [z, v] of [[-1, 0], [0, 0.5], [1, 1]]) { p.push(x, y - Math.abs(z) * 0.26, z * 0.62); u.push(v, t); n.push(0.25, 1, z * 0.35); } if (k < N) for (const q of [0, 1]) { const e = k * 3 + q; ix.push(e, e + 1, e + 3, e + 1, e + 4, e + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); g.rotateY(a); const q = 1 - tua * 0.3; daun.push(warnai(g, () => tua > 0.86 ? [2.1, 1.25, 0.7] : [1.5 * q, 1.5 * q, 1.35 * q]));
  }
  const buah = []; for (let i = 0; i < 7; i++) buah.push(warnai(new THREE.IcosahedronGeometry(0.17, 1).translate(Math.cos(i * 0.9) * 0.27, -0.2 - (i % 2) * 0.14, Math.sin(i * 0.9) * 0.27), () => i % 3 ? [0.3, 0.38, 0.1] : [0.42, 0.26, 0.09]));
  // Mangga setinggi 1 satuan.
  const kayu = [warnai(new THREE.CylinderGeometry(0.028, 0.045, 0.5, 8).translate(0, 0.25, 0), () => [0.55, 0.48, 0.42])]; for (let i = 0; i < 5; i++) kayu.push(warnai(new THREE.CylinderGeometry(0.009, 0.022, 0.36, 6).translate(0, 0.18, 0).rotateZ(0.7).rotateY(i * 1.26).translate(0, 0.42, 0), () => [0.5, 0.44, 0.38]));
  const rimbun = []; for (let i = 0; i < 95; i++) { const a = i * 2.39996, v = 1 - (i + 0.5) / 95 * 1.55, s = Math.sqrt(Math.max(0, 1 - v * v)), d = 0.72 + r() * 0.3, x = Math.cos(a) * s * 0.4 * d, y = 0.68 + v * 0.27 * d, z = Math.sin(a) * s * 0.4 * d; const g = new THREE.PlaneGeometry(0.3, 0.3).rotateZ(r() * 6).rotateX((r() - 0.5) * 1.6).rotateY(a + r()).translate(x, y, z), n = g.attributes.normal, q = new THREE.Vector3(x, (y - 0.58) * 1.3, z).normalize(); for (let k = 0; k < n.count; k++) n.setXYZ(k, q.x, q.y, q.z); const t = 0.55 + 0.75 * (y - 0.4) / 0.55; rimbun.push(warnai(g, () => [1.35 * t, 1.4 * t, 1.2 * t])); }
  const helai = (map, k) => goyang(new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.75, envMapIntensity: 0.7 }), k);
  return (J = { batang, daun: mergeGeometries(daun), buah: mergeGeometries(buah), kayu: mergeGeometries(kayu), rimbun: mergeGeometries(rimbun), mBatang: new THREE.MeshStandardMaterial({ map: kulit, roughness: 1 }), mPolos: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), mPelepah: helai(pelepah, 0.022), mRumpun: helai(rumpun, 0.03) });
}
export function tanam(g, pohon, r) {
  const q = siap(), k = pohon.filter((p) => p.jenis === 'kelapa'), m = pohon.filter((p) => p.jenis !== 'kelapa'), o = new THREE.Object3D();
  const buat = (geo, bhn, isi, f) => { if (!isi.length) return; const x = new THREE.InstancedMesh(geo, bhn, isi.length); isi.forEach((p, i) => { o.scale.setScalar(1); f(p); o.updateMatrix(); x.setMatrixAt(i, o.matrix); }); x.castShadow = true; x.receiveShadow = bhn === q.mBatang || bhn === q.mPolos; g.add(x); };
  for (const p of pohon) { p.a = r() * 6.28; p.s = 0.9 + r() * 0.3; }
  buat(q.batang, q.mBatang, k, (p) => { o.position.set(p.x, 0, p.z); o.rotation.set(0, p.a, 0); o.scale.set(1, p.t, 1); });
  for (const [a, b] of [[q.daun, q.mPelepah], [q.buah, q.mPolos]]) buat(a, b, k, (p) => { o.position.set(p.x + Math.cos(p.a) * 1.3, p.t, p.z - Math.sin(p.a) * 1.3); o.rotation.set(0, p.a * 3, 0); o.scale.setScalar(p.s); });
  for (const [a, b] of [[q.kayu, q.mPolos], [q.rimbun, q.mRumpun]]) buat(a, b, m, (p) => { o.position.set(p.x, p.y || 0, p.z); o.rotation.set(0, p.a, 0); o.scale.set(p.t * p.s, p.t, p.t * p.s); });
}
