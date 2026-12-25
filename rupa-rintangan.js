// Wujud rintangan bergerak: emak-emak berdaster, sapu, ember, kardus, burung gagak, dan layangan bertali.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = new THREE.Color(), O = new THREE.Object3D();
// Gabungkan bentuk [geometri, warna, x, y, z, rx, ry, rz, sx, sy, sz] menjadi satu dengan warna per titik.
function gabung(d) {
  return mergeGeometries(d.map(([g, w, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx]) => {
    g = g.index ? g.toNonIndexed() : g.clone(); O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); g.applyMatrix4(O.matrix);
    C.set(w); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  }));
}
const bola = new THREE.SphereGeometry(1, 20, 14), tabung = new THREE.CylinderGeometry(1, 1, 1, 14), kotak = new THREE.BoxGeometry(1, 1, 1);
let B;
function bahan() {
  if (B) return B;
  const kain = (dasar, bunga, inti) => { const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'); k.fillStyle = dasar; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { const x = (i % 4) * 64 + 32 * (Math.floor(i / 4) % 2) + 16, y = Math.floor(i / 4) * 64 + 30; k.fillStyle = bunga; for (let p = 0; p < 5; p++) { k.beginPath(); k.arc(x + Math.cos(p * 1.257) * 11, y + Math.sin(p * 1.257) * 11, 8, 0, 7); k.fill(); } k.fillStyle = inti; k.beginPath(); k.arc(x, y, 6, 0, 7); k.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }); };
  const g = {};
  g.daster = new THREE.LatheGeometry([[0.4, 0.2], [0.37, 0.5], [0.31, 0.8], [0.27, 1.02], [0.29, 1.18], [0.25, 1.32], [0.12, 1.42], [0.05, 1.44]].map(([a, b]) => new THREE.Vector2(a, b)), 28); g.daster.scale(1, 1, 0.82);
  g.badan = (jilbab) => gabung([
    [tabung, 0xa9714b, -0.12, 0.14, 0, 0, 0, 0, 0.055, 0.28, 0.055], [tabung, 0xa9714b, 0.12, 0.14, 0, 0, 0, 0, 0.055, 0.28, 0.055], [kotak, 0x2d6fd0, -0.12, 0.02, 0.05, 0, 0, 0, 0.1, 0.03, 0.26], [kotak, 0x2d6fd0, 0.12, 0.02, 0.05, 0, 0, 0, 0.1, 0.03, 0.26],
    [bola, 0xb67c54, 0, 1.56, 0.035, 0, 0, 0, 0.115, 0.14, 0.12], [bola, jilbab, 0, 1.585, -0.02, 0, 0, 0, 0.155, 0.17, 0.15], [new THREE.LatheGeometry([[0.37, 1.04], [0.355, 1.16], [0.31, 1.3], [0.2, 1.42], [0.145, 1.5], [0.14, 1.56]].map(([p, q]) => new THREE.Vector2(p, q)), 28), jilbab, 0, 0, 0, 0, 0, 0, 1, 1, 0.86],
    [bola, 0x1a1210, -0.042, 1.585, 0.147, 0, 0, 0, 0.014], [bola, 0x1a1210, 0.042, 1.585, 0.147, 0, 0, 0, 0.014], [kotak, 0x1a1210, -0.042, 1.612, 0.146, 0, 0, -0.35, 0.045, 0.009, 0.01], [kotak, 0x1a1210, 0.042, 1.612, 0.146, 0, 0, 0.35, 0.045, 0.009, 0.01], [bola, 0x5a1518, 0, 1.505, 0.14, 0, 0, 0, 0.03, 0.026, 0.016], [bola, 0xa9714b, 0, 1.55, 0.158, 0, 0, 0, 0.016, 0.02, 0.018],
    [tabung, 0xa9714b, -0.35, 1.12, 0.02, 0, 0, -0.6, 0.045, 0.32, 0.045], [tabung, 0xa9714b, -0.35, 0.95, 0.08, 0, 0, 0.75, 0.038, 0.3, 0.038], // tangan kiri berkacak pinggang
  ]);
  g.lengan = gabung([[tabung, 0xa9714b, 0, 0.27, 0, 0, 0, 0, 0.045, 0.54, 0.045], [bola, 0xa9714b, 0, 0.57, 0, 0, 0, 0, 0.06]]);
  const lidi = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.012 + 0.075 * Math.sqrt(i / 26); lidi.push([tabung, i % 3 ? 0xc79a4e : 0x9c7434, Math.cos(a) * r * 1.5, -0.62, Math.sin(a) * r, Math.sin(a) * r * 1.4, 0, -Math.cos(a) * r * 2, 0.011, 0.52, 0.011]); }
  g.sapu = gabung([[tabung, 0xd8b06a, 0, 0.22, 0, 0, 0, 0, 0.021, 1.15, 0.021], [tabung, 0xc4202c, 0, -0.38, 0, 0, 0, 0, 0.065, 0.12, 0.05], ...lidi]);
  g.ember = gabung([[new THREE.CylinderGeometry(0.24, 0.17, 0.36, 24, 1, true), 0x1f8fe0], [tabung, 0x1a78c0, 0, -0.17, 0, 0, 0, 0, 0.17, 0.02, 0.17], [new THREE.TorusGeometry(0.24, 0.017, 8, 24), 0x59b4f2, 0, 0.18, 0, Math.PI / 2], [new THREE.TorusGeometry(0.25, 0.01, 6, 20, Math.PI), 0xe8e8e8, 0, 0.17, 0, 0.7]]);
  g.kardus = gabung([[kotak, 0xb98a57, 0, 0, 0, 0, 0, 0, 0.52, 0.38, 0.4], [kotak, 0xdac08e, 0, 0.001, 0, 0, 0, 0, 0.09, 0.386, 0.406], [kotak, 0xa87a49, -0.33, 0.2, 0, 0, 0, 0.5, 0.2, 0.012, 0.4], [kotak, 0xa87a49, 0.33, 0.2, 0, 0, 0, -0.5, 0.2, 0.012, 0.4], [kotak, 0x3a2a1c, 0.13, -0.04, 0.202, 0, 0, 0, 0.12, 0.12, 0.004]]);
  g.burung = gabung([[bola, 0x17181f, 0, 0, 0, 0, 0, 0, 0.1, 0.1, 0.24], [bola, 0x1c1d26, 0, 0.06, 0.23, 0, 0, 0, 0.075], [new THREE.ConeGeometry(0.028, 0.14, 8), 0x3a3a3e, 0, 0.05, 0.35, Math.PI / 2], [new THREE.ConeGeometry(0.1, 0.28, 4), 0x121318, 0, 0.01, -0.33, Math.PI / 2, 0, 0, 1, 1, 0.25], [bola, 0xffd24a, 0.062, 0.08, 0.265, 0, 0, 0, 0.012], [bola, 0xffd24a, -0.062, 0.08, 0.265, 0, 0, 0, 0.012]]);
  const sy = new THREE.Shape(); sy.moveTo(0, 0.13); sy.quadraticCurveTo(0.3, 0.2, 0.62, 0.02); sy.lineTo(0.55, -0.06); sy.lineTo(0.47, -0.05); sy.lineTo(0.4, -0.13); sy.lineTo(0.3, -0.11); sy.lineTo(0.2, -0.18); sy.lineTo(0, -0.14); g.sayap = new THREE.ShapeGeometry(sy, 6).rotateX(Math.PI / 2);
  const tri = (a, w) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(6, 2)); q.attributes.uv = new THREE.Float32BufferAttribute(new Float32Array(6), 2); return [q, w]; };
  const ekor = []; for (let i = 0; i < 6; i++) ekor.push([kotak, i % 2 ? 0xffffff : 0xe0262e, Math.sin(i * 1.1) * 0.12, -1.35 - i * 0.3, 0, 0, 0, i % 2 ? 0.5 : -0.5, 0.26, 0.09, 0.012]);
  g.layang = gabung([tri([0, 1, 0, -0.85, 0.15, 0, 0, 0.15, 0], 0xe0262e), tri([0, 1, 0, 0, 0.15, 0, 0.85, 0.15, 0], 0xffd021), tri([0, -1.1, 0, 0, 0.15, 0, -0.85, 0.15, 0], 0xffd021), tri([0, -1.1, 0, 0.85, 0.15, 0, 0, 0.15, 0], 0xe0262e), [kotak, 0x6b4a25, 0, -0.05, 0.012, 0, 0, 0, 0.03, 2.1, 0.02], [kotak, 0x6b4a25, 0, 0.15, 0.012, 0, 0, 0, 1.7, 0.03, 0.02], ...ekor]);
  const m = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, ...o });
  return (B = { g, kulit: m(), plastik: m({ roughness: 0.38, side: THREE.DoubleSide }), burung: m({ roughness: 0.5, side: THREE.DoubleSide }), sayap: new THREE.MeshStandardMaterial({ color: 0x1b1c25, roughness: 0.6, side: THREE.DoubleSide }), layang: m({ side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.04 }), kain: [kain('#c2245c', '#ffd9e4', '#ffcf3f'), kain('#1f6f64', '#f7e9b0', '#e8552d'), kain('#4b2f86', '#f3c6ff', '#ffe06b')], jilbab: [0.0, 1, 2].map((i) => g.badan([0xf2c14e, 0xe9e4da, 0xd94f8a][i])), tanda: new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }) });
}
export function rupaLawan(R) {
  bahan(); const g = new THREE.Group(), mesh = (geo, mat, p = g, bayang = true) => { const o = new THREE.Mesh(geo, mat); o.castShadow = bayang; p.add(o); return o; };
  const barang = (j, p) => mesh(B.g[j], j === 'ember' ? B.plastik : B.kulit, p);
  const emak = R.emak.map((e) => {
    const G = new THREE.Group(); G.position.set(e.x, 0.02, e.z); g.add(G); mesh(B.g.daster, B.kain[e.k % 3], G).receiveShadow = true; mesh(B.jilbab[e.k % 3], B.kulit, G);
    const L = new THREE.Group(); L.position.set(0.24, 1.26, 0); G.add(L); mesh(B.g.lengan, B.kulit, L); const H = new THREE.Group(); H.position.y = 0.6; L.add(H); return { e, G, L, H, i: Object.fromEntries(['sapu', 'ember', 'kardus'].map((j) => { const o = barang(j, H); if (j === 'sapu') { o.rotation.x = 1.2; } else o.position.y = 0.2; return [j, o]; })) };
  });
  const benda = Array.from({ length: 10 }, () => { const G = new THREE.Group(); G.visible = false; g.add(G); const t = mesh(TANDA, B.tanda, g, false); t.visible = false; return { G, t, i: Object.fromEntries(['sapu', 'ember', 'kardus'].map((j) => [j, barang(j, G)])) }; });
  const burung = R.burung.map((b) => Array.from({ length: b.n }, () => { const G = new THREE.Group(); g.add(G); mesh(B.g.burung, B.burung, G); const a = mesh(B.g.sayap, B.sayap, G), c = mesh(B.g.sayap, B.sayap, G); c.scale.x = -1; G.rotation.y = b.arah * Math.PI / 2; G.scale.setScalar(1.35); return { G, a, c }; }));
  const layang = R.layang.map((l) => { const G = mesh(B.g.layang, B.layang), tali = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(39), 3)), new THREE.LineBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0.75 })); tali.frustumCulled = false; g.add(tali); return { G, tali }; });
  return { g, gambar(kam) {
    const dekat = (x, z, j) => Math.hypot(x - kam.x, z - kam.z) < j;
    for (const { e, G, L, i } of emak) {
      if (!(G.visible = dekat(e.x, e.z, 70))) continue;
      G.rotation.y = e.yaw; const a = e.ancang > 0 ? 1 - e.ancang / 0.8 : 0, lepas = Math.max(0, 1 - (R.t - (e.tLempar ?? -9)) / 0.45);
      G.position.y = 0.02 + (e.ancang > 0 ? Math.abs(Math.sin(R.t * 16)) * 0.05 : 0); L.rotation.x = e.ancang > 0 ? -0.5 - a * 0.9 : lepas > 0 ? 1.5 * lepas : 0.35 + Math.sin(R.t * 9) * 0.22; L.rotation.z = -0.25;
      for (const j in i) i[j].visible = j === e.jenis && lepas < 0.05;
    }
    benda.forEach((o, k) => { const b = R.benda[k]; o.G.visible = !!b; o.t.visible = !!b && !b.mati; if (!b) return; o.G.position.set(b.x, b.y, b.z); o.G.rotation.set(b.t * 7, b.t * 2, b.t * 4); o.G.scale.setScalar(b.mati ? Math.max(0.01, 1 - b.mati) : 1.15); for (const j in o.i) o.i[j].visible = j === b.jenis; o.t.position.set(b.tx, b.ty + 0.07, b.tz); o.t.scale.setScalar(0.55 + Math.max(0, 1 - b.t / b.T) * 0.9); });
    R.burung.forEach((b, n) => burung[n].forEach((o, k) => { const p = R.posBurung(b, k); if (!(o.G.visible = Math.abs(p.u) < 24 && dekat(b.x, b.z, 75))) return; o.G.position.set(p.x, p.y, p.z); const f = Math.sin(R.t * 17 + k * 1.7) * 0.75; o.a.rotation.z = f; o.c.rotation.z = -f; }));
    R.layang.forEach((l, n) => { const { G, tali } = layang[n], p = R.posLayang(l); tali.visible = G.visible = dekat(l.x, l.z, 80); if (!G.visible) return; G.position.set(p.x, p.y, p.z); G.rotation.set(-0.2, 0, -Math.cos(p.a) * 0.45); const t = tali.geometry.attributes.position, x1 = l.x + 7, z1 = l.z - 3; for (let i = 0; i <= 12; i++) { const f = i / 12; t.setXYZ(i, p.x + (x1 - p.x) * f, p.y + (0.8 - p.y) * f - Math.sin(Math.PI * f) * 0.7, p.z + (z1 - p.z) * f); } t.needsUpdate = true; });
  } };
}
const TANDA = new THREE.RingGeometry(0.62, 0.82, 36).rotateX(-Math.PI / 2);
export const BERSAMA = () => new Set([...Object.values(B?.g || {}), ...(B?.jilbab || []), TANDA]); // jangan dibuang saat ganti level
