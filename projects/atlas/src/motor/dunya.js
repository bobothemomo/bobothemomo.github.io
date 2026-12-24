// Yuzen bilim adalari: yerlesim, kopruler, carpisma, zemin yuksekligi, etkilesim noktalari.
import * as THREE from 'three';
import { Doga, ruzgarli } from './doga.js';

export const ADA = {
  merkez: { ad: 'Bilim Kampüsü', x: 0, y: 0, z: 0, R: 20, model: 'ada_merkez', renk: '#1f6f78', acikRenk: '#6fd3e8' },
  fizik: { ad: 'Fizik Adası', x: 55, y: 1.6, z: 0, R: 17, model: 'ada_fizik', renk: '#d9632b', acikRenk: '#ffb066' },
  biyo: { ad: 'Biyoloji Adası', x: 0, y: 1, z: -55, R: 17, model: 'ada_biyo', renk: '#2f7d32', acikRenk: '#9be15d' },
  mat: { ad: 'Matematik Adası', x: -55, y: 2.4, z: 0, R: 17, model: 'ada_mat', renk: '#5b3a9e', acikRenk: '#c9b8ff' },
  kimya: { ad: 'Kimya Adası', x: 0, y: -1.2, z: 55, R: 17, model: 'ada_kimya', renk: '#0f7f76', acikRenk: '#f0a6ec' },
};
export const KOPRU = ['fizik', 'biyo', 'mat', 'kimya'];
const IC = 0.885; // yurunebilir yaricap orani
// Gorev alanlari: ada icindeki yerel konum. Deney duzenekleri +Z yonune (kameraya) dogru acilir.
export const ISTASYON = {
  fizik: { ada: 'fizik', x: 2, z: -5.4 }, kimya: { ada: 'kimya', x: 4.6, z: 0.5 }, biyo: { ada: 'biyo', x: 0, z: -4.5 }, mat: { ada: 'mat', x: 2.5, z: 5.5 }, fidan: { ada: 'biyo', x: -7.2, z: 3.4 },
};

function rastgele(t) { return () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; }; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

export class Dunya {
  constructor(sahne, varlik) { Object.assign(this, { sahne, varlik, engel: [], etkilesim: [], npc: [], hareketli: [], kopru: {}, t: 0 }); this.g = new THREE.Group(); sahne.add(this.g); }

  kur(yogunluk = 1, kapsuller = []) {
    this.doga = new Doga(this); this.yesil = ruzgarli(this.varlik.boya, this.doga.t);
    const yer = {}, koy = (ad, x, z, o = 1, r = 0, y = 0) => (yer[ad] ??= []).push([x, y, z, o, r]), rnd = rastgele(77);
    this.gok(); this.bulutlar(rnd);
    for (const [k, a] of Object.entries(ADA)) { const m = this.varlik.mesh(a.model, { golge: false }); m.position.set(a.x, a.y, a.z); this.g.add(m); a.k = k; }
    const E = (ada, x, z, r, h = 3) => this.engel.push({ x: ADA[ada].x + x, z: ADA[ada].z + z, r, h, y: ADA[ada].y });
    const tek = (ad, ada, x, z, don = 0, r = 0, h = 3, o = 1) => { const m = this.varlik.mesh(ad); m.position.set(ADA[ada].x + x, ADA[ada].y, ADA[ada].z + z); m.rotation.y = don; m.scale.setScalar(o); this.g.add(m); if (r) E(ada, x, z, r, h); return m; };
    // --- merkez ---
    tek('kampus', 'merkez', -9.2, -9.2, Math.PI / 4, 3.9, 6); tek('gorev_panosu', 'merkez', 5.2, -5.4, -0.75, 1.3, 2.6);
    this.kristal = tek('kristal', 'merkez', 0, 0, 0, 1.5, 3, 1.75); this.kristal.material = this.varlik.boya.clone(); this.kristal.material.emissive = new THREE.Color(0x2aa9d6); this.kristal.material.emissiveIntensity = 0;
    const kaide = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.3, 28), new THREE.MeshLambertMaterial({ color: 0xe6dcc6 })); kaide.position.y = 0.05; kaide.receiveShadow = true; this.g.add(kaide); this.kristal.position.y = 0.25; this.engel.at(-1).r = 2.35;
    this.hare = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 26, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.hare.position.y = 13; this.g.add(this.hare);
    tek('bank', 'merkez', 9.8, 4.4, -1.9, 0.9, 1); tek('bank', 'merkez', -5.6, 9.6, 2.6, 0.9, 1); tek('bank', 'merkez', 5.4, 10.6, 3.6, 0.9, 1);
    // --- fizik ---
    tek('turbin', 'fizik', -10.4, -4.2, 0, 0.6, 7); this.kanat = tek('turbin_kanat', 'fizik', -10.4, -3.45); this.kanat.position.y += 6.32;
    tek('turbin', 'fizik', -11.4, 6.2, 0, 0.6, 7, 0.8); this.kanat2 = tek('turbin_kanat', 'fizik', -11.4, 6.8, 0, 0, 3, 0.8); this.kanat2.position.y += 5.05;
    // --- biyoloji ---
    tek('sera', 'biyo', 0, -4.5); tek('sera_cam', 'biyo', 0, -4.5, 0, 0, 0); this.engel.push(...[-3, 3].flatMap((x) => [-6.4, -5.1, -3.9].map((z) => ({ x, z: ADA.biyo.z + z, r: 0.35, h: 2.3, y: 1 }))));
    // --- kimya ve matematik ---
    tek('kimya_kule', 'kimya', -6.5, 5.5, 0.9, 2.7, 6); tek('mat_kule', 'mat', -6, -5.5, 0.7, 3.3, 5);
    // --- ada kimlikleri ---
    const D = this.doga, su = (k, x, z, r, a, b, s = true) => { const q = ADA[k]; D.gol(q.x + x, q.y, q.z + z, r, a, b, s && { cx: q.x, cz: q.z, R: q.R }); E(k, x, z, r - 0.2, 0.5); };
    su('merkez', -10.8, 10.2, 2.9, 0x6fd3e8, 0x2b93c4); tek('cicek_tarhi', 'merkez', 9.6, -11.5, 0, 2.1, 0.6); for (const [x, z] of [[17, 2.7], [17, -2.7], [-17, 2.7], [-17, -2.7], [2.7, 17], [-2.7, 17], [2.7, -17], [-2.7, -17]]) tek('bayrak', 'merkez', x, z, Math.atan2(-z, x) * 0.2, 0.2, 1);
    tek('disli_anit', 'fizik', 6.5, 11.2, Math.PI + 0.45, 2.2, 1); const an = this.g.children.at(-1); for (const [ad, x, y, hiz] of [['disli_buyuk', -0.55, 1.9, 0.5], ['disli_kucuk', 1.22, 2.25, -0.85]]) { const m = this.varlik.mesh(ad); m.position.set(x, y, 0.1); an.add(m); D.donen.push({ m, hiz }); }
    tek('kaya_kemeri', 'fizik', -5, -12.2, 0.35); for (const s of [-1, 1]) E('fizik', -5 + Math.cos(0.35) * 2.5 * s, -12.2 - Math.sin(0.35) * 2.5 * s, 1.1, 1.8);
    su('biyo', 8.6, 5.4, 3.3, 0x7fe0c8, 0x2a9a8c); const ulu = tek('ulu_agac', 'biyo', -9.6, -8.4, 0.6, 1.25, 0); Object.assign(this.engel.at(-1), { tekM: ulu, yap: [ADA.biyo.y + 5.3, 2.7] }); for (const [x, z, o] of [[7.6, 4.4, 1], [9.9, 6.2, 0.8], [8.2, 7.2, 0.7]]) tek('nilufer', 'biyo', x, z, x, 0, 0, o).position.y += 0.08;
    su('kimya', -7.4, -6.4, 2.7, 0xe08be8, 0x7a4fd0); tek('tup_rafi', 'kimya', 0.6, 12.6, Math.PI, 2.1, 1.8); tek('baca', 'kimya', 10.5, -7.5, 0, 0.7, 1); tek('baca', 'kimya', -12.2, -1.6, 1, 0.7, 1);
    tek('sarmal', 'mat', 5.6, -9.2, 0.2, 1.7, 2); for (const [ad, x, y, z, o] of [['yirmiyuzlu', -13, 5.2, 3, 1.1], ['kup', -2, 6.4, -14, 1], ['dortyuzlu', 12, 5.8, -6.5, 1], ['kup', 9, 5.4, 13, 0.7], ['yirmiyuzlu', 13.5, 7.4, 6.5, 0.8], ['dortyuzlu', -9.5, 6.4, 11.5, 0.9]]) D.suz(ad, ADA.mat.x + x, ADA.mat.y + y, ADA.mat.z + z, o); for (const [x, z] of [[13.6, 3], [13.6, -3], [10.4, 3], [10.4, -3]]) tek('sutun', 'mat', x, z, 0, 0.5, 1.8, 0.8);
    // --- koprulere giden taslar ---
    const yolda = (x, z) => Math.abs(x) < 1.9 || Math.abs(z) < 1.9;
    for (let i = 0; i < 9; i++) { const d = 3.6 + i * 1.6; for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) koy('yol_tasi', sx * d + (rnd() - 0.5) * 0.25, sz * d + (rnd() - 0.5) * 0.25, 0.95 + rnd() * 0.15, (sx ? Math.PI / 2 : 0) + (rnd() - 0.5) * 0.3, 0.02); }
    for (const k of KOPRU) { const a = ADA[k], ux = -Math.sign(a.x), uz = -Math.sign(a.z); for (let i = 0; i < 7; i++) { const d = 14.4 - i * 1.6; koy('yol_tasi', a.x + ux * d + (rnd() - 0.5) * 0.2, a.z + uz * d + (rnd() - 0.5) * 0.2, 0.95 + rnd() * 0.15, (ux ? Math.PI / 2 : 0) + (rnd() - 0.5) * 0.3, a.y + 0.02); } this.kopruKur(k); }
    // --- bitki ortusu ---
    const bos = { merkez: [[-10.8, 10.2, 3.2], [-15, 14.2, 2], [9.6, -11.5, 2.3], [-9.2, -9.2, 5], [5.2, -5.4, 2.4], [0, 0, 3.4], [9.8, 4.4, 1.6], [-5.6, 9.6, 1.6], [5.4, 10.6, 1.6], [3.4, 6.5, 2]], fizik: [[6.5, 11.2, 2.7], [-5, -12.2, 3.6], [2, -5.4, 7.6], [2, 2.6, 4.6], [-10.4, -4, 1.4], [-11.4, 6.4, 1.3]], biyo: [[8.6, 5.4, 3.6], [13.4, 8.4, 1.8], [-9.6, -8.4, 2.4], [0, -4.5, 5.4], [0, 2, 3.4], [-7.2, 3.4, 5], [-7, 10, 3.6]], kimya: [[-7.4, -6.4, 3], [-11.4, -9.8, 1.8], [0.6, 12.6, 2.5], [10.5, -7.5, 1], [-12.2, -1.6, 1], [-6.5, 5.5, 3.6], [4.6, 0.5, 6]], mat: [[5.6, -9.2, 2.3], [-6, -5.5, 4.4], [2.5, 5.5, 6.4]] }; for (const q of kapsuller) bos[q.ada].push([q.x, q.z, 1.3]); for (const k of KOPRU) bos[k].push([-Math.sign(ADA[k].x) * 13.5, -Math.sign(ADA[k].z) * 13.5, 4.2]); /* kopru cikisinda kamera agaca takilmasin */
    const uygun = (k, x, z, r) => { const a = ADA[k]; if (Math.hypot(x, z) > a.R * 0.9 - r * 0.4) return false; if (k === 'merkez' ? yolda(x, z) : (a.x ? Math.abs(z) < 1.9 && x * Math.sign(a.x) < 2 : Math.abs(x) < 1.9 && z * Math.sign(a.z) < 2)) return false; return bos[k].every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br + r); };
    const dik = { merkez: [['agac', 11, 1], ['palmiye', 6, 0.8], ['cali', 16, 0.7], ['kaya1', 6, 0.7]], fizik: [['kaktus', 9, 0.6], ['palmiye', 6, 0.8], ['kaya1', 9, 0.7], ['kaya2', 8, 0.6], ['cali', 6, 0.7]], biyo: [['dev_mantar', 5, 1.2], ['dev_mantar2', 4, 1.2], ['dev_cicek', 5, 0.8], ['agac', 13, 1], ['cam_agaci', 7, 0.9], ['cali', 20, 0.7], ['kaya1', 4, 0.7]], kimya: [['kristal_mor', 6, 1], ['kristal_pembe', 5, 1], ['kristal', 5, 0.8], ['cam_agaci', 4, 0.9], ['kaya2', 7, 0.6], ['cali', 6, 0.7]], mat: [['cam_agaci', 12, 0.9], ['kaya1', 6, 0.7], ['kristal', 4, 0.8]] };
    const dolu = [];
    for (const [k, l] of Object.entries(dik)) for (const [ad, n, r] of l) for (let i = 0, d = 0; i < n && d < 200; d++) {
      const t = rnd() * 6.283, q = Math.sqrt(rnd()) * ADA[k].R * 0.88, x = Math.cos(t) * q, z = Math.sin(t) * q, X = ADA[k].x + x, Z = ADA[k].z + z;
      if (!uygun(k, x, z, r) || dolu.some(([a, b, c]) => Math.hypot(a - X, b - Z) < c + r + 0.5)) continue; i++;
      const o = ad === 'agac' ? 0.85 + rnd() * 0.45 : 0.75 + rnd() * 0.6; koy(ad, X, Z, o, rnd() * 6.283, ADA[k].y); dolu.push([X, Z, r]); E(k, x, z, { agac: 0.35, palmiye: 0.35, cam_agaci: 0.5, cali: 0.5, kaya1: 0.7, kaya2: 0.55, kristal: 0.55, kaktus: 0.4, dev_mantar: 0.5, dev_mantar2: 0.5, dev_cicek: 0.3, kristal_mor: 0.75, kristal_pembe: 0.75 }[ad] * o, { agac: 0, palmiye: 0 }[ad] ?? 1.5); const yp = { agac: [2.7, 1.45], cam_agaci: [1.45, 1.3] }[ad]; if (yp) { const e = this.engel.at(-1); e.yap = [ADA[k].y + yp[0] * o, yp[1] * o]; yer[ad].at(-1).e = e; } // yaprak kuresi: kamera icine girmesin
    }
    const ot = { merkez: [['cimen', 170], ['cicek_mor', 22], ['cicek_kirmizi', 22]], fizik: [['cimen', 45]], biyo: [['cimen', 190], ['cicek_mor', 30], ['cicek_kirmizi', 26]], kimya: [['cimen', 60], ['cicek_mor', 18]], mat: [['cimen', 60], ['cicek_mor', 14]] };
    for (const [k, l] of Object.entries(ot)) for (const [ad, n] of l) for (let i = 0; i < n * yogunluk; i++) { const t = rnd() * 6.283, q = Math.sqrt(rnd()) * ADA[k].R * 0.93, x = Math.cos(t) * q, z = Math.sin(t) * q; if (uygun(k, x, z, 0.1)) koy(ad, ADA[k].x + x, ADA[k].z + z, 0.7 + rnd() * 0.7, rnd() * 6.283, ADA[k].y); }
    for (const [k, x, z, r] of [['merkez', 3, 3, 0.8], ['merkez', -3.4, 3.4, 2.3], ['merkez', 3, -3, -0.8], ['merkez', -3, -3, -2.3], ['fizik', -12, 2.6, 0], ['biyo', 2.6, 12, 1.5], ['kimya', 2.6, -12, 1.5], ['mat', 12, 2.6, 3.1]]) { koy('lamba', ADA[k].x + x, ADA[k].z + z, 1, r, ADA[k].y); E(k, x, z, 0.25, 1); }
    for (const l of Object.values(yer)) for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    for (const [ad, l] of Object.entries(yer)) { // tekrarli nesneler tek cizim cagrisinda
      const m = new THREE.InstancedMesh(this.varlik.geo(ad), ['cimen', 'cicek_mor', 'cicek_kirmizi', 'agac', 'palmiye', 'cam_agaci', 'cali', 'dev_cicek'].includes(ad) ? this.yesil : this.varlik.boya, l.length); m.castShadow = !['cimen', 'yol_tasi', 'cicek_mor', 'cicek_kirmizi'].includes(ad); m.receiveShadow = true;
      l.forEach(([x, y, z, o, r], i) => m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, r), S.setScalar(o)))); l.forEach((q, i) => { if (q.e) { m.getMatrixAt(i, M4); Object.assign(q.e, { m, i, asil: M4.clone() }); } }); m.computeBoundingSphere(); this.g.add(m); if (['cimen', 'cicek_mor', 'cicek_kirmizi'].includes(ad)) { m.userData.tam = l.length; (this.otlar ??= []).push(m); }
    }
    D.kur(rnd, ADA);
  }

  gok() {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.gokU = { ufuk: { value: new THREE.Color(0xf3ddb6) }, tepe: { value: new THREE.Color(0x297ac2) }, gunes: { value: new THREE.Vector3(-0.42, 0.52, -0.74).normalize() } }, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 ufuk,tepe,gunes; varying vec3 v; void main(){ vec3 n=normalize(v); float h=n.y; vec3 a=ufuk*1.06, b=mix(ufuk,vec3(.50,.80,.93),.72), c=tepe, d=mix(ufuk,vec3(.62,.84,.93),.6); vec3 r=h>0.?mix(mix(a,b,smoothstep(0.,.24,h)),c,smoothstep(.18,.9,h)):mix(a,d,smoothstep(0.,-.35,h)); float s=max(0.,dot(n,gunes)); r+=vec3(1.,.86,.55)*(pow(s,9.)*.2+pow(s,90.)*.3); r=mix(r,vec3(1.,.97,.86),smoothstep(.9975,.9984,s)); gl_FragColor=vec4(r,1.);\n#include <colorspace_fragment>\n}' });
    this.gokk = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), m); this.gokk.renderOrder = -10; this.g.add(this.gokk);
  }
  bulutlar(rnd) {
    const n = 46, m = new THREE.InstancedMesh(this.varlik.geo('bulut'), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8fa6b8, emissiveIntensity: 0.45, fog: false }), n); this.bulut = m; this.bulutVeri = [];
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = 40 + rnd() * 190, alt = rnd() < 0.62; this.bulutVeri.push([a, d, alt ? -16 - rnd() * 22 : 26 + rnd() * 40, 2.2 + rnd() * 4.5, rnd() * 6.283, 0.002 + rnd() * 0.004]); }
    m.frustumCulled = false; this.g.add(m); this.bulutYaz(0);
  }
  bulutYaz(t) { this.bulutVeri.forEach(([a, d, y, o, r, h], i) => { const q = a + t * h; this.bulut.setMatrixAt(i, M4.compose(P.set(Math.cos(q) * d, y, Math.sin(q) * d), Q.setFromAxisAngle(Y, r), S.setScalar(o))); }); this.bulut.instanceMatrix.needsUpdate = true; }

  // --- kopruler ---
  kopruYer(k, t) { const a = ADA[k], x = Math.sign(a.x), z = Math.sign(a.z), d0 = 20 * 0.9, d1 = 55 - 17 * 0.9, d = d0 + (d1 - d0) * t; return [x * d, a.y * t - 1.1 * 4 * t * (1 - t) * 0.5, z * d]; }
  kopruKur(k) {
    const a = ADA[k], n = 38, yon = a.x ? Math.PI / 2 : 0, m = new THREE.InstancedMesh(this.varlik.geo('kopru_tahta'), this.varlik.boya, n), dr = new THREE.InstancedMesh(this.varlik.geo('kopru_direk'), this.varlik.boya, 16); m.castShadow = m.receiveShadow = dr.castShadow = true; m.frustumCulled = dr.frustumCulled = false; this.g.add(m, dr);
    const ip = [1, -1].map((s) => { const p = []; for (let i = 0; i <= 28; i++) { const t = i / 28, [x, y, z] = this.kopruYer(k, t), sark = Math.abs(((t * 7) % 1) - 0.5) * 0.3; p.push(new THREE.Vector3(x + (a.x ? 0 : 1.12 * s), y + 0.72 + sark, z + (a.x ? 1.12 * s : 0))); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: 0x6b4a2b })); this.g.add(l); return l; });
    const b = this.kopru[k] = { k, n, m, dr, ip, yon, acik: false, p: 0, dusen: Array.from({ length: n }, (_, i) => i) };
    for (let i = 0; i < 8; i++) for (const s of [0, 1]) { const [x, y, z] = this.kopruYer(k, i / 7), o = 1.12 * (s ? 1 : -1); dr.setMatrixAt(i * 2 + s, M4.compose(P.set(x + (a.x ? 0 : o), y, z + (a.x ? o : 0)), Q.identity(), S.setScalar(1))); }
    this.kopruCiz(b);
  }
  kopruCiz(b) { // p: 0 kapali (iki uctan kirik), 1 tamam
    for (let i = 0; i < b.n; i++) {
      const t = i / (b.n - 1), uc = i < 3 || i > b.n - 3, bas = i / b.n, q = uc ? 1 : THREE.MathUtils.clamp((b.p * 1.5 - bas) / 0.3, 0, 1), e = 1 - (1 - q) ** 3, [x, y, z] = this.kopruYer(b.k, t), kr = uc && !b.p ? (i % 2 ? 0.25 : -0.18) : 0;
      Q.setFromEuler(new THREE.Euler(kr * 0.6 + (1 - e) * 2, b.yon + kr, kr)); b.m.setMatrixAt(i, M4.compose(P.set(x, y + (1 - e) * 9, z), Q, S.setScalar(Math.max(0.001, Math.min(1, q * 4)))));
    }
    b.m.instanceMatrix.needsUpdate = true; b.dr.visible = b.p > 0.6; b.ip.forEach((l) => { l.visible = b.p > 0.95; });
  }
  kopruAc(k, hemen = false) { const b = this.kopru[k]; if (!b) return; b.acik = true; if (hemen) { b.p = 1; this.kopruCiz(b); } else b.kuruluyor = true; }
  kopruKapa() { for (const b of Object.values(this.kopru)) { b.acik = b.kuruluyor = false; b.p = 0; this.kopruCiz(b); } }

  // --- zemin ve carpisma ---
  adada(x, z) { for (const [k, a] of Object.entries(ADA)) if (Math.hypot(x - a.x, z - a.z) < a.R * IC) return k; return null; }
  zemin(x, z) {
    if (this.arena) return Math.hypot(x - this.arena.x, z - this.arena.z) < this.arena.R ? this.arena.y : null;
    const k = this.adada(x, z); if (k) return ADA[k].y;
    for (const b of Object.values(this.kopru)) { if (b.p < 1) continue; const a = ADA[b.k], u = a.x ? x * Math.sign(a.x) : z * Math.sign(a.z), v = a.x ? z : x; if (Math.abs(v) < 0.95 && u > 17 && u < 40.5) return this.kopruYer(b.k, THREE.MathUtils.clamp((u - 18) / (39.7 - 18), 0, 1))[1]; }
    return null;
  }
  // Istenen konumu gecerli konuma ceker (duvarda kayar)
  tasi(p, dx, dz, r = 0.42) {
    if (this.arena) { const A = this.arena; let x = p.x + dx, z = p.z + dz; for (const e of this.arenaEngel) { const ex = x - e.x, ez = z - e.z, l = Math.hypot(ex, ez), m = e.r + r; if (l < m && l > 1e-4) { x = e.x + ex / l * m; z = e.z + ez / l * m; } } const ex = x - A.x, ez = z - A.z, l = Math.hypot(ex, ez), R = A.R - 0.55; if (l > R) { x = A.x + ex / l * R; z = A.z + ez / l * R; } const yol = Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; return yol > 1e-4; }
    const dene = (x, z) => this.zemin(x, z) !== null; let x = p.x + dx, z = p.z + dz;
    if (!dene(x, z)) { if (dene(x, p.z)) z = p.z; else if (dene(p.x, z)) x = p.x; else { // ada kenarinda kay
      const k = this.adada(p.x, p.z); if (!k) return false; const a = ADA[k], ex = x - a.x, ez = z - a.z, l = Math.hypot(ex, ez), R = a.R * IC - 0.02; x = a.x + ex / l * R; z = a.z + ez / l * R; if (!dene(x, z)) return false; } }
    for (const e of this.engel) { if (e.kapali) continue; const ex = x - e.x, ez = z - e.z, l = Math.hypot(ex, ez), m = e.r + r; if (l < m && l > 1e-4) { x = e.x + ex / l * m; z = e.z + ez / l * m; } }
    if (!dene(x, z)) return false; const yol = Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; return yol > 1e-4;
  }
  istasyon(ad) { const s = ISTASYON[ad], a = ADA[s.ada]; return { x: a.x + s.x, y: a.y, z: a.z + s.z, ada: s.ada }; }

  // Kamera bir agacin yapraklarinin icindeyse o agaci gecici olarak gizler
  agacGizle(k) { for (const e of this.engel) { if (e.tekM) { e.tekM.visible = Math.hypot(k.x - e.x, k.y - e.yap[0], k.z - e.z) > e.yap[1] + 0.8; continue; } if (!e.m) continue; const ic = Math.hypot(k.x - e.x, k.y - e.yap[0], k.z - e.z) < e.yap[1] + 0.45; if (ic === !!e.gizli) continue; e.gizli = ic; e.m.setMatrixAt(e.i, ic ? M4.makeScale(0, 0, 0) : e.asil); e.m.instanceMatrix.needsUpdate = true; } }
  denge(oran) { this.dengeH = oran; }
  guncelle(dt, kamera, sakin) {
    this.t += dt; this.doga.guncelle(dt, sakin); if (!sakin) { this.kanat.rotation.z -= dt * 1.1; this.kanat2.rotation.z -= dt * 1.5; if ((this.say = (this.say || 0) + 1) % 3 === 0) this.bulutYaz(this.t); }
    this.gokk.position.copy(kamera.position); const h = this.dengeH || 0; this.d = (this.d ?? h) + (h - (this.d ?? h)) * Math.min(1, dt * 1.2);
    this.kristal.material.emissiveIntensity = this.d * (0.55 + 0.12 * Math.sin(this.t * 2)); this.hare.material.opacity = this.d * 0.16;
    for (const b of Object.values(this.kopru)) if (b.kuruluyor) { b.p = Math.min(1, b.p + dt / 2.1); const i = Math.floor(b.p * 1.5 * b.n / 2); if (i !== b.sonSes) { b.sonSes = i; this.tahtaSesi?.(); } this.kopruCiz(b); if (b.p >= 1) { b.kuruluyor = false; this.kopruBitti?.(b.k); } }
    for (const n of this.npc) n.guncelle(dt); this.agacGizle(kamera.position);
  }
}
