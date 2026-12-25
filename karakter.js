// Karakter utama: model 3D bertulang (master Higgsfield) dengan tujuh gerakan yang dibaurkan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RINGAN } from './ringan.js';

// Matriks tulang dikirim lewat uniform, bukan tekstur: pada GPU Intel tekstur tulang kadang rusak sehingga badan tampak robek.
export function tambalTulang(bahan, rangka) {
  bahan.onBeforeCompile = (s) => {
    s.uniforms.tulang = { get value() { return rangka.boneMatrices; } };
    s.vertexShader = s.vertexShader.replace('#include <skinning_pars_vertex>', `#ifdef USE_SKINNING
      uniform mat4 bindMatrix; uniform mat4 bindMatrixInverse; uniform mat4 tulang[${rangka.bones.length}];
      mat4 getBoneMatrix(const in float i){ return tulang[int(i + 0.5)]; }
    #endif`);
  };
  bahan.customProgramCacheKey = () => 'tulang' + rangka.bones.length; bahan.onBeforeRender = () => { bahan.uniformsNeedUpdate = true; };
  return bahan;
}
export async function muatKarakter() {
  const [g, t, tn] = await Promise.all([new GLTFLoader().loadAsync('aset/karakter.glb'), new THREE.TextureLoader().loadAsync('aset/karakter.webp'), new THREE.TextureLoader().loadAsync('aset/karakter-n.webp')]);
  tn.flipY = false;
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  let mesh; g.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  mesh.material = tambalTulang(new THREE.MeshStandardMaterial({ map: t, normalMap: tn, roughness: 0.78 }), mesh.skeleton);
  // Bayangan memakai tiruan tubuh yang jauh lebih ringan dengan tulang yang sama.
  const q = new THREE.BufferGeometry(); for (const [n, x] of Object.entries(mesh.geometry.attributes)) q.setAttribute(n, x); q.setIndex(RINGAN.karakter.bayang); mesh.geometry.setIndex(RINGAN.karakter.jauh);
  const by = new THREE.SkinnedMesh(q, tambalTulang(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), mesh.skeleton)); by.bind(mesh.skeleton, mesh.bindMatrix); by.customDepthMaterial = tambalTulang(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), mesh.skeleton);
  by.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = by.frustumCulled = false; mesh.parent.add(by);
  return { akar: g.scene, mesh, klip: Object.fromEntries(g.animations.map((a) => [a.name, a])) };
}

// Pinggul tidak boleh membawa badan pergi: maju-mundur dan tinggi loncatan diurus fisika.
const PINGGUL = { diam: (y) => y, lari: (y) => y, loncat: (y) => Math.min(y, 90), melayang: () => 80, selip: (y) => y, panjat: () => 88, salto: () => 92 };
export async function buatTokoh() {
  const K = await muatKarakter(), g = new THREE.Group(), pinggul = K.akar.getObjectByName('Hips'), mixer = new THREE.AnimationMixer(K.akar), A = {}, W = {};
  g.add(K.akar);
  for (const [n, k] of Object.entries(K.klip)) {
    for (const t of k.tracks) if (t.name.endsWith('.position')) for (let i = 0; i < t.values.length; i += 3) { t.values[i] = 0; t.values[i + 1] = PINGGUL[n](t.values[i + 1]); t.values[i + 2] = -2; }
    A[n] = mixer.clipAction(k); A[n].play(); W[n] = n === 'diam' ? 1 : 0;
  }
  let tl = 0, td = 0, t = {}, dulu = '', hentak = 0;
  const waktu = (n, v) => { A[n].time = Math.max(0, Math.min(K.klip[n].duration - 0.001, v)); };
  return {
    g, mesh: K.mesh, tangan: K.akar.getObjectByName('RightHand'),
    // Adegan akhir: berjalan santai (lari diperlambat dan dibaurkan dengan berdiri), lalu jongkok.
    adegan(dt, laju, jongkok, sasaran) {
      td += dt; tl += dt * 0.5; const l = Math.min(1, laju) * 0.62, S = { loncat: jongkok, lari: l * (1 - jongkok), diam: (1 - l) * (1 - jongkok) }; let jum = 0; const a = 1 - Math.exp(-dt * 9);
      waktu('loncat', 1.27); waktu('lari', tl % 0.766); waktu('diam', 0.05); for (const n in W) jum += (W[n] += ((S[n] || 0) - W[n]) * a);
      for (const n in W) A[n].setEffectiveWeight(W[n] / jum); mixer.update(0); dulu = '';
      // Membungkuk dan mengulurkan tangan ke arah anak tangga.
      if (jongkok > 0) {
        for (const n of ['Spine02', 'Spine01', 'Spine']) K.akar.getObjectByName(n).rotateX(jongkok * 0.44);
        g.updateMatrixWorld(true);
        for (const [l, t, geser] of [['RightArm', 'RightHand', 0.1], ['LeftArm', 'LeftHand', -0.12]]) { // lengan diarahkan ke sandal
          const o = K.akar.getObjectByName(l), p = o.getWorldPosition(new THREE.Vector3()), kini = K.akar.getObjectByName(t).getWorldPosition(new THREE.Vector3()).sub(p).normalize(), mau = new THREE.Vector3(sasaran.x + geser, sasaran.y + 0.08, sasaran.z).sub(p).normalize();
          const q = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(kini, mau), jongkok), induk = o.parent.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.premultiply(induk.clone().invert().multiply(q).multiply(induk)); o.updateMatrixWorld(true);
        }
      }
    },
    hentak(v) { hentak = Math.min(1, v / 11); },
    gerak(dt, P, inf) {
      const v = Math.hypot(P.vx, P.vz), l = Math.min(1, v / 3.2); let n = 'tanah', cepat = 14;
      if (inf.panjat) n = 'panjat'; else if (inf.selip) n = 'selip'; else if (inf.terjang) n = 'terjang';
      else if (inf.udara > 0.05) n = !inf.bolehKedua && (P.vy > -5.5 || (dulu === 'salto' && t.salto < 1.75)) ? 'salto' : P.vy > -2.5 ? 'loncat' : 'melayang';
      if (n !== dulu) { if (n === 'salto') t.salto = 0.72; if (n === 'loncat') t.loncat = 0.58; if (n === 'selip') t.selip = 0.26; dulu = n; }
      const S = {}; td += dt; tl += dt * Math.max(0.55, v / 6.3); hentak = Math.max(0, hentak - dt * 4.5);
      if (n === 'tanah') { const h = hentak * 0.75; S.loncat = h; S.lari = l * (1 - h); S.diam = (1 - l) * (1 - h); if (h > 0.02) waktu('loncat', 1.27); }
      else if (n === 'panjat') { S.panjat = 1; cepat = 26; waktu('panjat', 0.45 + inf.panjat * 1.2); }
      else if (n === 'selip') { S.selip = 1; cepat = 22; t.selip = Math.min(0.78, t.selip + dt * 1.1); waktu('selip', t.selip); }
      else if (n === 'terjang') { S.salto = 1; cepat = 26; waktu('salto', 0.82); }
      else if (n === 'salto') { S.salto = 1; cepat = 20; t.salto = Math.min(1.9, t.salto + dt * 2.3); waktu('salto', t.salto); }
      else if (n === 'loncat') { S.loncat = 1; cepat = 18; t.loncat = Math.min(0.98, t.loncat + dt * 0.8); waktu('loncat', t.loncat); }
      else { S.melayang = 1; cepat = 8; waktu('melayang', td % 0.69); }
      waktu('lari', tl % 0.766); waktu('diam', td % 4.03);
      let jum = 0; const a = 1 - Math.exp(-dt * cepat); for (const k in W) jum += (W[k] += ((S[k] || 0) - W[k]) * a);
      for (const k in W) A[k].setEffectiveWeight(W[k] / jum);
      mixer.update(0);
    },
  };
}
