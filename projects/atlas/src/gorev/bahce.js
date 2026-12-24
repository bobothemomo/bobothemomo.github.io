// 5. sinif Matematik - Bahce Mimari: dikdortgen bahce kur, cevre ve alani karsilastir.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { Izgara } from './izgara.js';
import { h, surgu, tablo } from '../arayuz/arayuz.js';
import { cevre } from '../bilim/matematik.js';

const NX = 13, NY = 9, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
export default class Bahce extends Gorev {
  kur() {
    this.iz = new Izgara(this, { nx: NX, ny: NY, k: 0.72, zemin: 0x5b4030, cizgi: 0xc9a06a, cerceve: 0x9a94cc, z: 2.9 }); const n = NX * NY; this.ot = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.1, 0.66), new THREE.MeshLambertMaterial({ color: 0x79c257 }), n); this.fide = new THREE.InstancedMesh(this.o.varlik.geo('cimen'), this.o.varlik.boya, n); this.cit = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.34, 0.07), new THREE.MeshLambertMaterial({ color: 0xffffff }), 60); this.dir = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.52, 8), new THREE.MeshLambertMaterial({ color: 0xb57d4a }), 60);
    for (const m of [this.ot, this.fide, this.cit, this.dir]) { m.frustumCulled = false; m.receiveShadow = true; m.castShadow = m !== this.ot; this.g.add(m); } this.top = this.sekil(new THREE.SphereGeometry(0.2, 18, 12), 0xffb81f, 0, 0, 0, { emissive: 0x7a4a00, emissiveIntensity: 0.4 }); this.yaz(6, 4); for (let x = -4.6; x <= 4.7; x += 1.5) for (let z = -3; z <= 3; z += 1.5) this.engel(x, z, 0.9, 1);
  }
  yaz(a, b) {
    this.uz = a; this.ge = b; let i = 0; for (let x = 0; x < a; x++) for (let y = 0; y < b; y++, i++) { const p = this.iz.n(x + 1.5, y + 1.5, 0.28); this.ot.setMatrixAt(i, M4.compose(p, Q.identity(), S.setScalar(1))); p.y = 0.32; this.fide.setMatrixAt(i, M4.compose(p, Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), x * 2 + y), S.setScalar(0.7))); } this.ot.count = this.fide.count = i; let c = 0, d = 0; const Y = new THREE.Vector3(0, 1, 0), cz = (x, y, r) => this.cit.setMatrixAt(c++, M4.compose(this.iz.n(x, y, 0.5), Q.setFromAxisAngle(Y, r), S.setScalar(1))), dz = (x, y) => this.dir.setMatrixAt(d++, M4.compose(this.iz.n(x, y, 0.5), Q.identity(), S.setScalar(1)));
    for (let x = 0; x < a; x++) { cz(x + 1.5, 1, 0); cz(x + 1.5, b + 1, 0); dz(x + 1, 1); dz(x + 2, b + 1); } for (let y = 0; y < b; y++) { cz(1, y + 1.5, Math.PI / 2); cz(a + 1, y + 1.5, Math.PI / 2); dz(1, y + 2); dz(a + 1, y + 1); } this.cit.count = c; this.dir.count = d; for (const m of [this.ot, this.fide, this.cit, this.dir]) m.instanceMatrix.needsUpdate = true; this.top.position.copy(this.iz.n(a + 1, b + 1, 0.9));
    if (this.eA) { const p = this.iz.n(a / 2 + 1, 0.4, 0.4), q = this.iz.n(0.25, b / 2 + 1, 0.4); this.eA.tasi(p.x, p.y, p.z); this.eA.yaz(`${a} m`); this.eB.tasi(q.x, q.y, q.z); this.eB.yaz(`${b} m`); }
  }
  kontrol(a, sinir = {}) { // iki kenar ve kose topu
    const sa = surgu({ ad: 'Uzunluk', min: 1, max: 12, deger: this.uz, birim: 'm', degisti: (v) => this.yaz(v, this.ge) }), sb = surgu({ ad: 'Genişlik', min: 1, max: 8, deger: this.ge, birim: 'm', degisti: (v) => this.yaz(this.uz, v) }); a.alan.append(sa.el, sb.el); this.surukle(() => [{ nesne: this.top, bas: () => this.poz('kullan'), birak: () => this.poz('dur'), tasi: (e) => { const q = this.iz.olaydan(e); if (q) { sa.koy(Math.round(q[0]) - 1); sb.koy(Math.round(q[1]) - 1); } } }]); return [sa, sb];
  }
  async sayiSor(id, dogru, ad, birim, en) { const a = this.adim(id, { birlikte: async () => { s.koy(dogru); a.geri(a.v.aciklama); } }), s = surgu({ ad, min: 0, max: en, deger: 0, birim }); let coz; a.alan.append(s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => { if (s.deger === dogru) coz(); else this.yanlis(a.v.yanlis[String(s.deger)] || a.v.yanlis.genel); } }, 'Denetle')); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); }
  // Ayni alanli ya da ayni cevreli uc farkli bahce kurup tabloda karsilastir
  async esit(id, olcu, hedef, ornek) {
    const l = [[6, 4]], kutu = h('div', {}), a = this.adim(id, { birlikte: async () => { for (const [x, y] of ornek) if (l.length < 3 && !l.some(([p]) => p === x)) { sa.koy(x); sb.koy(y); await this.sure(0.5); ekle(); await this.sure(0.5); } } }), [sa, sb] = this.kontrol(a); let coz;
    const ciz = () => kutu.replaceChildren(tablo(['Kenarlar', 'Alan', 'Çit'], l.map(([x, y]) => [`${x} m, ${y} m`, `${x * y} m²`, `${cevre(x, y)} m`]))), ekle = () => { const x = Math.max(this.uz, this.ge), y = Math.min(this.uz, this.ge), m = olcu(x, y); if (m !== hedef) return this.yanlis(m > hedef ? a.v.fazla : a.v.az); if (l.some(([p]) => p === x)) return this.yanlis(a.v.ayni); l.push([x, y]); this.o.ses.cal('olc'); a.geri(''); ciz(); if (l.length >= 3) coz(); };
    a.alan.append(h('button', { type: 'button', sinif: 'ana', onclick: ekle }, 'Bu bahçeyi kaydet'), kutu); ciz(); await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; this.dogru(a.v.tamam); await this.devam(); return l;
  }
  async oyna() {
    this.sergio(5.7, 1.4, -1.6); this.kam([0, 9.6, 8.8], [0, 0, -0.1]); this.eA = this.etiket('', 0, 0, 0, 'koyu'); this.eB = this.etiket('', 0, 0, 0, 'koyu'); this.yaz(6, 4); this.top.visible = false; await this.sayiSor('cevre', 20, 'Gereken çit', 'm', 40); await this.sayiSor('alan', 24, 'Ekim alanı', 'm²', 40);
    this.top.visible = true; const l1 = await this.esit('esitalan', (x, y) => x * y, 24, [[8, 3], [12, 2]]); this.yaz(6, 4); const l2 = await this.esit('esitcevre', cevre, 20, [[8, 2], [5, 5]]); await this.karar('cikarim', tablo(['Kenarlar', 'Alan', 'Çit'], [...l1, ...l2.slice(1)].map(([x, y]) => [`${x} m, ${y} m`, `${x * y} m²`, `${cevre(x, y)} m`])));
    this.tamamlandi = true; // ek gorev istege bagli
    const ek = await this.bekle((c) => { this.a.alt.replaceChildren(); this.a.dugme('Görevi bitir', () => c(false)); this.a.dugme('Ek görev: en geniş bahçe', () => c(true), ''); });
    if (ek) { this.yaz(8, 4); const a = this.adim('enbuyuk', { birlikte: async () => { sa.koy(6); sb.koy(6); a.geri(a.v.aciklama); } }), [sa, sb] = this.kontrol(a), say = this.bilgi(); let coz, iyi = 0; const g = this.kare(() => { const m = `Kullanılan çit: ${cevre(this.uz, this.ge)} / 24 m`; if (say.textContent !== m) say.textContent = m; }); a.alan.append(say, h('button', { type: 'button', sinif: 'ana', onclick: () => { const c = cevre(this.uz, this.ge), A = this.uz * this.ge; if (c !== 24) return this.yanlis(c > 24 ? a.v.fazla : a.v.az); if (A === 36) return coz(); iyi = Math.max(iyi, A); this.yanlis(a.v.dahaIyi.replace('{a}', A)); } }, 'Bahçeyi kur')); await this.bekle((c) => { coz = c; }); g(); this.o.girdi.yakalayici = null; this.dogru(a.v.tamam); await this.devam('Görevi bitir'); }
    this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.eA = this.eB = null; this.top.visible = false; }
  calisir() { this.yaz(5, 5); this.top.visible = false; }
}
