// Rintangan bergerak: layangan, burung, dan emak-emak pelempar. Tanpa three.js supaya bisa diuji di node.
import { acak, puncak, tinggiDi } from './dunia.js';
export const TERIAK = ['Heh! Turun dari genteng!', 'Woi! Genteng saya pecah!', 'Awas ya! Saya lempar sapu!', 'Bocah nakal! Turun!', 'Aduh! Jemuran saya kotor!', 'Nih! Kena kamu!', 'Astaga! Atap saya bocor!', 'Hei! Mau ke mana kamu!'];
const G = 14, TERBANG = 1.2, ANCANG = 0.8;
export function buatLawan(D) {
  const L = D.L, r = acak(L.benih * 131 + 17), R = { t: 0, benda: [], kejadian: [], kebal: 0 };
  R.layang = D.rintangan.layang.map((c) => ({ ...c, f: r() * 6.28, T: L.layangT * (0.9 + r() * 0.2) }));
  R.burung = D.rintangan.burung.map((c) => ({ ...c, f: r() * 9, arah: r() < 0.5 ? -1 : 1, T: L.burungT, v: 8 + L.no * 0.3, n: 3 + (L.no > 6), dekat: false }));
  R.emak = D.rintangan.emak.map((c, k) => ({ ...c, k, cool: 0, ancang: 0, ke: k, yaw: 0, jenis: ['sapu', 'ember', 'kardus'][k % L.barang] }));
  R.posLayang = (l, t = R.t) => { const a = (t / l.T) * 6.2832 + l.f; return { x: l.x + Math.sin(a) * 4.6, y: l.y + Math.sin(a * 2) * 0.35, z: l.z, a }; };
  R.posBurung = (b, k, t = R.t) => { const u = ((t + b.f) % b.T) * b.v - 18 - k * 1.05; return { x: b.x + b.arah * u, y: b.y + Math.sin(t * 5 + k * 2) * 0.09, z: b.z + ((k * 7) % 3 - 1) * 0.35, u }; };
  R.segar = () => { R.kebal = 1.6; R.benda.length = 0; for (const e of R.emak) { e.cool = 1.4; e.ancang = 0; } };
  const ev = (...a) => R.kejadian.push(a);
  R.langkah = (P, dt, main) => {
    R.t += dt; R.kebal -= dt; if (!main) return;
    const badan = P.info().selip ? 0.75 : 1.6;
    const kena = (x, y, z, j) => { const dy = Math.max(0, P.y + 0.2 - y, y - (P.y + badan - 0.1)); return Math.hypot(P.x - x, P.z - z, dy) < j; };
    const pukul = (jenis, dx, dz, kuat) => { if (R.kebal > 0) return; const n = Math.hypot(dx, dz) || 1; kuat *= 1 + L.no * 0.05; if (P.dorong(dx / n * kuat, dz / n * kuat, 0.3 + L.no * 0.018, true)) { R.kebal = 1.3; ev('kena', jenis); } };
    for (const l of R.layang) { if (Math.abs(l.z - P.z) > 12) { l.lihat = false; continue; } if (!l.lihat) { l.lihat = true; ev('layang', l); } const p = R.posLayang(l); if (kena(p.x, p.y, p.z, 0.85)) pukul('layangan', Math.cos(p.a), 0.35, 4.6); }
    for (const b of R.burung) {
      const jauh = Math.hypot(b.x - P.x, b.z - P.z), u = R.posBurung(b, 0).u;
      if (jauh < 13 && u > -14 && u < -4) { if (!b.dekat) { b.dekat = true; ev('burung', b); } } else if (u > 4) b.dekat = false;
      if (jauh < 9) for (let k = 0; k < b.n; k++) { const p = R.posBurung(b, k); if (kena(p.x, p.y, p.z, 0.45)) pukul('burung', b.arah, 0.3, 4); }
    }
    for (const e of R.emak) {
      e.cool -= dt; const j = Math.hypot(e.x - P.x, e.z - P.z); if (j < 26) e.yaw = Math.atan2(P.x - e.x, P.z - e.z);
      const incar = (P.jalurKe === e.i || P.jalurKe === e.i - 1) && j < 19 && P.pijak?.jenis !== 'batang' && D.jalur[P.jalurKe + 1]?.jenis !== 'batang'; // tidak melempar saat pemain di jalur batang pohon
      if (e.ancang > 0) {
        e.ancang -= dt;
        if (e.ancang <= 0) { // lempar ke tempat pemain akan berada, sedikit meleset
          const T = TERBANG, x = P.x + P.vx * T * 0.75 + (r() - 0.5) * (1.8 - L.no * 0.05), z = P.z + P.vz * T * 0.75 + (r() - 0.5) * (1.8 - L.no * 0.05), y = Math.max(P.y, tinggiDi(D, x, z)) + 0.7, a = [e.x, 2.1, e.z];
          R.benda.push({ jenis: e.jenis, x: a[0], y: a[1], z: a[2], vx: (x - a[0]) / T, vy: (y - a[1]) / T + G * T / 2, vz: (z - a[2]) / T, t: 0, T, tx: x, ty: y - 0.7, tz: z, mati: 0 });
          e.cool = L.lemparJeda; ev('lempar', e); e.jenis = ['sapu', 'ember', 'kardus'][(++e.ke) % L.barang];
        }
      } else if (incar && e.cool <= 0) { e.ancang = ANCANG; ev('teriak', e, Math.floor(r() * TERIAK.length)); }
    }
    for (const b of R.benda) {
      b.t += dt; b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.mati) { b.mati += dt; continue; }
      if (b.t > 0.35 && kena(b.x, b.y, b.z, 0.62)) { pukul(b.jenis, b.vx, b.vz, 4.8); b.mati = 0.01; b.vx *= -0.3; b.vz *= -0.3; b.vy = 3; }
      else if (b.vy < 0 && b.y < tinggiDi(D, b.x, b.z) + 0.15) { b.mati = 0.01; b.vy = 2.4; b.vx *= 0.35; b.vz *= 0.35; ev('gedebuk', b); }
    }
    R.benda = R.benda.filter((b) => b.mati < 0.9 && b.y > -1);
  };
  return R;
}
export { puncak };
