import * as THREE from 'three';
import { LEVEL, buatDunia, puncak, tinggiDi } from './dunia.js';
import { buatPemain, DT } from './fisika.js';
import { buatRupa, siapAset } from './gambar.js';
import { buatLawan, TERIAK } from './rintangan.js';
import { rupaLawan } from './rupa-rintangan.js';
import { buatTokoh } from './karakter.js';
import { buatPasca } from './pasca.js';
import { angin } from './tanaman.js';
import * as suara from './suara.js';

const $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false; // tata warna dikerjakan pasca.js
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.15, 900);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), surya = new THREE.DirectionalLight(0xffffff, 3);
surya.castShadow = true; surya.shadow.bias = -0.0003; surya.shadow.normalBias = 0.035;
Object.assign(surya.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 170 });
const senter = new THREE.PointLight(0xffd9a0, 0, 13, 1.6);
scene.add(hemi, surya, surya.target, senter);
document.body.classList.add('muat');
const [bocah] = await Promise.all([buatTokoh(), siapAset()]); scene.add(bocah.g); document.body.classList.remove('muat');
// Tingkat mutu: turun satu tingkat bila GPU kewalahan, lalu dicoba naik lagi. Paling rendah pun tetap 72% resolusi supaya tidak kotak-kotak.
const TINGKAT = [{ skala: 1.25, ao: true, msaa: 4, bayang: 4096 }, { skala: 1, ao: true, msaa: 4, bayang: 4096 }, { skala: 1, ao: true, msaa: 2, bayang: 2048 }, { skala: 0.86, ao: true, msaa: 2, bayang: 2048 }, { skala: 0.8, ao: false, msaa: 2, bayang: 1536 }, { skala: 0.72, ao: false, msaa: 0, bayang: 1024 }];
const kartuGrafis = (() => { const c = renderer.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })(), lambat = /Intel|SwiftShader|Basic Render/i.test(kartuGrafis);
if (lambat) $('grafis').hidden = false;
const pasca = buatPasca(renderer); let mutu = lambat ? 5 : 1, langitan = 0;
function ukur() {
  const Q = TINGKAT[mutu], layar = Math.min(innerWidth * devicePixelRatio, 1920); renderer.setPixelRatio(layar / innerWidth * Q.skala); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); pasca.atur(Q);
  if (surya.shadow.mapSize.x !== Q.bayang) { surya.shadow.mapSize.set(Q.bayang, Q.bayang); surya.shadow.map?.dispose(); surya.shadow.map = null; }
}
addEventListener('resize', ukur); ukur();
// Cahaya sekitar diambil dari langit foto level itu.
const pmrem = new THREE.PMREMGenerator(renderer); let sekitar;
function cahayaLangit() { const k = new THREE.Scene(), u = W.langit.material.uniforms, l = new THREE.Mesh(W.langit.geometry, W.langit.material); u.bola.value = 0; k.add(l); sekitar?.dispose(); sekitar = pmrem.fromScene(k, 0, 0.1, 900); u.bola.value = 1; scene.environment = sekitar.texture; }

// Debu, percikan koin, dan pecahan atap.
const NP = 160, debu = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), NP), butir = Array.from({ length: NP }, () => ({ u: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); let ib = 0;
debu.frustumCulled = false; for (let i = 0; i < NP; i++) debu.setColorAt(i, new THREE.Color(1, 1, 1)); scene.add(debu);
const warnaT = new THREE.Color(), mT = new THREE.Matrix4(), vT = new THREE.Vector3(), qT = new THREE.Quaternion(), sT = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
function sembur(x, y, z, n, c, kuat, r = 0.09, g = 3) { for (let i = 0; i < n; i++) { const b = butir[ib], a = Math.random() * 6.3; b.p.set(x, y, z); b.v.set(Math.cos(a) * kuat * Math.random(), kuat * (0.3 + Math.random() * 0.7), Math.sin(a) * kuat * Math.random()); b.u = b.l = 0.35 + Math.random() * 0.35; b.r = r * (0.6 + Math.random() * 0.8); b.g = g; debu.setColorAt(ib, warnaT.set(c)); ib = (ib + 1) % NP; } debu.instanceColor.needsUpdate = true; }

let tahanMutu = 3, D, P, W, level = 0, state = 'menu', nyawa = 3, uang = 0, t = 0, simpan = 0, jeda0 = 0, ambil = new Set(), aman = new Set(), runtun = 0, fasaLangkah = 0, yawK = 0, pitch = 0.36, bebas = 9, goyang = 0, jam = 0, tunda = 0, gagalT = 0;
const pos = new THREE.Vector3(), lihat = new THREE.Vector3(), NYAWA = 3;
const rekor = (l) => { try { return JSON.parse(localStorage.getItem('genteng10-' + l)); } catch { return null; } };
const fw = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`, total = { t: 0, sandal: 0, dari: 0 };
let R, RL, kenal = new Set(), nama = '', gelap = 0, A = null; // A: adegan akhir yang sedang berjalan

function muat(l) {
  level = l; if (W) { scene.remove(W.g); W.buang(); }
  D = buatDunia(LEVEL[l]); W = buatRupa(D); scene.add(W.g); P = buatPemain(D); R = buatLawan(D); RL = rupaLawan(R); W.g.add(RL.g);
  const S = W.S, K = pasca.akhir; scene.fog = new THREE.Fog(S.kabut, 30, S.jauh); hemi.color.set(S.langit); hemi.groundColor.set(S.tanah); hemi.intensity = S.isi; surya.color.set(S.matahari); surya.intensity = S.kuat; senter.intensity = S.lampu === 1 ? 18 : 0;
  K.pajan.value = S.pajan; K.sinar.value.set(S.matahari); K.arah.value.set(...S.arah).normalize(); K.kabut.value = S.haze; K.hangat.value.setRGB(...S.hangat); A = null; cahayaLangit(); tahanMutu = 3;
  ulangLevel();
}
function ulangLevel() { nyawa = NYAWA; uang = t = runtun = simpan = 0; ambil = new Set(); aman = new Set(); W.bendera.forEach((b) => b.m.material.color.set(0xb9bcc6)); taruh(); hud(); }
function pulihAtap() { for (const a of W.rapuh) { a.s.hilang = false; a.s.pijakT = 0; a.v = 0; a.g.visible = true; a.g.position.set(a.s.x, a.s.h, a.s.z); a.g.rotation.set(0, 0, 0); } }
const arahRute = () => { const s = D.jalur[P.jalurKe], n = D.jalur[P.jalurKe + 1]; if (!n) return 0; const x = n.x - P.x, z = n.z - P.z; return Math.hypot(x, z) < 1 ? yawK : Math.atan2(-x, -z); };
function taruh() { pulihAtap(); P.kejadian.length = 0; P.taruh(D.jalur[simpan]); R.segar(); const n = D.jalur[simpan + 1]; P.yaw = Math.atan2(n.x - P.x, n.z - P.z); yawK = arahRute(); pitch = 0.36; bebas = 9; kamera(1); }

function hud() {
  $('uang').textContent = `${uang}/${D.koin.length}`; $('lvl').textContent = `Level ${level + 1}`; $('waktu').textContent = fw(t);
  $('nyawa').innerHTML = '♥'.repeat(nyawa) + `<i>${'♥'.repeat(NYAWA - nyawa)}</i>`;
  $('rel').firstChild.style.width = `${P.jalurKe / (LEVEL[level].n - 1) * 100}%`;
}
let ucapT; function ucap(t) { $('ucap').textContent = `“${t}”`; $('ucap').classList.add('ada'); clearTimeout(ucapT); ucapT = setTimeout(() => $('ucap').classList.remove('ada'), 1800); }
let kabarT; function kabar(a, b = '', ms = 1700) { $('kabar').textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; $('kabar').append(s); } $('kabar').classList.add('ada'); clearTimeout(kabarT); kabarT = setTimeout(() => $('kabar').classList.remove('ada'), ms); }
function ganti(s) {
  state = s; if (s === 'tamat') window.hitung?.('tamat'); tunda = 0.35;
  document.body.classList.toggle('main', s !== 'menu'); $('menu').classList.toggle('buka', s === 'menu'); $('panel').classList.toggle('buka', ['jeda', 'gagal', 'selesai', 'tamat'].includes(s));
  suara.main(s === 'main', level); document.body.classList.toggle('adegan', s === 'adegan' || s === 'tamat');
  kirim({ info: { menu: 'LONCAT untuk mulai', adegan: 'Sampai di masjid', tamat: 'LONCAT ke menu', main: LEVEL[level].nama, jeda: 'LONCAT untuk lanjut', gagal: 'LONCAT untuk ulang', selesai: 'LONCAT untuk lanjut' }[s], menu: s === 'menu' ? 1 : 0, nama });
}
function panel(j, x, a) { $('pJudul').textContent = j; $('pTeks').textContent = x; $('pAksi').textContent = a; }
function mulai() { window.hitung?.('level', level + 1); suara.mulai(); ulangLevel(); ganti('main'); kabar(`Level ${level + 1}`, LEVEL[level].nama + (level ? '' : '. Atap merah rapuh, jangan berhenti di atasnya'), 3000); }
function jeda(sebab = '') { if (state !== 'main') return; panel('Jeda', sebab, 'LONCAT lanjut, ULANG kembali ke menu'); ganti('jeda'); }
function selesai() {
  const l = rekor(level), baru = !l || t < l.t; localStorage.setItem('genteng10-' + level, JSON.stringify({ t: baru ? t : l.t }));
  suara.bunyi('finis'); getar([60, 60, 60, 60, 160]);
  total.t += t; total.sandal += uang; total.dari += D.koin.length;
  if (level === LEVEL.length - 1) return mulaiAdegan();
  if (window.EDISI && level + 1 >= EDISI.batas) { panel('Demo selesai', `${EDISI.batas} level pertama tuntas dalam ${fw(total.t)}.\nVersi lengkap punya ${LEVEL.length} level. Harganya ${EDISI.harga}.`, 'LONCAT kembali ke menu'); ganti('selesai'); document.body.classList.add('habis'); return; }
  panel(`Level ${level + 1} selesai`, `Waktu ${fw(t)}${baru ? ', rekor baru' : `, rekor ${fw(l.t)}`}\n${uang} dari ${D.koin.length} pasang sandal`, `LONCAT lanjut ke level ${level + 2}, ${LEVEL[level + 1].nama}`); ganti('selesai');
}
// Mulai permainan baru dari menu: nama wajib diisi.
function baru() {
  if (!nama) { $('ajakan').textContent = 'Isi nama dulu, ya.'; $('nama').focus(); kirim({ info: 'Isi nama dulu', menu: 1, nama }); return; }
  Object.assign(total, { t: 0, sandal: 0, dari: 0 }); $('nama').blur(); if (level) muat(0); mulai();
}
function keMenu() { if (level) muat(0); else ulangLevel(); ganti('menu'); tulisHp(); }
function isiNama(v, dariHp) { nama = String(v ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 14); if (dariHp || $('nama').value !== nama) $('nama').value = nama; nama = nama.trim(); if (!dariHp) kirim({ nama, menu: state === 'menu' ? 1 : 0 }); }

// Adegan penutup: pemain menghampiri masjid saat subuh lalu menaruh sepasang sandal di tangga pintunya.
const kA = new THREE.Vector3(), tA = new THREE.Vector3(), halus = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function mulaiAdegan() { A = { t: 0, taruh: false, tamat: false }; ganti('adegan'); W.adegan.bawa.visible = true; }
function adegan(dt) {
  A.t += dt; const q = W.adegan, x = q.x, d = q.depan, T = A.t - 0.7; gelap = A.t < 0.7 ? A.t / 0.7 : Math.max(0, 1 - (A.t - 0.9) / 0.8);
  if (A.t < 0.7) return; // layar menggelap sebelum pindah tempat
  const JALAN = 6.2, z0 = d + 11, z1 = d + 0.46, f = Math.min(1, T / JALAN), lj = f < 1 ? (z0 - z1) / JALAN : 0, jongkok = halus((T - 6.3) / 0.7) * (1 - halus((T - 8.7) / 0.8)), mundur = halus((T - 9.7) / 1.6);
  P.x = x; P.z = z0 + (z1 - z0) * f + mundur * 0.5; P.y = P.z < d + 1 ? 0.17 : 0.05; P.yaw = Math.PI; P.vx = P.vy = 0; P.vz = -lj;
  bocah.g.position.set(P.x, P.y, P.z); bocah.g.rotation.y = P.yaw; bocah.adegan(dt, lj, jongkok, q.taruh);
  if (T > 7.7 && !A.taruh) { A.taruh = true; suara.bunyi('taruh'); getar(40); }
  if (A.taruh) { q.bawa.position.copy(q.taruh); q.bawa.rotation.set(-Math.PI / 2, 0, 0); }
  else { bocah.tangan.getWorldPosition(tA); const k = halus((T - 7) / 0.7); q.bawa.position.set(tA.x, tA.y - 0.12, tA.z - 0.04).lerp(q.taruh, k); q.bawa.rotation.set(-Math.PI / 2 * k - 0.25 * (1 - k), (1 - k) * 1.2, 0); }
  if (T < 4.6) { const k = T / 4.6; kA.set(x + 2.6 - k * 0.8, 1.25 + k * 0.5, P.z + 5.4 - k * 0.7); tA.set(x - 0.4, 2.9 - k * 0.9, d - 3); }
  else if (T < 9.4) { const k = halus((T - 4.6) / 4); kA.set(x + 2.7 - k * 1.0, 1.15 - k * 0.2, d + 1.5 - k * 0.05); tA.set(x, 0.95 - k * 0.4, d + 0.35 - k * 0.2); }
  else { const k = halus((T - 9.4) / 6); kA.set(x + 3.2 - k * 1.2, 1.1 + k * 4.2, d + 4.5 + k * 13.5); tA.set(x - k * 0.6, 1 + k * 5.6, d - 1 - k * 4); }
  camera.position.copy(kA); camera.lookAt(tA);
  if (T > 13 && !A.tamat) { A.tamat = true; suara.bunyi('finis'); getar([60, 60, 60, 60, 160]); panel(`Tamat, ${nama || 'Pemain'}!`, `10 level dalam ${fw(total.t)}\n${total.sandal} dari ${total.dari} pasang sandal terkumpul`, 'LONCAT kembali ke menu'); ganti('tamat'); }
}
function jatuh() {
  if (gagalT > 0) return;
  gagalT = 0.75; nyawa--; runtun = 0; suara.bunyi('jatuh'); getar(180); goyang = 0.5; sembur(P.x, 0.4, P.z, 24, 0xcbb79a, 4, 0.2); hud();
}
function habisJatuh() { if (nyawa <= 0) { suara.bunyi('kalah'); panel('Yah, jatuh', `Sampai atap ${P.jalurKe} dari ${LEVEL[level].n - 1}`, `LONCAT ulang level ${level + 1}, ULANG kembali ke menu`); ganti('gagal'); } else { taruh(); kabar(`Sisa ${nyawa} nyawa`, '', 1100); } }

// Masukan: stik HP lewat relay, atau papan ketik sebagai cadangan.
const pad = { x: 0, y: 0, cx: 0, cy: 0, b: 0 }, tombol = new Set(); let tekan = 0, bLama = 0;
const KUNCI = { Space: 1, ShiftLeft: 2, KeyC: 2, KeyE: 4, KeyF: 8, KeyR: 16, Escape: 32, KeyP: 32, Enter: 1 };
addEventListener('keydown', (e) => { if (e.target.id === 'nama') { suara.mulai(); if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); isiNama($('nama').value); if (state === 'menu') baru(); } return; } if (e.code === 'KeyM') return suara.bisu(); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); suara.mulai(); tombol.add(e.code); });
addEventListener('keyup', (e) => tombol.delete(e.code)); addEventListener('blur', () => tombol.clear());
addEventListener('pointerdown', () => suara.mulai());
$('nama').addEventListener('input', () => isiNama($('nama').value)); $('mulai').onclick = () => { if (state === 'menu') baru(); };
document.addEventListener('focusin', (e) => { if (e.target.tagName === 'BUTTON') e.target.blur(); });
function masukan() {
  const k = (...c) => c.some((x) => tombol.has(x)) ? 1 : 0; let b = pad.b; for (const [c, v] of Object.entries(KUNCI)) if (tombol.has(c)) b |= v;
  let x = pad.x + k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = pad.y + k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
  tekan |= b & ~bLama; bLama = b; return { x, y, b };
}
function tekanMenu(I) {
  const k = tekan; tekan = 0; if (tunda > 0) return;
  if (state === 'menu') { if (k & 33) baru(); }
  else if (state === 'jeda') { if (k & 33) ganti('main'); else if (k & 16) keMenu(); }
  else if (state === 'gagal') { if (k & 33) mulai(); else if (k & 16) keMenu(); }
  else if (state === 'selesai' && window.EDISI && level + 1 >= EDISI.batas) { if (k & 33) { document.body.classList.remove('habis'); keMenu(); } }
  else if (state === 'selesai' && k & 33) { muat(level + 1); mulai(); }
  else if (state === 'tamat' && k & 33) keMenu();
}

const I = { x: 0, z: 0 }; let sisa = 0;
function main(dt, M) {
  if (tekan & 32) { tekan = 0; return jeda(); }
  if (gagalT > 0) { gagalT -= dt; tekan = 0; if (gagalT <= 0) habisJatuh(); return; }
  if (tekan & 16) { tekan &= ~16; taruh(); kabar('Kembali ke titik simpan', '', 900); return; }
  if (tekan & 8) bebas = 9;
  t += dt; const s = Math.sin(yawK), c = Math.cos(yawK);
  I.x = M.x * c + M.y * s; I.z = -M.x * s + M.y * c; I.tahan = !!(M.b & 1);
  I.loncat = !!(tekan & 1); I.selip = !!(tekan & 2); I.terjang = !!(tekan & 4); tekan = 0;
  sisa = Math.min(sisa + dt, 0.1);
  while (sisa >= DT) { sisa -= DT; P.langkah(I); I.loncat = I.selip = I.terjang = false; if (P.kejadian.some((e) => e[0] === 'jatuh')) break; }
  for (const [e, d] of P.kejadian.splice(0)) {
    if (e === 'jatuh') { jatuh(); break; }
    suara.bunyi(e, d);
    if (e === 'mendarat') { bocah.hentak(d); if (d > 4) sembur(P.x, P.y + 0.05, P.z, Math.min(14, d | 0), 0xd9c6a8, 1.6, 0.08); if (d > 12) { goyang = 0.18; getar(30); } }
    if (e === 'loncat' || e === 'loncat2' || e === 'terjang') sembur(P.x, P.y + 0.1, P.z, 6, 0xf4ead8, 1.3, 0.07);
    if (e === 'sangkut') { kabar('Kesangkut jemuran!', 'Tekan SELIP untuk lewat di bawahnya', 1500); getar(90); }
  }
  R.langkah(P, dt, true);
  for (const [e, a, b] of R.kejadian.splice(0)) {
    const j = a && a.x !== undefined ? Math.hypot(a.x - P.x, a.z - P.z) : 0, kiri = a && a.x !== undefined ? ((a.x - P.x) * c - (a.z - P.z) * s) / 10 : 0;
    if (e === 'teriak') { suara.teriak(b, j, kiri); ucap(TERIAK[b]); }
    if (e === 'lempar') { a.tLempar = R.t; suara.bunyi('lempar'); if (!kenal.has('emak')) { kenal.add('emak'); kabar('Awas lemparan!', 'Hindari lingkaran merah', 1500); } }
    if (e === 'burung') { suara.bunyi('gagak', kiri); if (!kenal.has(e)) { kenal.add(e); kabar('Awas burung!', 'SELIP untuk merunduk', 1500); } }
    if (e === 'layang') { suara.bunyi('desir'); if (!kenal.has(e)) { kenal.add(e); kabar('Awas layangan!', 'Tunggu lewat, baru loncat', 1700); } }
    if (e === 'gedebuk') { suara.bunyi('gedebuk', a.jenis); sembur(a.x, a.y, a.z, 6, 0xd9c6a8, 1.6, 0.07); }
    if (e === 'kena') { suara.bunyi('kena', a); getar([60, 30, 90]); goyang = 0.25; runtun = 0; sembur(P.x, P.y + 1.1, P.z, 10, 0xfff0c0, 3, 0.07); kabar(`Kena ${a}!`, '', 900); }
  }
  // Atap rapuh: retak saat diinjak, lalu runtuh.
  for (const a of W.rapuh) {
    if (P.pijak === a.s && !a.s.pijakT) { a.s.pijakT = 0.001; suara.bunyi('retak'); getar([20, 40, 20]); }
    if (!a.s.pijakT) continue;
    a.s.pijakT += dt;
    if (!a.s.hilang) { a.g.rotation.z = Math.sin(a.s.pijakT * 60) * 0.006 * Math.min(1, a.s.pijakT * 2); if (a.s.pijakT > LEVEL[level].runtuh) { a.s.hilang = true; a.v = 0; suara.bunyi('runtuh'); sembur(a.s.x, a.s.h, a.s.z, 26, 0xd9a35a, 4, 0.16, 9); } }
    else { a.v += 20 * dt; a.g.position.y -= a.v * dt; a.g.rotation.x += dt * 0.7; if (a.g.position.y < -3) a.g.visible = false; }
  }
  D.koin.forEach((k, i) => { if (!ambil.has(i) && Math.abs(k.x - P.x) < 0.85 && Math.abs(k.z - P.z) < 0.85 && Math.abs(k.y - P.y - 0.8) < 1.35) { ambil.add(i); uang++; suara.bunyi('koin', runtun++); sembur(k.x, k.y, k.z, 6, i % 2 ? 0xffffff : 0x3b8df0, 2.2, 0.05, 5); } });
  if (P.pijak?.titik && !aman.has(P.pijak.i)) { aman.add(P.pijak.i); simpan = Math.max(simpan, P.pijak.i); const b = W.bendera.find((q) => q.s === P.pijak); b.m.material.color.set(0xe0262e); suara.bunyi('titik'); getar(40); kabar('Titik simpan', '', 1000); }
  const v = Math.hypot(P.vx, P.vz);
  if (P.pijak && v > 1.5 && !P.info().selip) { fasaLangkah += dt * (3.5 + v * 1.55) / Math.PI; if (fasaLangkah > 1) { fasaLangkah %= 1; suara.bunyi('langkah', P.pijak.rapuh ? 'seng' : P.pijak.naik ? 'genteng' : 'beton'); } }
  if (P.pijak === D.jalur.at(-1) && P.z < P.pijak.z - 1.2) selesai();
  hud();
}

function kamera(a, dt = 0) {
  // Kamera pelan-pelan menghadap atap berikutnya; tongkat kanan mengambil alih selama 2,5 detik.
  if (dt) {
    if (Math.abs(pad.cx) + Math.abs(pad.cy) > 0.1) { yawK -= pad.cx * dt * 2.7; pitch = Math.min(1.1, Math.max(0.05, pitch + pad.cy * dt * 1.5)); bebas = 0; } else bebas += dt;
    if (bebas > 2.5) { let b = arahRute() - yawK; b = Math.atan2(Math.sin(b), Math.cos(b)); yawK += b * Math.min(1, dt * 2.2); pitch += (0.36 - pitch) * Math.min(1, dt * 2); }
  }
  const j = 6.4, hx = P.x + Math.sin(yawK) * Math.cos(pitch) * j, hz = P.z + Math.cos(yawK) * Math.cos(pitch) * j;
  let hy = P.y + 1.3 + Math.sin(pitch) * j;
  for (const f of [0.45, 0.75, 1]) hy = Math.max(hy, P.y + 1.3 + (tinggiDi(D, P.x + (hx - P.x) * f, P.z + (hz - P.z) * f) + 0.9 - P.y - 1.3) / f); // jangan menembus atap
  hy = Math.min(hy, P.y + 7.5); vT.set(hx, Math.max(1, hy), hz); pos.lerp(vT, a);
  vT.set(P.x - Math.sin(yawK) * 1.6, P.y + 1.15, P.z - Math.cos(yawK) * 1.6); lihat.lerp(vT, Math.min(1, a * 1.5));
}

const kosong = new THREE.Matrix4().makeScale(0, 0, 0);
function bingkai(dt) {
  jam += dt; tunda -= dt; const M = masukan();
  angin.value = jam; if (state !== 'adegan' && state !== 'tamat') gelap = 0;
  if (state === 'main') main(dt, M); else tekanMenu(M);
  if (state === 'menu') R.langkah(P, dt, false);
  RL.g.visible = !A; if (!A) RL.gambar(camera.position);
  if (A) adegan(dt);
  else if (state === 'menu') { // kamera melayang keliling kampung
    const f = (Math.sin(jam * 0.05) * 0.5 + 0.5) * (D.jalur.length - 3) + 1, a = D.jalur[Math.floor(f)], b = D.jalur[Math.floor(f) + 1], k = f % 1, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k;
    P.x = D.jalur[1].x; camera.position.lerp(vT.set(x + 9, 12.2, z + 14), dt > 0.5 ? 1 : Math.min(1, dt * 1.2)); lihat.lerp(vT.set(x - 5, 7.6, z - 10), Math.min(1, dt * 1.2)); camera.lookAt(lihat); P.x = D.jalur[0].x;
  } else {
    kamera(1 - Math.exp(-dt * 9), state === 'main' ? dt : 0); camera.position.copy(pos); goyang = Math.max(0, goyang - dt); if (goyang) { camera.position.x += (Math.random() - 0.5) * goyang * 0.5; camera.position.y += (Math.random() - 0.5) * goyang * 0.5; } camera.lookAt(lihat);
  }
  bocah.g.position.set(P.x, P.y, P.z); bocah.g.rotation.y = P.yaw; if (state !== 'jeda' && !A) bocah.gerak(dt, P, state === 'main' ? P.info() : { udara: 0 });
  const pusat = state === 'menu' ? lihat : P, S = W.S; surya.target.position.set(Math.round(pusat.x / 2) * 2, 5, Math.round(pusat.z / 2) * 2 - 14); surya.position.copy(surya.target.position).addScaledVector(vT.set(...S.arah).normalize(), 85); surya.target.updateMatrixWorld();
  for (const q of W.petak) q.m.visible = Math.hypot(q.c.x - camera.position.x, q.c.z - camera.position.z) - q.r < (q.j || S.jauh); // sisanya sudah tertelan kabut
  camera.getWorldDirection(vT); { const l = Math.hypot(vT.x, vT.z) || 1; W.saring(camera.position, vT.x / l, vT.z / l, S.jauh); }
  senter.position.set(P.x, P.y + 2.4, P.z);
  W.langit.position.set(camera.position.x, 0, camera.position.z); W.langit.material.uniforms.t.value = jam;
  for (const l of W.layangan) { l.g.position.set(l.p.x + Math.sin(jam * 0.7 + l.f) * 1.8, l.p.y + Math.sin(jam * 1.1 + l.f) * 0.9, l.p.z); l.g.rotation.set(0.25, 0, Math.sin(jam * 1.6 + l.f) * 0.28); }
  for (const b of W.bendera) { const p = b.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(jam * 6 - p.getX(i) * 4) * 0.12 * p.getX(i)); p.needsUpdate = true; }
  qT.setFromAxisAngle(Y, Math.atan2(camera.position.x - P.x, camera.position.z - P.z) + Math.sin(jam * 2.2) * 0.75); sT.setScalar(0.62); D.koin.forEach((k, i) => { const ada = !ambil.has(i) && Math.abs(k.z - camera.position.z) < 70 && !A; mT.compose(vT.set(k.x, k.y + Math.sin(jam * 3 + i) * 0.06, k.z), qT, sT); for (const o of W.sandal) o.setMatrixAt(i, ada ? mT : kosong); }); for (const o of W.sandal) o.instanceMatrix.needsUpdate = true;
  W.mBahaya.color.setRGB(3 + 5 * (Math.sin(jam * 7) > 0), 0.12, 0.06);
  const n = D.jalur[P.jalurKe + 1]; W.panah.visible = !!n && state !== 'menu' && !A; if (n) { W.panah.material.color.set(n.rapuh ? 0xff2a1a : 0xffe14d); W.panah.position.set(n.x, puncak(n, n.x, n.z) + 2.7 + Math.sin(jam * 5) * 0.2, n.z); W.panah.rotation.y = jam * 2; }
  butir.forEach((b, i) => { if (b.u > 0) { b.u -= dt; b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); debu.setMatrixAt(i, mT.makeScale(1, 1, 1).scale(sT.setScalar(b.r * Math.max(0, b.u / b.l))).setPosition(b.p)); } else debu.setMatrixAt(i, kosong); }); debu.instanceMatrix.needsUpdate = true;
  $('suara').style.display = suara.aktif() ? 'none' : ''; suara.detak();
  pasca.akhir.gelap.value = gelap; renderer.info.reset(); pasca.render(scene, camera, jam);
}

// Ruang acak: hanya HP yang memindai QR di layar ini yang bisa mengendalikan.
let ruang = sessionStorage.getItem('ruang-lompat-genteng'), ws, adaHp = false;
if (!/^[a-z0-9]{10}$/.test(ruang || '')) { ruang = [...crypto.getRandomValues(new Uint8Array(10))].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); sessionStorage.setItem('ruang-lompat-genteng', ruang); }
const kirim = (o) => { if (ws?.readyState === 1 && adaHp) ws.send(JSON.stringify(o)); }, getar = (g) => kirim({ getar: g });
function tulisHp(server = true) {
  $('kartu').classList.toggle('ok', adaHp); $('hpStatus').textContent = adaHp ? 'Stik tersambung' : server ? 'Pindai dengan HP' : 'Server mati'; $('hpInfo').textContent = adaHp ? 'Isi nama, lalu tekan LONCAT' : server ? 'Arahkan kamera HP ke QR ini' : '';
  $('ajakan').textContent = 'Siapa namamu?';
}
function sambung() {
  document.getElementById('unduh')?.remove(); ws = window.stikHp = new Sambungan('game', ruang); ws.onrelay = (ada) => $('kartu').classList.toggle('hp', ada || adaHp);
  ws.onopen = () => { $('qr').src = gambarQr(new URL('stik.html?r=' + ruang, location.href).href.replace(/\?uji$/, '')); tulisHp(); };
  ws.onmessage = (e) => {
    window.hitung?.('gerak', e.data); const m = JSON.parse(e.data);
    if ('nama' in m) { if (state === 'menu') { isiNama(m.nama, true); if (m.mulai) baru(); } return; }
    if ('pad' in m) { const dulu = adaHp; adaHp = !!m.pad; Object.assign(pad, { x: 0, y: 0, cx: 0, cy: 0, b: 0 }); tulisHp(); if (dulu && !adaHp) jeda('Stik HP terputus. Buka lagi halamannya di HP.'); if (adaHp && !dulu) { suara.bunyi('titik'); kirim({ info: state === 'menu' ? 'LONCAT untuk mulai' : 'Tersambung', menu: state === 'menu' ? 1 : 0, nama }); } }
    else for (const k of ['x', 'y', 'cx', 'cy']) pad[k] = Math.max(-1, Math.min(1, +m[k] || 0));
    if ('b' in m) { pad.b = m.b & 63; tekan |= pad.b & ~bLama; bLama = pad.b | (bLama & ~63); }
  };
  ws.onclose = (e) => { adaHp = false; Object.assign(pad, { x: 0, y: 0, cx: 0, cy: 0, b: 0 }); tulisHp(false); jeda('Sambungan ke server terputus.'); if (e.code !== 4001) setTimeout(sambung, 1500); else { $('hpStatus').textContent = 'Game dibuka di tab lain'; $('hpInfo').textContent = 'Tutup tab ini'; } };
}

muat(0); ganti('menu'); tulisHp(); sambung();
lihat.set(0, 6, -10); camera.position.set(9, 12.2, 14);
let lama = performance.now(), rata = 16, stabil = 0, batas = 0, naikTadi = false;
renderer.setAnimationLoop((k) => {
  const nyata = k - lama; if (nyata < 80) rata += (nyata - rata) * 0.03; tahanMutu -= nyata / 1000; stabil = rata < 17.8 ? stabil + nyata / 1000 : 0; // sendatan sesaat tidak dihitung
  if (tahanMutu < 0 && rata > 20 && mutu < TINGKAT.length - 1) { if (stabil === 0 && naikTadi) batas = mutu + 1; mutu++; naikTadi = false; tahanMutu = 2.5; rata = 16; ukur(); }
  else if (stabil > 12 && mutu > Math.max(batas, rata < 9.5 ? 0 : 1)) { mutu--; naikTadi = true; stabil = 0; tahanMutu = 1.5; ukur(); }
  const dt = Math.min(0.05, Math.max(0, (k - lama) / 1000)); lama = k; bingkai(dt); });
if (new URLSearchParams(location.search).has('uji')) window.__g = { scene, surya, get W() { return W; }, get D() { return D; }, get P() { return P; }, get R() { return R; }, set nyawa(v) { nyawa = v; },  get state() { return state; }, get yaw() { return yawK; }, get nyawa() { return nyawa; }, get uang() { return uang; }, get level() { return level; }, get simpan() { return simpan; }, pad, muat, mulai, bingkai, renderer, pindah(i) { P.taruh(D.jalur[i]); yawK = arahRute(); kamera(1); lihat.copy(vT); }, camera, bocah, get mutu() { return mutu; }, set mutu(v) { mutu = v; tahanMutu = 1e9; ukur(); }, TINGKAT, get A() { return A; }, mulaiAdegan, total, isiNama, get nama() { return nama; }, senter };
