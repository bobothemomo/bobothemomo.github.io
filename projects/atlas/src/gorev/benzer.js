// 9. sinif Matematik - Kulenin Boyu: benzer ucgenlerle olcme. 1 m = 0,8 birim (Sergio ile ayni olcek).
import * as THREE from 'three';
import { Gorev, kalinCizgi } from './temel.js';
import { h, surgu, tablo, sayi } from '../arayuz/arayuz.js';
import { benzerBoy } from '../bilim/matematik.js';

const O = 0.8, Y0 = 0.16, KX = -4.6, CZ = 1.2, H = 6, EG = 1.5, B = (...a) => new THREE.BoxGeometry(...a); // golge = EG * boy
export default class Benzer extends Gorev {
  kur() {
    this.sekil(B(13.6, 0.2, 4), 0xd9cdb8, 0, 0.05, 0); for (let i = 0; i < 4; i++) this.sekil(new THREE.CylinderGeometry(1.0 - i * 0.24, 1.18 - i * 0.24, H * O / 4, 4), i % 2 ? 0xc3bff0 : 0xf4f1ff, KX, Y0 + H * O / 8 + i * H * O / 4, 0, { golge: false }).rotation.y = Math.PI / 4; this.sekil(new THREE.SphereGeometry(0.12, 14, 10), 0xf2c14e, KX, Y0 + H * O, 0);
    const gm = { isikli: true, transparent: true, opacity: 0.45, depthWrite: false }; this.kg = this.sekil(new THREE.PlaneGeometry(1, 1.1), 0x2a2140, 0, Y0 + 0.012, 0, gm); this.cg = this.sekil(new THREE.PlaneGeometry(1, 0.12), 0x2a2140, 0, Y0 + 0.016, 0, gm); for (const g of [this.kg, this.cg]) g.rotation.x = -Math.PI / 2;
    this.cubuk = this.sekil(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), 0xe4572e, 0, 0, CZ, { golge: false }); this.ayna = this.sekil(B(0.5, 0.05, 0.5), 0x9be7ff, 0, Y0 + 0.03, 0, { emissive: 0x3f9fc0, emissiveIntensity: 0.5 }); this.ayna.visible = false; this.c1 = kalinCizgi(0xf08a24); this.c2 = kalinCizgi(0xe4572e); this.g.add(this.c1, this.c2); for (let i = -4.6; i <= 5; i += 2.4) this.engel(i, 0, 1.2, 3); this.koy(5, 2); this.golgeler(false);
  }
  x(m) { return KX + m * O; }
  cizgi(c, z, ...p) { c.ayarla(...p.map(([a, b]) => new THREE.Vector3(this.x(a), Y0 + b * O, z))); }
  bulut(v) { const g = this.o.gunes; g.shadow.intensity = v ? 0 : 1; g.intensity = v ? 1.5 : 2.5; }
  golgeler(v) { for (const m of [this.cubuk, this.cg, this.kg, this.c1, this.c2]) m.visible = v; this.gunes = [-36, 24, 0]; }
  koy(m, boy) { // cubuk kuleden m metre uzakta
    this.m = m; this.boy = boy; this.cubuk.scale.y = boy * O; this.cubuk.position.set(this.x(m), Y0 + boy * O / 2, CZ); this.cg.position.z = CZ; const g = boy * EG; this.cg.scale.x = g * O; this.cg.position.x = this.x(m + g / 2); this.kg.scale.x = H * EG * O; this.kg.position.x = this.x(H * EG / 2); this.cizgi(this.c1, 0.05, [0, H], [H * EG, 0]); this.cizgi(this.c2, CZ, [m, boy], [m + g, 0]);
    if (this.eC) { this.eC.tasi(this.x(m), Y0 + boy * O + 0.35, CZ); this.eC.yaz(`çubuk ${sayi(boy, 1)} m`); this.eG.tasi(this.x(m + g / 2), 0.05, CZ + 0.55); this.eG.yaz(`gölge ${sayi(g, 2)} m`); }
  }
  async sayiSor(id, dogru, ad, en, adim_ = 0.5) { const a = this.adim(id, { birlikte: async () => { s.koy(dogru); a.geri(a.v.aciklama); } }), s = surgu({ ad, min: 0, max: en, adim: adim_, deger: 0, birim: 'm', basamak: 1 }); let coz; a.alan.append(this.bilgi(a.v.veri), s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => (Math.abs(s.deger - dogru) < 1e-6 ? coz() : this.yanlis(s.deger === a.v.farkli ? a.v.fark : s.deger < dogru ? a.v.kucuk : a.v.buyuk)) }, 'Denetle')); await this.bekle((c) => { coz = c; }); s.kilit(true); this.dogru(a.v.tamam); await this.devam(); }
  async oyna() { this.ek = () => { this.sergio(5.5, 1.5, -0.8); this.ayna.visible = false; this.bulut(false); this.golgeler(true); this.koy(5, 2); this.eC.gor = this.eG.gor = true; return this.karar('kosul'); };
    this.ayna.visible = false; this.golgeler(true); this.sergio(5.5, 1.5, -0.8); this.kam([0.1, 4.6, 13.2], [0, 2.3, 0]); this.eC = this.etiket('', 0, 0, 0, 'a'); this.eG = this.etiket('', 0, 0, 0); this.eK = this.etiket('? m', KX, Y0 + H * O + 0.5, 0, 'koyu'); this.koy(5, 1);
    { const l = [], kutu = h('div', {}), a = this.adim('cubuk', { birlikte: async () => { for (const b of [0.5, 1, 1.5, 2]) if (l.length < 3 && !l.some(([q]) => q === b)) { s.koy(b); await this.sure(0.5); olc(); await this.sure(0.4); } } }), s = surgu({ ad: 'Çubuğun boyu', min: 0.5, max: 2, adim: 0.5, deger: 1, birim: 'm', basamak: 1, degisti: (b) => this.koy(this.m, b) }); let coz; const olc = () => { if (l.some(([q]) => q === s.deger)) return this.yanlis(a.v.ayni); l.push([s.deger, s.deger * EG]); l.sort((p, q) => p[0] - q[0]); this.o.ses.cal('olc'); a.geri(''); kutu.replaceChildren(tablo(['Boy', 'Gölge', 'Gölge ÷ boy'], l.map(([p, q]) => [`${sayi(p, 1)} m`, `${sayi(q, 2)} m`, sayi(q / p, 2)]))); if (l.length >= 3) coz(); };
      this.surukle(() => [{ nesne: this.cubuk, bas: () => this.poz('kullan'), birak: () => this.poz('dur'), tasi: (e) => { const q = this.duzlemde(e, [0, 0.5, CZ], [0, 0, 1]); if (q) this.koy(Math.max(2, Math.min(7, (q.x - KX) / O)), this.boy); } }]); a.alan.append(s.el, h('button', { type: 'button', sinif: 'ana', onclick: olc }, 'Gölgeyi ölç'), kutu); await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; this.dogru(a.v.tamam); await this.devam(); }
    await this.karar('neden'); this.koy(5, 2); const eg = this.etiket(`kulenin gölgesi ${H * EG} m`, this.x(H * EG * 0.8), 0.3, -0.75, 'kucuk'); await this.sayiSor('kule', benzerBoy(2, 2 * EG, H * EG), 'Kulenin boyu', 15); this.eK.yaz(`${H} m`); eg.gor = false;
    { // ayna yontemi: gozun boyu 1,2 m
      this.golgeler(false); this.bulut(true); this.c1.visible = true; this.eC.gor = this.eG.gor = false; this.ayna.visible = true; const v = this.v.adimlar.find((q) => q.id === 'ayna'), eA = this.etiket('', 0, 0, 0, 'b'), eS = this.etiket('', 0, 0, 0), goz = v.goz, S = v.sergio, a = this.adim('ayna', { birlikte: async () => { const k = s.deger; await this.anim(1.2, (t) => s.koy(k + (v.yanit - k) * t)); a.geri(v.aciklama); } }); this.sergio(this.x(S), 0, -Math.PI / 2, 'dur'); this.engeller.forEach((e) => { e.kapali = true; });
      const koy = (m) => { this.ayna.position.x = this.x(m); this.cizgi(this.c1, 0.05, [S, goz], [m, 0], [0, goz * m / (S - m)]); eA.tasi(this.x(m / 2), 0.05, 0.95); eA.yaz(`${sayi(m, 1)} m`); eS.tasi(this.x((m + S) / 2), 0.05, 1.3); eS.yaz(`${sayi(S - m, 1)} m`); }, s = surgu({ ad: 'Aynanın kuleye uzaklığı', min: 2, max: S - 0.5, adim: 0.5, deger: 5, birim: 'm', basamak: 1, degisti: koy }); let coz; koy(5); this.surukle(() => [{ nesne: this.ayna, tasi: (e) => { const q = this.duzlemde(e, [0, Y0, 0], [0, 1, 0]); if (q) s.koy((q.x - KX) / O); } }]); a.alan.append(this.bilgi(v.veri), s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => (s.deger === v.yanit ? coz() : this.yanlis(goz * s.deger / (S - s.deger) < H ? v.alcak : v.yuksek)) }, 'Aynadan bak')); await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; this.dogru(v.tamam); await this.devam(); eA.gor = eS.gor = false; this.engeller.forEach((e) => { e.kapali = false; });
    }
    this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.bulut(false); this.eC = this.eG = this.eK = null; this.engeller.forEach((e) => { e.kapali = false; }); this.ayna.visible = false; this.koy(5, 2); this.golgeler(false); this.cubuk.visible = true; }
  calisir() { this.cubuk.visible = true; }
}
