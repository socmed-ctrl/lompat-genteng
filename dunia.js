// Peta atap kampung: dibuat dari angka acak berbenih, jadi tiap level selalu sama. Tanpa three.js supaya bisa diuji di node.
import { MEDAN } from './medan.js';
// Makin tinggi level: celah makin lebar, atap makin sempit (sempit), makin banyak atap rapuh, dan makin cepat runtuh (runtuh, detik).
export const LEVEL = [
  { nama: 'Pagi di Kampung', benih: 23, n: 14, celah: [1.5, 2.6], beda: 0.7, sempit: 1.05, rapuh: 0.1, runtuh: 1.5, tembok: 0, jemur: 0.2, waktu: 'pagi' },
  { nama: 'Jemuran Siang', benih: 8, n: 16, celah: [1.8, 3.1], beda: 0.9, sempit: 1, rapuh: 0.16, runtuh: 1.4, tembok: 0.06, jemur: 0.45, waktu: 'siang' },
  { nama: 'Sore Layangan', benih: 31, n: 18, celah: [2.1, 3.6], beda: 1.05, sempit: 0.97, rapuh: 0.24, runtuh: 1.3, tembok: 0.1, jemur: 0.4, waktu: 'sore' },
  { nama: 'Senja Gang Sempit', benih: 27, n: 20, celah: [2.4, 4], beda: 1.2, sempit: 0.93, rapuh: 0.32, runtuh: 1.2, tembok: 0.14, jemur: 0.4, waktu: 'senja' },
  { nama: 'Malam Ronda', benih: 29, n: 22, celah: [2.7, 4.4], beda: 1.3, sempit: 0.9, rapuh: 0.4, runtuh: 1.12, tembok: 0.17, jemur: 0.45, waktu: 'malam' },
  { nama: 'Genteng Tua', benih: 84, n: 24, celah: [3, 4.8], beda: 1.4, sempit: 0.87, rapuh: 0.5, runtuh: 1.04, tembok: 0.2, jemur: 0.45, waktu: 'pagi' },
  { nama: 'Terik di Atap', benih: 85, n: 26, celah: [3.3, 5.2], beda: 1.5, sempit: 0.83, rapuh: 0.6, runtuh: 0.97, tembok: 0.23, jemur: 0.5, waktu: 'siang' },
  { nama: 'Angin Senja', benih: 18, n: 31, celah: [3.6, 5.5], beda: 1.6, sempit: 0.8, rapuh: 0.7, runtuh: 0.9, tembok: 0.26, jemur: 0.5, waktu: 'senja' },
  { nama: 'Malam Tanpa Bulan', benih: 45, n: 34, celah: [3.9, 5.8], beda: 1.7, sempit: 0.77, rapuh: 0.8, runtuh: 0.84, tembok: 0.28, jemur: 0.5, waktu: 'malam' },
  { nama: 'Subuh ke Masjid', benih: 58, n: 37, celah: [4.2, 6.1], beda: 1.8, sempit: 0.74, rapuh: 0.9, runtuh: 0.78, tembok: 0.3, jemur: 0.5, waktu: 'subuh' },
];
// Rintangan per level. batang: peluang jalur setapak batang pohon, batangN: jumlah pijakannya, tapak: setengah lebarnya, barang: jenis lemparan (sapu, ember, kardus).
const RINTANG = {
  jemur: [0.35, 0.6, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95], ganda: [0, 0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
  batang: [0, 0, 0.12, 0.14, 0.15, 0.16, 0.18, 0.2, 0.22, 0.24], batangN: [0, 0, 2, 2, 3, 3, 3, 4, 4, 5], tapak: [1, 1, 0.85, 0.82, 0.78, 0.75, 0.72, 0.69, 0.66, 0.63],
  emak: [0, 2, 2, 3, 4, 4, 5, 6, 7, 8], barang: [1, 1, 1, 2, 2, 3, 3, 3, 3, 3], lemparJeda: [9, 5, 4.6, 4.2, 3.8, 3.5, 3.2, 2.9, 2.6, 2.4],
  layang: [0, 0, 3, 2, 2, 3, 3, 5, 4, 4], layangT: [4, 4, 3.8, 3.6, 3.5, 3.3, 3.2, 3, 2.8, 2.6],
  burung: [0, 0, 0, 2, 2, 2, 3, 3, 4, 4], burungT: [6, 6, 6, 5.6, 5.4, 5.2, 5, 4.8, 4.6, 4.4],
};
LEVEL.forEach((L, i) => { L.no = i; for (const k in RINTANG) L[k] = RINTANG[k][i]; });
export function acak(b) { return () => { b = (b + 0x6d2b79f5) | 0; let t = Math.imul(b ^ (b >>> 15), 1 | b); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Atap: pusat x,z; setengah lebar w (sumbu x) dan d (sumbu z); tinggi tepi h; naik = tinggi bubungan.
// Rumah model: tinggi diambil dari peta 25x25 hasil rakitan, diputar sesuai arah rumah. Tepi yang kosong dianggap setinggi cucuran.
function puncakModel(s, x, z) {
  const m = MEDAN[s.mdl], a = Math.max(-1, Math.min(1, (x - s.x) / s.w)), b = Math.max(-1, Math.min(1, (z - s.z) / s.d)), n = m.n;
  const [p, q] = [[a, b], [-b, a], [-a, -b], [b, -a]][s.putar];
  return Math.max(m.t[Math.round((q + 1) / 2 * (n - 1)) * n + Math.round((p + 1) / 2 * (n - 1))], m.u[1] * 0.55) / m.u[1] * s.tm;
}
export function puncak(s, x, z) {
  if (s.mdl) return puncakModel(s, x, z);
  if (s.jenis === 'pelanaZ') return s.h + s.naik * (1 - Math.min(1, Math.abs(x - s.x) / s.w));
  if (s.jenis === 'pelanaX') return s.h + s.naik * (1 - Math.min(1, Math.abs(z - s.z) / s.d));
  return s.h;
}
const potong = (a, b, m) => Math.abs(a.x - b.x) < a.w + b.w + m && Math.abs(a.z - b.z) < a.d + b.d + m;

export function buatDunia(L) {
  const r = acak(L.benih), ant = (a, b) => a + (b - a) * r();
  const jalur = [{ x: 0, z: 0, w: 4.5, d: 5, h: 6, naik: 0, jenis: 'dak', arah: [0, -1] }], celah = [], halangan = [], jemuran = [], koin = [];
  let hadap = [0, -1], samping = 0, rantai = 0, jedaRantai = 0;
  for (let i = 1; i < L.n; i++) {
    const p = jalur[i - 1], akhir = i === L.n - 1;
    let s, coba = 0;
    // Jalur setapak: beberapa batang pohon tegak berurutan sebagai pengganti atap.
    if (!rantai && --jedaRantai < 0 && i > 3 && i < L.n - L.batangN - 2 && p.jenis !== 'tembok' && r() < L.batang) { rantai = L.batangN; jedaRantai = 4; }
    const tapak = rantai > 0; if (tapak) rantai--;
    do {
      // Rute maju ke -z, sesekali berbelok ke samping satu atau dua atap lalu maju lagi.
      let a = [0, -1];
      if (!akhir && !tapak && i > 2 && p.jenis !== 'tembok' && p.jenis !== 'batang') {
        if (samping && r() < 0.45) a = [samping, 0];
        else if (hadap[0] === 0 && r() < 0.3) a = [r() < 0.5 ? -1 : 1, 0];
      }
      const x = r(), jenis = akhir ? 'dak' : tapak ? 'batang' : a[1] && p.jenis !== 'tembok' && x < L.tembok ? 'tembok' : x < 0.44 + L.no * 0.018 ? 'dak' : x < 0.72 + L.no * 0.009 ? 'pelanaZ' : 'pelanaX';
      const w = tapak ? L.tapak : jenis === 'tembok' ? 0.55 : akhir ? 5.5 : ant(3, 4.6) * L.sempit, d = tapak ? L.tapak : jenis === 'tembok' ? ant(3, 4.2) : akhir ? 5.5 : ant(3.2, 5) * L.sempit;
      const g = tapak ? ant(1.3, 1.9 + L.no * 0.07) : ant(...L.celah), naik = jenis === 'pelanaZ' ? w * 0.36 : jenis === 'pelanaX' ? d * 0.36 : 0;
      let dh = ant(-L.beda, L.beda);
      if (g > 4.6) dh = Math.min(dh, 0.6); if (tapak) dh *= 0.4;
      const h = Math.min(10, Math.max(4.6, p.h + dh)), geser = ant(-1, 1);
      s = a[1]
        ? { x: p.x + geser * (tapak || p.jenis === 'batang') * 0.8 + geser * (!tapak && p.jenis !== 'batang') * Math.max(0, Math.min(2.2, p.w + w - 2.4) * (p.jenis === 'tembok' || jenis === 'tembok' ? 0.3 : 1)), z: p.z - (p.d + g + d) }
        : { x: p.x + a[0] * (p.w + g + w), z: p.z + geser * 1.6 };
      Object.assign(s, { w, d, h, naik, jenis, arah: a, g });
      s.rapuh = !akhir && i > 2 && !p.rapuh && jenis === 'dak' && r() < L.rapuh * (1 - L.no * 0.045);
    } while (jalur.some((q, j) => potong(q, s, j === i - 1 ? 0.5 : 1.8)) && ++coba < 60);
    samping = s.arah[0]; hadap = s.arah;
    // Sela antar atap dikosongkan supaya jatuhnya ke gang, bukan ke atap lain.
    celah.push(s.arah[1] ? { x: (p.x + s.x) / 2, z: (p.z - p.d + s.z + s.d) / 2, w: Math.max(p.w, s.w) + 0.6, d: s.g / 2 } : { x: (p.x + s.arah[0] * p.w + s.x - s.arah[0] * s.w) / 2, z: (p.z + s.z) / 2, w: s.g / 2, d: Math.max(p.d, s.d) + 0.6 });
    jalur.push(s);
  }
  let lalu = 0; const kecil = (s) => s.jenis === 'tembok' || s.jenis === 'batang';
  jalur.forEach((s, i) => { s.i = i; s.bawah = 0; s.titik = i - lalu >= 5 && i < L.n - 1 && !s.rapuh && !kecil(s); if (s.titik) lalu = i; });

  jalur.forEach((s, i) => {
    const maju = jalur[i + 1]?.arah;
    if (i && i < L.n - 1 && s.jenis === 'dak' && !s.rapuh && !s.titik) {
      if (s.arah[1] && maju?.[1] && r() < L.jemur) {
        const dua = r() < L.ganda, z = s.z + ant(-0.5, 0.5); s.jemur = true;
        for (const o of dua ? [0.65, -0.65] : [0]) jemuran.push({ x: s.x, z: z + o, w: s.w - 0.25, y: s.h + 1.75, benih: r() });
      }
      else if (r() < 0.75) { // toren di pojok yang tidak menutup rute
        const kx = s.arah[0] || (maju?.[0] ? -maju[0] : r() < 0.5 ? -1 : 1);
        const kz = s.arah[0] && maju?.[0] ? (r() < 0.5 ? 1 : -1) : s.arah[0] ? 1 : maju?.[0] ? -1 : -0.2;
        halangan.push({ x: s.x + kx * (s.w - 0.95), z: s.z + (s.d - 0.95) * kz, w: 0.62, d: 0.62, h: s.h + 1.9, bawah: s.h, naik: 0, jenis: 'toren', warna: r() });
      }
    }
    // Koin menandai garis lari dan lengkung loncatan.
    if (i) {
      const p = jalur[i - 1], [ax, az] = s.arah;
      const x0 = ax ? p.x + ax * p.w : (p.x + s.x) / 2, z0 = az ? p.z - p.d : (p.z + s.z) / 2;
      const x1 = ax ? s.x - ax * s.w : x0, z1 = az ? s.z + s.d : z0;
      for (let k = 0; k < 3; k++) { if (s.jenis === 'batang' && k !== 1) continue; const t = k / 2; koin.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, y: p.h + (s.h - p.h) * t + 1.5 + Math.sin(Math.PI * t) * 0.7 }); }
      if (!kecil(s) && i < L.n - 1) koin.push({ x: s.x, z: s.z, y: puncak(s, s.x, s.z) + 0.9 });
    }
  });

  // Rumah pengisi di kiri-kanan rute, selalu lebih rendah sehingga pemain bisa naik lagi.
  const isi = [], pohon = [], f = jalur.at(-1), masjid = { x: f.x, z: f.z - 36, w: 15, d: 15 }, halaman = { x: f.x, z: f.z - 28, w: 12, d: 23 };
  const jauhMasjid = (s) => !potong(masjid, s, 0) && !potong(halaman, s, 0);
  const bx = [Math.min(...jalur.map((s) => s.x)) - 85, Math.max(...jalur.map((s) => s.x)) + 85], bz = [jalur.at(-1).z - 130, 60];
  for (let x = bx[0]; x < bx[1]; x += 10.4) for (let z = bz[0]; z < bz[1]; z += 10.8) {
    const dekat = jalur.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
    const x0 = r(), jenis = x0 < 0.24 ? 'dak' : x0 < 0.62 ? 'pelanaZ' : 'pelanaX', w = ant(3.2, 4.5), d = ant(3.3, 4.7);
    const s = { x: x + ant(-0.6, 0.6), z: z + ant(-0.6, 0.6), w, d, jenis, bawah: 0, naik: jenis === 'pelanaZ' ? w * 0.36 : jenis === 'pelanaX' ? d * 0.36 : 0, isi: true };
    s.h = Math.max(2.9, dekat.h - ant(1.2, 3.2) - s.naik * 0.6);
    const kosong = () => !jalur.some((q) => potong(q, s, 1.5)) && !celah.some((q) => potong(q, s, 0.7));
    for (let k = 0; k < 4 && !kosong(); k++) { s.w *= 0.8; s.d *= 0.8; s.naik *= 0.8; s.x += Math.sign(s.x - dekat.x) * 0.9; }
    if (kosong() && s.w > 1.7 && r() < 0.86 && jauhMasjid(s) && !isi.some((q) => potong(q, s, 0.5))) isi.push(s);
    else { const t = { x, z, w: 1.1, d: 1.1 }; if (jauhMasjid(t) && !jalur.some((q) => potong(q, t, 1.2)) && !celah.some((q) => potong(q, t, 1.4)) && !isi.some((q) => potong(q, t, 0.2))) pohon.push({ x, z, t: Math.min(dekat.h + 1, ant(5.5, 9)), jenis: r() < 0.55 ? 'kelapa' : 'mangga', b: r() }); }
  }
  // Model dipilih dari bentuk rumahnya: gemuk dan rendah satu lantai, jangkung dua atau tiga lantai.
  for (const s of isi) {
    const q = acak((s.x * 977 + s.z * 131) | 0), k = (s.h + s.naik) / (s.w + s.d); s.tm = s.h + s.naik;
    s.mdl = k > 0.8 ? (q() < 0.5 ? 'ruko' : 'rumah2') : q() < 0.72 ? 'rumah1' : 'rumah2'; s.putar = Math.floor(q() * 4); s.rona = q();
  }
  const padat = [...jalur, ...isi, ...halangan];
  // Kisi 8 m supaya tabrakan hanya memeriksa benda di dekat pemain.
  const kisi = new Map(), K = 8;
  for (const s of padat) for (let a = Math.floor((s.x - s.w - 1) / K); a <= Math.floor((s.x + s.w + 1) / K); a++) for (let b = Math.floor((s.z - s.d - 1) / K); b <= Math.floor((s.z + s.d + 1) / K); b++) {
    const k = a * 10007 + b; kisi.has(k) ? kisi.get(k).push(s) : kisi.set(k, [s]);
  }
  const KOSONG = [];
  const dekat = (x, z) => kisi.get(Math.floor(x / K) * 10007 + Math.floor(z / K)) || KOSONG;
  // Tempat rintangan bergerak: tersebar merata, satu jenis per atap, tidak di titik simpan.
  const q = acak(L.benih * 7919 + 11), pakai = new Set(), rintangan = { layang: [], burung: [], emak: [] };
  const pilih = (n, boleh, taruh) => { const c = jalur.filter((s) => s.i > 2 && s.i < L.n - 1 && !pakai.has(s.i) && boleh(s, jalur[s.i - 1])); for (let k = 0; k < n && c.length; k++) { const j = Math.min(c.length - 1, Math.floor((k + q()) / n * c.length)); for (let u = 0; u < c.length; u++) { const s = c[(j + u) % c.length]; if (pakai.has(s.i) || !taruh(s, jalur[s.i - 1])) continue; pakai.add(s.i); break; } } };
  pilih(L.layang, (s, p) => s.arah[1] && !kecil(s) && !kecil(p) && !p.rapuh, (s, p) => rintangan.layang.push({ i: s.i, x: (p.x + s.x) / 2, z: (p.z - p.d + s.z + s.d) / 2, y: (p.h + s.h) / 2 + 2 }));
  pilih(L.burung, (s) => s.arah[1] && !kecil(s) && (!s.rapuh || L.no > 5) && !s.jemur && !s.titik, (s) => rintangan.burung.push({ i: s.i, x: s.x, z: s.z, y: puncak(s, s.x, s.z) + 1.35 }));
  if (L.no > 4) pakai.clear(); // level atas: lemparan bisa datang bersamaan dengan layangan atau burung
  pilih(L.emak, (s) => !kecil(s), (s) => {
    const a = q() < 0.5 ? 1 : -1; // berdiri di gang yang kosong, sedikit di depan pemain
    for (const j of [2.2, 3.4, 4.8, 6.4, 8]) for (const k of [a, -a]) for (const o of [0, -2.5, 2.5, -5, 5]) { const x = s.x + k * (s.w + j), z = s.z + o; if (padat.every((e) => Math.abs(e.x - x) > e.w + 0.75 || Math.abs(e.z - z) > e.d + 0.75) && pohon.every((e) => Math.hypot(e.x - x, e.z - z) > 1.6)) return rintangan.emak.push({ i: s.i, x, z }); }
    return 0;
  });
  // Spanduk merek: hiasan tanpa tabrakan. Yang melintang ada di ujung atap awal dan titik simpan, yang lain berdiri di samping rute.
  const spanduk = [], alas = (x, z) => dekat(x, z).reduce((t, s) => Math.abs(x - s.x) < s.w && Math.abs(z - s.z) < s.d ? Math.max(t, puncak(s, x, z)) : t, 0);
  for (const s of jalur) if (!s.i || s.titik) {
    const e = jalur[s.i + 1].arah, m = e[1] ? s.w : s.d, u = (e[1] ? s.d : s.w) - 0.2, w = Math.min(5.2, m * 2 - 0.5), x = s.x + e[0] * u, z = s.z + e[1] * u, h = w / 4, a = w / 2 + 0.14;
    spanduk.push({ i: s.i, lintang: true, x, z, w, h, y: s.h + s.naik + 3.6 + h / 2, yaw: Math.atan2(-e[0], -e[1]), alas: e[1] ? [alas(x - a, z), alas(x + a, z)] : e[0] < 0 ? [alas(x, z + a), alas(x, z - a)] : [alas(x, z - a), alas(x, z + a)].reverse() });
  }
  let akhirPapan = -9;
  for (const s of jalur) {
    if (s.i < 2 || s.i > L.n - 2 || s.i - akhirPapan < 4 || kecil(s) || !s.arah[1] || rintangan.emak.some((e) => Math.abs(e.i - s.i) < 2) && s.i - akhirPapan < 7) continue;
    const w = 3.6, h = w / 2, n = jalur[s.i + 1];
    for (const k of n.x > s.x ? [-1, 1] : [1, -1]) {
      const x = s.x + k * (s.w + 0.7 + w / 2), z = s.z - s.d * 0.3, q = { x, z, w: w / 2 + 0.3, d: 0.5 };
      if (jalur.some((o) => o !== s && potong(o, q, 0.9)) || celah.some((o) => potong(o, q, 0.2)) || halangan.some((o) => potong(o, q, 0.2)) || rintangan.emak.some((e) => Math.abs(e.x - x) < 3 && Math.abs(e.z - z) < 4)) continue;
      spanduk.push({ i: s.i, x, z, w, h, y: s.h + 1.1 + h / 2, yaw: -k * 0.3, alas: [0, 0] }); akhirPapan = s.i; break;
    }
  }
  return { L, spanduk, rintangan, celah, jalur, isi, halangan, jemuran, koin, pohon, masjid, dekat, batas: { bx, bz } };
}
export const tinggiDi = (D, x, z) => { let t = 0; for (const s of D.dekat(x, z)) if (!s.hilang && Math.abs(x - s.x) < s.w && Math.abs(z - s.z) < s.d) t = Math.max(t, puncak(s, x, z)); return t; };
