// 8. sinif Matematik - Halat Hatti: Pisagor bagintisi. 1 m = 0,42 birim.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, sayi } from '../arayuz/arayuz.js';
import { hipotenus } from '../bilim/matematik.js';

const O = 0.42, X0 = -5, B = (...a) => new THREE.BoxGeometry(...a);
export default class Halat extends Gorev {
  kur() {
    this.sekil(B(13.5, 0.2, 2.6), 0xc3bff0, 0, 0.05, 0); this.kuleA = this.sekil(B(0.7, 1, 0.9), 0x5b3a9e, X0, 0.5, 0); this.tepeA = this.sekil(new THREE.ConeGeometry(0.65, 0.6, 4), 0xf2c14e, X0, 1, 0); this.tepeA.rotation.y = Math.PI / 4; this.kuleB = this.sekil(B(0.6, 1, 0.8), 0x7a5a8a, 0, 0.5, 0); this.kazik = this.sekil(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 10), 0xe4572e, 0, 0.35, 0);
    this.hm = new THREE.MeshLambertMaterial({ color: 0xf08a24 }); this.halat = new THREE.Mesh(new THREE.BufferGeometry(), this.hm); this.halat.castShadow = true; this.g.add(this.halat); this.mak = this.sekil(new THREE.TorusGeometry(0.13, 0.05, 8, 18), 0x2d3a4a, 0, 0, 0); this.mak.visible = false; this.kareler3 = new THREE.Group(); this.g.add(this.kareler3); for (let x = -5; x <= 5; x += 2.5) this.engel(x, 0, 1, 3); this.duzen({ a: 6, d: 8, b: 0, L: 10 });
  }
  // a: kule A boyu, b: hedef boyu, d: yatay uzaklik, L: halat boyu
  duzen({ a, d, b = 0, L }) {
    Object.assign(this, { A: a, D: d, Bo: b }); this.kuleA.scale.y = a * O; this.kuleA.position.y = 0.15 + a * O / 2; this.tepeA.position.y = 0.15 + a * O + 0.3; const x = X0 + d * O; this.kuleB.visible = b > 0; this.kuleB.scale.y = Math.max(0.01, b * O); this.kuleB.position.set(x + 0.3, 0.15 + b * O / 2, 0); this.kazik.visible = !b; this.kazik.position.x = x; if (L !== undefined) this.ger(L);
    if (this.eA) { this.eA.tasi(X0 - 0.75, 0.2 + a * O / 2, 0); this.eA.yaz(`${a} m`); this.eD.tasi(X0 + d * O / 2, 0.05, 1.0); this.eD.yaz(this.gizliD ? '? m' : `${sayi(d)} m`); this.eB.gor = b > 0; this.eB.tasi(x + 1.1, 0.2 + b * O / 2, 0); this.eB.yaz(`${b} m`); }
  }
  ger(L) { // kisa halat yetismez, uzun halat sarkar
    this.L = L; const p = new THREE.Vector3(X0 + 0.05, 0.15 + this.A * O, 0.12), q = new THREE.Vector3(X0 + this.D * O, 0.15 + this.Bo * O, 0.12), ger = hipotenus(this.D, this.A - this.Bo), uc = L >= ger - 1e-6 ? q : p.clone().lerp(q, L / ger), sark = L > ger + 1e-6 ? Math.sqrt(Math.max(0, L * L - ger * ger)) * 0.42 * O : 0, pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, v = p.clone().lerp(uc, t); v.y = Math.max(0.2, v.y - sark * 4 * t * (1 - t)); pts.push(v); } this.halat.geometry.dispose(); this.halat.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.045, 7);
  }
  async kareleri(a, b, c) { // panoda dik ucgen ve kenarlarinin ustune kare kare alanlar
    const g = this.kareler3, y0 = 2.35, X0 = -0.9, m = (r) => new THREE.MeshLambertMaterial({ color: r }), geo = B(O * 0.9, O * 0.9, 0.08), ekle = (x, y, r, mt) => { const k = new THREE.Mesh(geo, mt); k.position.set(x, y, 0.55); k.rotation.z = r; k.scale.setScalar(0.01); g.add(k); return k; }, l = [], ma = m(0x2b86a5), mb = m(0xe4572e), mc = m(0xffb81f), al = Math.atan2(a, b);
    { const p = this.sekil(B(6.2, 5.9, 0.12), 0x2b2440, 0.05, 3.05, 0.35, { ust: g }), t = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(b * O, 0), new THREE.Vector2(0, a * O)]); p.receiveShadow = false; this.sekil(new THREE.ShapeGeometry(t), 0xf4f1ff, X0, y0, 0.5, { ust: g, isikli: true }); }
    for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) l.push(ekle(X0 - (i + 0.5) * O, y0 + (j + 0.5) * O, 0, ma)); for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) l.push(ekle(X0 + (i + 0.5) * O, y0 - (j + 0.5) * O, 0, mb)); for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) { const u = (i + 0.5) * O, v = (j + 0.5) * O; l.push(ekle(X0 + Math.cos(al) * u + Math.sin(al) * v, y0 + a * O - Math.sin(al) * u + Math.cos(al) * v, -al, mc)); }
    for (let i = 0; i < l.length; i += 2) { l[i].scale.setScalar(1); l[i + 1]?.scale.setScalar(1); if (i % 6 === 0) this.o.ses.cal('tik'); await this.sure(0.03); }
  }
  hatti(gor) { for (const m of [this.kuleA, this.tepeA, this.halat, this.kazik]) m.visible = gor; if (this.eA) { this.eA.gor = this.eD.gor = gor; this.eB.gor = gor && this.Bo > 0; } }
  kareSil() { this.kareler3.traverse((k) => { if (k.isMesh) k.geometry.dispose(); }); this.kareler3.clear(); }
  async boy(id, { a, d, b = 0, bas = 5 }) { // halat boyunu sec
    const c = hipotenus(d, a - b); this.duzen({ a, d, b, L: bas }); const q = this.adim(id, { birlikte: async () => { const k = s.deger; await this.anim(1, (t) => s.koy(k + (c - k) * t)); s.koy(c); q.geri(q.v.aciklama); } }), s = surgu({ ad: 'Halat boyu', min: 1, max: 20, deger: bas, birim: 'm', degisti: (v) => this.ger(v) }); let coz; q.alan.append(s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => { if (Math.abs(s.deger - c) < 1e-6) coz(); else this.yanlis(s.deger < c ? q.v.kisa : s.deger === a - b + d ? q.v.toplam : q.v.uzun); } }, 'Halatı ger')); await this.bekle((z) => { coz = z; }); s.kilit(true); this.dogru(q.v.tamam); await this.kay(); await this.devam();
  }
  async kay() { const p = new THREE.Vector3(X0 + 0.05, 0.15 + this.A * O, 0.12), q = new THREE.Vector3(X0 + this.D * O, 0.15 + this.Bo * O + 0.1, 0.12); this.mak.visible = true; this.o.ses.cal('kayma'); await this.anim(1.1, (t) => this.mak.position.lerpVectors(p, q, t)); this.o.ses.cal('topla'); this.mak.visible = false; }
  async oyna() {
    this.gizliD = false; this.sergio(5.6, 1.9, -0.6); this.kam([0.2, 4.2, 12.6], [-0.1, 2.0, 0]); this.eA = this.etiket('', 0, 0, 0, 'koyu'); this.eB = this.etiket('', 0, 0, 0, 'koyu'); this.eD = this.etiket('', 0, 0, 0, 'koyu');
    { this.duzen({ a: 3, d: 4, L: 5 }); this.hatti(false); this.kam([0.05, 3.4, 10.6], [0.05, 2.9, 0.3]); const a = this.adim('kareler', { birlikte: async () => { s.koy(25); a.geri('9 mavi ve 16 kırmızı kare: 9 + 16 = 25 sarı kare.'); } }); await this.kareleri(3, 4, 5); let coz; const s = surgu({ ad: 'Sarı kare sayısı', min: 0, max: 40, deger: 0 }); a.alan.append(this.bilgi('Mavi: 3 × 3 = 9 kare. Kırmızı: 4 × 4 = 16 kare.'), s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => (s.deger === 25 ? coz() : this.yanlis(a.v.yanlis)) }, 'Denetle')); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); this.kareSil(); this.hatti(true); this.kam([0.2, 4.2, 12.6], [-0.1, 2.0, 0]); }
    await this.boy('hipotenus', { a: 6, d: 8 });
    { this.gizliD = true; const v = this.v.adimlar.find((q) => q.id === 'dikkenar'); this.duzen({ a: v.a, d: 9, L: v.L }); const a = this.adim('dikkenar', { birlikte: async () => { const k = s.deger; await this.anim(1, (t) => s.koy(k + (v.yanit - k) * t)); s.koy(v.yanit); a.geri(v.aciklama); } }), s = surgu({ ad: 'Kazığın kuleye uzaklığı', min: 1, max: 20, deger: 9, birim: 'm', degisti: (d) => this.duzen({ a: v.a, d, L: v.L }) }); let coz; this.surukle(() => [{ nesne: this.kazik, bas: () => this.poz('kullan'), birak: () => this.poz('dur'), tasi: (e) => { const q = this.duzlemde(e, [0, 0.3, 0], [0, 0, 1]); if (q) s.koy((q.x - X0) / O); } }]); a.alan.append(this.bilgi('Halat: ', h('b', {}, `${v.L} m`), ', kule: ', h('b', {}, `${v.a} m`)), s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => (s.deger === v.yanit ? coz() : this.yanlis(s.deger > v.yanit ? v.uzak : v.yakin)) }, 'Kazığı çak')); await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; this.gizliD = false; this.duzen({ a: v.a, d: v.yanit, L: v.L }); this.dogru(v.tamam); await this.kay(); await this.devam(); }
    this.ek = () => this.boy('ikikule', { a: 9, b: 4, d: 12, bas: 6 }); await this.karar('dikmi'); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.eA = this.eB = this.eD = null; this.gizliD = false; this.kareSil(); this.hatti(true); this.kazik.visible = !this.Bo; this.mak.visible = false; }
  calisir() { this.duzen({ a: 9, b: 4, d: 12, L: 13 }); }
}
