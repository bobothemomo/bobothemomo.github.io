// 10. sinif Kimya - Piston Odasi: basinc, hacim, sicaklik ve miktar iliskileri. Tanecikler gercek zamanli hareket eder.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, grafik, sayi } from '../arayuz/arayuz.js';
import { basinc, hacim, hizOrani } from '../bilim/gaz.js';

const RK = 1.35, Y0 = 0.75, BL = 0.82, EN = 170, r0 = 0.075, M4 = new THREE.Matrix4(), v3 = new THREE.Vector3(); // 1 L = 0,82 birim yukseklik
export default class Gaz extends Gorev {
  kur() {
    const C = (a, b, y, s = 36, ac = false) => new THREE.CylinderGeometry(a, b, y, s, 1, ac); this.sekil(C(2.3, 2.5, 0.3), 0x3b4d5c, 0, 0.15, 0); this.isitici = this.sekil(C(1.5, 1.5, 0.22), 0x5a3a34, 0, 0.42, 0, { emissive: 0xff5a1f, emissiveIntensity: 0 }); this.sekil(C(RK + 0.1, RK + 0.1, 0.14), 0xcfd8de, 0, 0.62, 0);
    this.piston = new THREE.Group(); this.g.add(this.piston); this.sekil(C(RK - 0.03, RK - 0.03, 0.2), 0x0f7f76, 0, 0.1, 0, { ust: this.piston }); this.sekil(C(0.13, 0.13, 1.5, 14), 0xcfd8de, 0, 0.95, 0, { ust: this.piston }); this.sekil(C(0.55, 0.55, 0.14, 20), 0x0f7f76, 0, 1.75, 0, { ust: this.piston }); this.kilitPim = [-1, 1].map((s) => this.sekil(new THREE.BoxGeometry(0.5, 0.16, 0.3), 0xe4572e, s * (RK + 0.28), 0, 0));
    this.tan = new THREE.InstancedMesh(new THREE.SphereGeometry(r0, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffb81f, emissive: 0x7a4a00, emissiveIntensity: 0.45 }), EN); this.tan.frustumCulled = false; this.g.add(this.tan); const bos = 0.9; this.p = Array.from({ length: EN }, () => { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * (RK - 0.15), t = Math.random() * 6.283, c = Math.random() * 2 - 1, s = Math.sqrt(1 - c * c), w = 0.7 + Math.random() * 0.6; return { x: Math.cos(a) * q, y: Math.random() * bos, z: Math.sin(a) * q, u: Math.cos(t) * s * w, v: c * w, w: Math.sin(t) * s * w }; });
    const cam = new THREE.Mesh(C(RK + 0.05, RK + 0.05, 5 * BL + 0.35, 40, true), new THREE.MeshLambertMaterial({ color: 0xbfe9f5, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); cam.position.y = Y0 + (5 * BL + 0.35) / 2 - 0.05; cam.renderOrder = 3; this.g.add(cam); for (let i = 1; i <= 5; i++) this.sekil(new THREE.TorusGeometry(RK + 0.06, 0.012, 6, 48), 0x17323b, 0, Y0 + i * BL, 0, { isikli: true }).rotation.x = Math.PI / 2;
    this.engel(0, 0, 2.4, 5); this.durumYaz({ n: 0.1, T: 300, V: 2.5, serbest: true, P: 1 }); this.h = this.V;
  }
  durumYaz(o) { Object.assign(this, o); if (this.serbest) this.V = hacim(this.n, this.T, this.P); else this.P = basinc(this.n, this.T, this.V); this.etYaz(); }
  etYaz() { if (!this.eP) return; this.eP.yaz(`Basınç ${sayi(this.P, 2)} atm`); this.eV.yaz(`Hacim ${sayi(this.V, 2)} L`); this.eT.yaz(`Sıcaklık ${sayi(this.T)} K`); this.eN.yaz(`Miktar ${sayi(this.n, 2)} mol`); }
  bosta(dt) {
    this.h ??= this.V; this.h += (this.V - this.h) * Math.min(1, dt * 5); const ust = this.h * BL, hz = 2.3 * hizOrani(this.T), N = Math.min(EN, Math.round(this.n * 800)), Rm = RK - r0 - 0.03; this.piston.position.y = Y0 + ust; this.kilitPim.forEach((k) => { k.position.y = Y0 + ust + 0.1; k.visible = !this.serbest; }); this.isitici.material.emissiveIntensity = Math.max(0, (this.T - 250) / 250) * 0.9;
    for (let i = 0; i < N; i++) { const q = this.p[i]; q.x += q.u * hz * dt; q.y += q.v * hz * dt; q.z += q.w * hz * dt; if (q.y < r0) { q.y = r0; q.v = Math.abs(q.v); } if (q.y > ust - r0) { q.y = ust - r0; q.v = -Math.abs(q.v); } const l = Math.hypot(q.x, q.z); if (l > Rm) { const a = q.x / l, b = q.z / l, d = q.u * a + q.w * b; if (d > 0) { q.u -= 2 * d * a; q.w -= 2 * d * b; } q.x = a * Rm; q.z = b * Rm; } this.tan.setMatrixAt(i, M4.makeTranslation(v3.set(q.x, Y0 + q.y, q.z))); }
    this.tan.count = N; this.tan.instanceMatrix.needsUpdate = true;
  }
  guncelle(dt) { super.guncelle(dt); this.bosta(dt); }
  // Tek degiskeni degistirip nokta toplama
  async olc(id, { ad, min, max, adim, birim, basamak = 0, deger, uygula, nokta, g, yeter, ornek }) {
    const l = [], alan = h('div', {}), a = this.adim(id, { birlikte: async () => { for (const x of ornek) if (!l.some(([q]) => q === x)) { s.koy(x); await this.sure(0.9); ekle(); await this.sure(0.4); if (bitti) break; } } }), s = surgu({ ad, min, max, adim, deger, birim, basamak, degisti: (x) => uygula(x) }); let coz, bitti = false; uygula(deger); const ciz = () => alan.replaceChildren(grafik({ ...g, noktalar: l }));
    const ekle = () => { if (l.some(([q]) => q === s.deger)) return a.geri('Bu değeri kaydettin. Sürgüyle başka bir değer seç.', 'uyari'); l.push(nokta(s.deger)); this.o.ses.cal('olc'); a.geri(''); ciz(); if (yeter(l)) { bitti = true; coz(); } else if (l.length >= 3) a.geri(a.v.yay, 'bilgi'); }; a.alan.append(s.el, h('button', { type: 'button', sinif: 'ana', onclick: ekle }, 'Ölçümü kaydet'), alan); ciz(); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam();
  }
  async hedefle(id, { ad, min, max, adim, birim, basamak = 0, deger, uygula, dogru }) { const a = this.adim(id, { birlikte: async () => { const k = s.deger; await this.anim(1.4, (t) => s.koy(k + (dogru - k) * t)); s.koy(dogru); a.geri(a.v.aciklama); } }), s = surgu({ ad, min, max, adim, deger, birim, basamak, degisti: uygula }); let coz; uygula(deger); a.alan.append(this.bilgi(a.v.veri), s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => (Math.abs(s.deger - dogru) < 1e-6 ? coz() : this.yanlis(s.deger < dogru ? a.v.az : a.v.cok)) }, 'Hazır')); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); }
  async oyna() { this.ek = () => this.esle('yasalar');
    this.sergio(3.6, 1.7, -0.9); this.kam([0.3, 4, 11], [0.3, 2.7, 0]); this.eP = this.etiket('', -2.9, 4.3, 0, 'r'); this.eV = this.etiket('', -2.9, 3.4, 0, 'b'); this.eT = this.etiket('', -2.9, 2.5, 0, 'a'); this.eN = this.etiket('', -2.9, 1.6, 0, 'koyu'); this.etYaz();
    await this.olc('pv', { ad: 'Hacim', min: 1, max: 5, adim: 0.5, birim: 'L', basamak: 1, deger: 3, uygula: (V) => this.durumYaz({ n: 0.1, T: 300, V, serbest: false }), nokta: (V) => [V, this.P], g: { x: [0, 6], y: [0, 3], xAd: 'V (L)', yAd: 'P (atm)', xt: 6, yt: 3 }, yeter: (l) => l.length >= 3 && l.some(([x]) => x <= 1.5) && l.some(([x]) => x >= 4), ornek: [1, 2, 4] }); await this.karar('neden');
    await this.olc('vt', { ad: 'Sıcaklık', min: 200, max: 500, adim: 50, birim: 'K', deger: 300, uygula: (T) => this.durumYaz({ n: 0.1, T, P: 1, serbest: true }), nokta: (T) => [T, this.V], g: { x: [0, 600], y: [0, 5], xAd: 'T (K)', yAd: 'V (L)', xt: 6, yt: 5 }, yeter: (l) => l.length >= 3 && l.some(([x]) => x <= 250) && l.some(([x]) => x >= 400), ornek: [200, 300, 400] });
    await this.hedefle('pt', { ad: 'Sıcaklık', min: 200, max: 500, adim: 50, birim: 'K', deger: 250, uygula: (T) => this.durumYaz({ n: 0.1, T, V: 2, serbest: false }), dogru: 500 }); await this.hedefle('vn', { ad: 'Gaz miktarı', min: 0.04, max: 0.2, adim: 0.02, birim: 'mol', basamak: 2, deger: 0.08, uygula: (n) => this.durumYaz({ n, T: 300, P: 1, serbest: true }), dogru: 0.16 });
    this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.eP = null; this.calisir(); }
  calisir() { this.durumYaz({ n: 0.1, T: 300, P: 1, serbest: true }); }
}
