// Gerak parkour: lari, loncat, loncat kedua, terjang, selip, dan memanjat tepi. Langkah tetap 1/120 detik.
import { puncak } from './dunia.js';
export const DT = 1 / 120;
const LARI = 7.6, GRAV = 23, LONCAT = 8.9, LONCAT2 = 8, R = 0.32, TANGGA = 0.45, PANJAT = 1.5;

export function buatPemain(D) {
  const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: Math.PI, pijak: null, kejadian: [], jalurKe: 0 };
  let coyote = 0, simpanLoncat = 0, kedua = false, tahan = false, selip = 0, terjang = 0, jedaTerjang = 0, panjat = null, sangkut = 0, udara = 0, oleng = 0, dvx = 0, dvz = 0;

  P.taruh = (s) => {
    Object.assign(P, { x: s.x, z: s.z, y: puncak(s, s.x, s.z), vx: 0, vy: 0, vz: 0, pijak: s, jalurKe: s.i ?? P.jalurKe });
    coyote = simpanLoncat = selip = terjang = jedaTerjang = sangkut = udara = oleng = 0; kedua = true; panjat = null;
  };
  P.info = () => ({ selip: selip > 0, terjang: terjang > 0, panjat: panjat ? panjat.t / panjat.lama : 0, sangkut: sangkut > 0, oleng: oleng > 0, udara, bolehKedua: kedua });
  // Kena rintangan: terpental dan oleng sebentar; di level awal loncatan kedua dikembalikan (ampun) supaya masih bisa selamat.
  P.dorong = (x, z, lama = 0.3, ampun = true) => { if (panjat) return false; P.vx = x; P.vz = z; if (!P.pijak) P.vy = Math.max(P.vy, 2.5); terjang = selip = 0; oleng = lama; if (ampun) kedua = true; return true; };
  const ev = (n, d) => P.kejadian.push([n, d]);

  // I: { x, z } arah dunia (panjang 0..1), loncat/selip/terjang = baru ditekan, tahan = LONCAT sedang ditekan.
  P.langkah = (I) => {
    if (I.loncat) simpanLoncat = 0.14;
    simpanLoncat -= DT; jedaTerjang -= DT; sangkut -= DT; oleng -= DT;
    if (panjat) {
      panjat.t += DT;
      const k = Math.min(1, panjat.t / panjat.lama), naik = Math.min(1, k * 1.6), maju = Math.max(0, (k - 0.35) / 0.65);
      P.y = panjat.a[1] + (panjat.b[1] - panjat.a[1]) * naik;
      P.x = panjat.a[0] + (panjat.b[0] - panjat.a[0]) * maju; P.z = panjat.a[2] + (panjat.b[2] - panjat.a[2]) * maju;
      if (k === 1) { P.vx = panjat.n[0] * -3; P.vz = panjat.n[1] * -3; P.vy = 0; panjat = null; }
      return;
    }
    const besar = Math.min(1, Math.hypot(I.x, I.z));
    if (I.selip && P.pijak && selip <= 0) {
      selip = 0.62; const v = Math.max(LARI, Math.hypot(P.vx, P.vz)) * 1.12;
      dvx = Math.sin(P.yaw) * v; dvz = Math.cos(P.yaw) * v; ev('selip');
    }
    if (I.terjang && jedaTerjang <= 0) {
      const a = besar > 0.2 ? Math.atan2(I.x, I.z) : P.yaw;
      terjang = 0.17; jedaTerjang = 1.1; selip = 0; P.yaw = a; dvx = Math.sin(a) * 15; dvz = Math.cos(a) * 15; P.vy = Math.max(P.vy, 0); ev('terjang');
    }
    const kuat = sangkut > 0 ? LARI * 0.25 : LARI;
    if (terjang > 0) { terjang -= DT; P.vx = dvx; P.vz = dvz; if (terjang <= 0) { P.vx *= 0.6; P.vz *= 0.6; } }
    else if (selip > 0) { selip -= DT; P.vx = dvx; P.vz = dvz; if (!P.pijak) selip = 0; }
    else if (oleng <= 0) {
      const a = P.pijak ? (besar > 0.05 ? 52 : 46) : besar > 0.05 ? 26 : 7, tx = I.x * kuat, tz = I.z * kuat;
      const dx = tx - P.vx, dz = tz - P.vz, n = Math.hypot(dx, dz), l = Math.min(n, a * DT);
      if (n > 1e-6) { P.vx += (dx / n) * l; P.vz += (dz / n) * l; }
      if (besar > 0.1) { let b = Math.atan2(I.x, I.z) - P.yaw; b = Math.atan2(Math.sin(b), Math.cos(b)); P.yaw += b * Math.min(1, DT * 16); }
    }
    coyote = P.pijak ? 0.11 : coyote - DT;
    if (simpanLoncat > 0 && sangkut <= 0) {
      if (coyote > 0) { P.vy = LONCAT; simpanLoncat = coyote = 0; P.pijak = null; kedua = true; tahan = true; selip = 0; ev('loncat'); }
      else if (kedua) { P.vy = LONCAT2; simpanLoncat = 0; kedua = false; tahan = true; ev('loncat2'); }
    }
    // Tombol dilepas saat naik: loncatan lebih pendek.
    if (tahan && !I.tahan && P.vy > 3.2) { P.vy = 3.2; tahan = false; }
    if (P.vy <= 0) tahan = false;
    if (terjang <= 0) P.vy = Math.max(-26, P.vy - GRAV * DT);
    const pijakLama = P.pijak;
    P.x += P.vx * DT; P.z += P.vz * DT; P.y += P.vy * DT;

    for (const s of D.dekat(P.x, P.z)) {
      if (s.hilang || P.y + 1.5 < s.bawah) continue;
      const qx = Math.max(s.x - s.w, Math.min(s.x + s.w, P.x)), qz = Math.max(s.z - s.d, Math.min(s.z + s.d, P.z));
      let nx = P.x - qx, nz = P.z - qz, j = Math.hypot(nx, nz);
      if (j >= R) continue;
      const atas = puncak(s, qx, qz);
      if (P.y >= atas - TANGGA) continue;
      if (j < 1e-6) { // pusat sudah di dalam: keluar lewat sisi terdekat
        const kx = s.w - Math.abs(P.x - s.x), kz = s.d - Math.abs(P.z - s.z);
        if (kx < kz) { nx = Math.sign(P.x - s.x) || 1; nz = 0; j = -kx; } else { nx = 0; nz = Math.sign(P.z - s.z) || 1; j = -kz; }
      } else { nx /= j; nz /= j; }
      const tuju = [qx - nx * 0.42, qz - nz * 0.42], tinggi = puncak(s, Math.max(s.x - s.w, Math.min(s.x + s.w, tuju[0])), Math.max(s.z - s.d, Math.min(s.z + s.d, tuju[1])));
      if (!P.pijak && P.vy < 3.5 && P.y > 1.5 && atas - P.y < PANJAT && I.x * nx + I.z * nz < -0.3) {
        panjat = { t: 0, lama: 0.2 + 0.1 * (atas - P.y), a: [P.x, P.y, P.z], b: [tuju[0], tinggi, tuju[1]], n: [nx, nz], s };
        P.yaw = Math.atan2(-nx, -nz); P.vx = P.vz = P.vy = 0; terjang = selip = 0; ev('panjat'); return;
      }
      P.x += nx * (R - j); P.z += nz * (R - j);
      const v = P.vx * nx + P.vz * nz;
      if (v < 0) { P.vx -= v * nx; P.vz -= v * nz; if (terjang > 0) terjang = 0; if (selip > 0) selip = 0; }
    }

    let alas = null, t = -1;
    for (const s of D.dekat(P.x, P.z)) {
      if (s.hilang || Math.abs(P.x - s.x) > s.w + 0.1 || Math.abs(P.z - s.z) > s.d + 0.1) continue;
      const a = puncak(s, P.x, P.z);
      if (P.y >= a - TANGGA - 0.05 && a > t) { t = a; alas = s; }
    }
    P.pijak = null;
    if (alas) {
      if (P.y <= t) {
        if (P.vy <= 0.01 || pijakLama) { if (!pijakLama) ev('mendarat', -P.vy); P.pijak = alas; P.vy = 0; }
        P.y = t;
      } else if (pijakLama && P.vy <= 0 && P.y - t < 0.3) { P.y = t; P.vy = 0; P.pijak = alas; } // menempel saat turun lereng
    }
    if (P.pijak) { udara = 0; kedua = true; if (P.pijak.i != null) P.jalurKe = P.pijak.i; } else udara += DT;

    for (const j of D.jemuran) {
      if (sangkut <= -0.6 && selip <= 0 && Math.abs(P.z - j.z) < 0.22 && Math.abs(P.x - j.x) < j.w && P.y < j.y + 0.1 && P.y + 1.55 > j.y - 0.75) {
        sangkut = 0.55; P.vx *= 0.15; P.vz *= 0.15; terjang = 0; ev('sangkut', j);
      }
    }
    if (P.y < 0.6) ev('jatuh');
  };
  return P;
}
