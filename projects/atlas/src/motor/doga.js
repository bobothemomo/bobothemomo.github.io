// Adalarin kimligi: su, isik temasi, ruzgar, kucuk canlilar ve suzulen susler. Oyun kuralina etkisi yoktur.
import * as THREE from 'three';
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
// gok/yer: ortam isigi; sis: ufuk ve sis; gunes: ana isik; ust: gogun tepesi
export const TEMA = {
  merkez: { gok: 0xd8f0ff, yer: 0xc9a878, sis: 0xf3ddb6, gunes: 0xfff0cf, ust: 0x297ac2 },
  fizik: { gok: 0xffecd4, yer: 0xd29a62, sis: 0xffcd98, gunes: 0xffe2b0, ust: 0x3a86bd },
  biyo: { gok: 0xdcffe4, yer: 0x9db472, sis: 0xd6eebd, gunes: 0xfff4cc, ust: 0x1f8aa8 },
  kimya: { gok: 0xe6e0ff, yer: 0xa99bd6, sis: 0xe3cdf2, gunes: 0xf8eaff, ust: 0x5a62c4 },
  mat: { gok: 0xe2e7ff, yer: 0xbdb2e2, sis: 0xd3dcff, gunes: 0xfff3e2, ust: 0x3f66c8 },
};

// Ruzgarda hafifce salinan bitki boyasi (kose golgelendiricisinde, islemciye yuk bindirmez)
export function ruzgarli(boya, zaman) {
  const m = boya.clone(); m.onBeforeCompile = (s) => { s.uniforms.uT = zaman; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3].x*.45+instanceMatrix[3].z*.3; float sl=max(0.,position.y); transformed.x+=sin(uT*1.7+fz)*.045*sl; transformed.z+=cos(uT*1.3+fz*1.3)*.03*sl;\n#endif'); }; return m;
}

const SU_K = 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }';
const SU_G = `uniform float uT; uniform vec3 a,b; uniform float akis; varying vec2 vU; varying vec3 vP;
float dalga(vec2 p){ return sin(p.x*1.9+uT*1.1)+sin(p.y*2.3-uT*.9)+sin((p.x+p.y)*1.4+uT*.7)+sin(length(p-vec2(3.,1.))*2.1-uT*1.6); }
void main(){ vec3 r; float o=.9;
 if(akis<.5){ float k=length(vU-.5)*2.; float d=dalga(vP.xz); r=mix(b,a,smoothstep(.15,1.,k)); r+=.16*smoothstep(1.5,2.6,d); r=mix(r,vec3(1.),smoothstep(.9,.97,k+.03*sin(uT*2.+atan(vU.y-.5,vU.x-.5)*9.))*.75); }
 else { float s=sin(vU.x*31.+sin(vU.y*9.-uT*3.)*1.2)+sin(vU.x*17.-1.3); float c=sin(vU.y*24.+uT*9.+vU.x*7.)*.5+.5; r=mix(a,vec3(1.),.35+.3*c*step(.2,s)); float kn=smoothstep(0.,.14,vU.x)*smoothstep(1.,.86,vU.x); o=.88*kn*smoothstep(0.,.35,vU.y); }
 gl_FragColor=vec4(r,o);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;

export class Doga {
  constructor(dunya) { this.d = dunya; this.v = dunya.varlik; this.t = { value: 0 }; this.donen = []; this.suzulen = []; this.balon = []; }
  // sakin: azaltilmis hareket; canlilar durur
  suYap(geo, a, b, akis = 0) { return new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uT: this.t, a: { value: C.set(a).clone() }, b: { value: C.set(b).clone() }, akis: { value: akis } }, vertexShader: SU_K, fragmentShader: SU_G, transparent: true, depthWrite: !akis, side: THREE.DoubleSide })); }
  // Gol: (x,y,z) dunya konumu. yon verilirse golden adanin kenarina akan dere ve selale eklenir
  gol(x, y, z, r, a, b, selale) {
    const m = this.suYap(new THREE.CircleGeometry(r, 48), a, b); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.05, z); this.d.g.add(m); if (!selale) return;
    const { cx, cz, R } = selale, ux = x - cx, uz = z - cz, l = Math.hypot(ux, uz), nx = ux / l, nz = uz / l, en = 1.25, yol = [[l + r * 0.86, 0.045], [R * 0.97, 0.05], [R * 1.035, -0.12], [R * 1.06, -0.9], [R * 1.075, -4], [R * 1.08, -9], [R * 1.08, -15]], p = [], u = [], idx = []; let top = 0; const say = yol.map((q, i) => (top += i ? Math.hypot(q[0] - yol[i - 1][0], q[1] - yol[i - 1][1]) : 0));
    yol.forEach(([d, h], i) => { for (const s of [-1, 1]) { p.push(cx + nx * d - nz * en * s, y + h, cz + nz * d + nx * en * s); u.push(s < 0 ? 0 : 1, 1 - say[i] / top); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); this.d.g.add(this.suYap(g, a, b, 1));
  }
  suz(ad, x, y, z, o, hiz = 1) { const m = this.v.mesh(ad); m.position.set(x, y, z); m.scale.setScalar(o); this.d.g.add(m); this.suzulen.push({ m, y, f: x + z, hiz }); return m; }
  kopya(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; this.d.g.add(m); return m; }
  kur(rnd, ADA) {
    // uydu adaciklar: kopru yollarindan ve ada goruslerinden uzakta
    const l = []; for (let i = 0; i < 26; i++) { const c = i % 4, a = Math.PI / 4 + c * Math.PI / 2 + (rnd() - 0.5) * 0.75, d = i < 12 ? 38 + rnd() * 16 : 62 + rnd() * 60; l.push([Math.cos(a) * d, -7 + rnd() * 13, Math.sin(a) * d, 0.8 + rnd() * (i < 12 ? 1.5 : 3), rnd() * 6.283]); }
    const ada = this.kopya(this.v.geo('uydu_ada'), this.v.boya, l.length), ag = this.kopya(this.v.geo('agac'), this.d.yesil, l.length), ca = this.kopya(this.v.geo('cam_agaci'), this.d.yesil, l.length); l.forEach(([x, y, z, o, r], i) => { ada.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, r), S.setScalar(o))); ag.setMatrixAt(i, M4.compose(P.set(x + 0.35 * o, y + 0.2 * o, z), Q, S.setScalar(o * 0.5))); ca.setMatrixAt(i, M4.compose(P.set(x - 0.6 * o, y + 0.17 * o, z + 0.3 * o), Q, S.setScalar(o * 0.42))); });
    for (const [x, y, z, r] of [[34, 9, 30, 0], [-36, 13, 27, 2], [-29, 8, -34, 4]]) { const m = this.v.mesh('balon', { golge: false }); m.scale.setScalar(1.5); this.d.g.add(m); this.balon.push({ m, x, y, z, r }); }
    // kelebekler ve kuslar ayni kanat modelini kullanir
    const bm = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0x222222 }); this.kel = []; const renk = [0xff8a3d, 0x59b8ff, 0xffd34d, 0xff7fb6, 0xb98cff];
    for (let i = 0; i < 20; i++) { const k = i < 14 ? 'biyo' : 'merkez', a = rnd() * 6.283, d = 4 + rnd() * 9; this.kel.push({ x: ADA[k].x + Math.cos(a) * d, y: ADA[k].y + 0.8 + rnd() * 1.4, z: ADA[k].z + Math.sin(a) * d, f: rnd() * 6.283, o: 0.75 + rnd() * 0.5 }); } this.kelM = this.kopya(this.v.geo('kanat'), bm, 40); this.kel.forEach((_, i) => { C.set(renk[i % 5]); this.kelM.setColorAt(i * 2, C); this.kelM.setColorAt(i * 2 + 1, C); });
    this.kus = Array.from({ length: 12 }, (_, i) => ({ s: Math.floor(i / 6), f: (i % 6) * 0.11, y: (i % 3) * 0.7, r: ((i * 7) % 5) * 0.8, o: 3.2 })); this.kusM = this.kopya(this.v.geo('kanat'), bm, 24); this.kus.forEach((_, i) => { C.set(i < 6 ? 0xffffff : 0xffe2c2); this.kusM.setColorAt(i * 2, C); this.kusM.setColorAt(i * 2 + 1, C); });
    // kimya adasinin kabarciklari
    this.kab = Array.from({ length: 30 }, (_, i) => { const [x, z, r] = [[-7.4, -6.4, 2.4], [10.5, -7.5, 0.2], [-12.2, -1.6, 0.2]][i < 14 ? 0 : i % 2 ? 1 : 2], a = rnd() * 6.283, d = Math.sqrt(rnd()) * r; return { x: ADA.kimya.x + x + Math.cos(a) * d, z: ADA.kimya.z + z + Math.sin(a) * d, y: ADA.kimya.y + (i < 14 ? 0 : 1), f: rnd(), h: 0.1 + rnd() * 0.13, o: 0.1 + rnd() * 0.2 }; }); this.kabM = this.kopya(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xd9b8ff, emissive: 0x7a5ab0, emissiveIntensity: 0.4, transparent: true, opacity: 0.62 }), 30);
    this.yaz(0);
  }
  cirp(m, i, x, y, z, yon, a, o) { for (const s of [0, 1]) { Q.setFromEuler(E.set(0, yon, s ? a : -a, 'YXZ')); m.setMatrixAt(i * 2 + s, M4.compose(P.set(x, y, z), Q, S.set(s ? -o : o, o, o))); } }
  yaz(dt) {
    const t = this.t.value;
    this.kel.forEach((k, i) => { const q = t * 0.5 + k.f, x = k.x + Math.sin(q * 1.3) * 1.7, z = k.z + Math.sin(q * 1.9 + 1) * 1.5; this.cirp(this.kelM, i, x, k.y + Math.sin(q * 2.7) * 0.4, z, Math.atan2(Math.cos(q * 1.3) * 2.2, Math.cos(q * 1.9 + 1) * 2.8), 0.25 + Math.abs(Math.sin(t * 9 + k.f)) * 1.0, k.o); }); this.kelM.instanceMatrix.needsUpdate = true;
    this.kus.forEach((k, i) => { const a = (k.s ? -1 : 1) * (t * 0.11) - (k.s ? -1 : 1) * k.f + k.s * 2, R = 31 + k.s * 9 + k.r; this.cirp(this.kusM, i, Math.cos(a) * R, 13 + k.s * 4 + k.y, Math.sin(a) * R, k.s ? -a + Math.PI : -a, Math.sin(t * 5 + i) * 0.45, k.o); }); this.kusM.instanceMatrix.needsUpdate = true;
    this.kab.forEach((k, i) => { const q = (k.f + t * k.h) % 1; this.kabM.setMatrixAt(i, M4.compose(P.set(k.x + Math.sin(t * 1.4 + i) * 0.16, k.y + q * 3.6, k.z + Math.cos(t * 1.1 + i) * 0.16), Q.identity(), S.setScalar(k.o * Math.min(1, q * 6) * (q > 0.93 ? (1 - q) / 0.07 : 1)))); }); this.kabM.instanceMatrix.needsUpdate = true;
    for (const b of this.balon) b.m.position.set(b.x + Math.sin(t * 0.07 + b.r) * 4, b.y + Math.sin(t * 0.35 + b.r) * 0.6, b.z + Math.cos(t * 0.06 + b.r) * 4);
    for (const s of this.suzulen) { s.m.position.y = s.y + Math.sin(t * 0.8 + s.f) * 0.3; s.m.rotation.y += dt * 0.35 * s.hiz; s.m.rotation.x += dt * 0.14 * s.hiz; } for (const d of this.donen) d.m.rotation.z += dt * d.hiz;
  }
  guncelle(dt, sakin) { if (sakin) return; this.t.value += dt; this.yaz(dt); }
}
