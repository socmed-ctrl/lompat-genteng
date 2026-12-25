// Tata gambar akhir: tepi halus (MSAA 4x), bayangan sela (AO), kilau, kabut searah matahari, dan tata warna film.
import * as THREE from 'three';

const V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const JAUH = 'uniform sampler2D dalam; uniform vec4 lensa; float jarak(vec2 p){ float d=texture2D(dalam,p).x; return lensa.x*lensa.y/(lensa.y-d*(lensa.y-lensa.x)); } vec3 titik(vec2 p){ float z=jarak(p); return vec3((p*2.-1.)*lensa.zw*z,-z); }';
export function buatPasca(renderer) {
  const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); layar.frustumCulled = false;
  const pan = new THREE.Scene(); pan.add(layar);
  const bahan = (uniforms, fragmentShader, o) => new THREE.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...o });
  const lensa = { value: new THREE.Vector4() }, dalam = { value: null }, U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
  const target = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o }), HF = { type: THREE.HalfFloatType };
  let utama, contoh = -1; const ao = [target({ format: THREE.RedFormat }), target({ format: THREE.RedFormat })], kilau = [0, 1, 2, 3, 4].map(() => target(HF)), naik = [0, 1, 2, 3].map(() => target(HF));
  // Bayangan sela: mengukur seberapa tertutup tiap titik oleh benda di sekitarnya.
  const mAo = bahan({ dalam, lensa, px: { value: new THREE.Vector2() } }, `varying vec2 u; uniform vec2 px; ${JAUH}
    void main(){ vec3 p=titik(u); if(-p.z>90.){ gl_FragColor=vec4(1.); return; }
      vec3 a=titik(u+vec2(px.x,0.))-p,b=p-titik(u-vec2(px.x,0.)),c=titik(u+vec2(0.,px.y))-p,d=p-titik(u-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); float R=1.25, r=min(.12,R/(-p.z*lensa.w*2.)), putar=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.283, o=0.;
      for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., s=putar+float(i)*2.4; vec2 q=u+vec2(cos(s)*px.x/px.y,sin(s))*r*k; vec3 v=titik(q)-p; float j=dot(v,v); o+=max(0.,dot(v,n)-.02-.0012*-p.z)/(j+.03)*max(0.,1.-j/(R*R)); }
      gl_FragColor=vec4(mix(max(0.,1.-o*.2),1.,smoothstep(50.,90.,-p.z))); }`);
  const mHalus = bahan({ foto: { value: null }, dalam, lensa, arah: { value: new THREE.Vector2() } }, `varying vec2 u; uniform sampler2D foto; uniform vec2 arah; ${JAUH}
    void main(){ float z=jarak(u),t=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 q=u+arah*float(i); float k=max(.0001,1.-abs(jarak(q)-z)/(.05*z)); t+=texture2D(foto,q).r*k; w+=k; } gl_FragColor=vec4(t/w); }`);
  const mTurun = bahan(U({ foto: null, px: new THREE.Vector2(), ambang: 0 }), `varying vec2 u; uniform sampler2D foto; uniform vec2 px; uniform float ambang;
    void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec3 s=min(texture2D(foto,u+px*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(24.)); if(ambang>0.){ float l=max(s.r,max(s.g,s.b)); s*=max(0.,l-ambang)/max(l,.001); s/=1.+l*.12; } c+=s; } gl_FragColor=vec4(c*.25,1.); }`);
  const mNaik = bahan(U({ foto: null, kecil: null, px: new THREE.Vector2() }), `varying vec2 u; uniform sampler2D foto,kecil; uniform vec2 px;
    void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) c+=texture2D(kecil,u+px*vec2(x,y)).rgb*float((2-abs(x))*(2-abs(y))); gl_FragColor=vec4(texture2D(foto,u).rgb*.8+c/16.,1.); }`);
  const mAkhir = bahan({ foto: { value: null }, sela: { value: null }, kilau: { value: null }, dalam, lensa, ...U({ px: new THREE.Vector2(), pakaiAo: 1, pajan: 1, sinar: new THREE.Color(), arah: new THREE.Vector3(), kam: new THREE.Matrix4(), kabut: 0.3, hangat: new THREE.Color(1, 1, 1), jenuh: 1.1, gelap: 0, t: 0 }) }, `varying vec2 u; uniform sampler2D foto,sela,kilau; uniform vec2 px; uniform float pakaiAo,pajan,kabut,jenuh,gelap,t; uniform vec3 sinar,arah,hangat; uniform mat4 kam; ${JAUH}
    vec3 film(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
    void main(){ vec3 c=texture2D(foto,u).rgb; float z=jarak(u);
      vec3 s=(texture2D(foto,u+vec2(px.x,0.)).rgb+texture2D(foto,u-vec2(px.x,0.)).rgb+texture2D(foto,u+vec2(0.,px.y)).rgb+texture2D(foto,u-vec2(0.,px.y)).rgb)*.25;
      float lc=dot(c,vec3(.3,.6,.1)),ls=dot(s,vec3(.3,.6,.1)); c*=clamp(1.+.45*(lc-ls)/(lc+ls+.05),.75,1.3); // ketajaman halus
      if(pakaiAo>0.) { float o=texture2D(sela,u).r; c*=mix(vec3(o),vec3(1.),.12)*vec3(1.,.985+.015*o,.97+.03*o); }
      vec3 d=normalize((kam*vec4((u*2.-1.)*lensa.zw,-1.,0.)).xyz); float m=max(dot(d,arah),0.); c+=sinar*kabut*(pow(m,3.)*.35+pow(m,14.)*.6)*smoothstep(12.,170.,z)*smoothstep(.6,-.05,d.y);
      c+=texture2D(kilau,u).rgb*.085; c=film(c*pajan*1.12*hangat);
      c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,jenuh); c=mix(c,c*c*(3.-2.*c),.32); c+=(1.-l)*(1.-l)*vec3(-.012,.004,.02)+l*l*vec3(.018,.006,-.016); // bayangan kebiruan, terang hangat
      vec2 q=u-.5; c*=1.-dot(q,q)*.42; c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.014; gl_FragColor=vec4(c*(1.-gelap),1.); }`);
  const gambar = (m, t) => { layar.material = m; renderer.setRenderTarget(t); renderer.render(pan, kam); };
  const uk = new THREE.Vector2(); let aktifAo = true;
  return {
    akhir: mAkhir.uniforms,
    atur({ ao: a, msaa }) { aktifAo = a; if (msaa !== contoh) { utama?.dispose(); utama?.depthTexture.dispose(); contoh = msaa; utama = new THREE.WebGLRenderTarget(4, 4, { ...HF, samples: msaa }); utama.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); } },
    render(scene, camera, jam) {
      renderer.getDrawingBufferSize(uk); const w = uk.x, h = uk.y, a2 = [Math.ceil(w / 2), Math.ceil(h / 2)];
      if (utama.width !== w || utama.height !== h) utama.setSize(w, h); if (ao[0].width !== a2[0] || ao[0].height !== a2[1]) { ao.forEach((t) => t.setSize(...a2)); kilau.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); naik.forEach((t, i) => t.setSize(kilau[i].width, kilau[i].height)); }
      renderer.shadowMap.autoUpdate = true; renderer.setRenderTarget(utama); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = false;
      dalam.value = utama.depthTexture; const k = Math.tan(camera.fov * Math.PI / 360); lensa.value.set(camera.near, camera.far, k * camera.aspect, k);
      if (aktifAo) { mAo.uniforms.px.value.set(1 / a2[0], 1 / a2[1]); gambar(mAo, ao[0]); for (const [i, x, y] of [[0, 1 / a2[0], 0], [1, 0, 1 / a2[1]]]) { mHalus.uniforms.foto.value = ao[i].texture; mHalus.uniforms.arah.value.set(x, y); gambar(mHalus, ao[1 - i]); } }
      let s = utama; kilau.forEach((t, i) => { mTurun.uniforms.foto.value = s.texture; mTurun.uniforms.px.value.set(0.5 / t.width, 0.5 / t.height); mTurun.uniforms.ambang.value = i ? 0 : 1.1; gambar(mTurun, t); s = t; });
      for (let i = 3; i >= 0; i--) { mNaik.uniforms.foto.value = kilau[i].texture; mNaik.uniforms.kecil.value = s.texture; mNaik.uniforms.px.value.set(1 / s.width, 1 / s.height); gambar(mNaik, naik[i]); s = naik[i]; }
      const A = mAkhir.uniforms; A.foto.value = utama.texture; A.sela.value = ao[0].texture; A.kilau.value = s.texture; A.px.value.set(1 / w, 1 / h); A.pakaiAo.value = aktifAo ? 1 : 0; A.kam.value.copy(camera.matrixWorld); A.t.value = jam % 10; gambar(mAkhir, null);
    },
  };
}
