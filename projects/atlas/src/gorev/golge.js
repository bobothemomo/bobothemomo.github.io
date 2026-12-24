// 5. sinif - Golge Kapisi. Sahne olcegi: 1 birim = 20 cm. Isildak ve perde sabit, yalniz cisim hareket eder.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, tablo, sayi } from '../arayuz/arayuz.js';
import { golgeBoyu, cisimUzakligi } from '../bilim/golge.js';

const D = 200, CISIM = 20, OL = 1 / 20, X0 = -5, Y = 2.35;
export default class Golge extends Gorev {
  kur() {
    const { sekil } = this, B = (...a) => new THREE.BoxGeometry(...a);
    this.sekil(B(10.6, 0.16, 0.5), 0x2d3a4a, 0, 0.42, 0); for (const x of [-4.6, 0, 4.4]) this.sekil(B(0.18, 0.4, 0.9), 0x2d3a4a, x, 0.2, 0); this.sekil(B(9.4, 0.05, 0.12), 0xf2c14e, 0, 0.52, 0);
    this.sekil(new THREE.CylinderGeometry(0.42, 0.55, 1.05, 18), 0x5a6b7d, X0 - 0.35, 0.52, 0); this.model('isildak', X0 - 0.45, 1.05, 0, { don: Math.PI / 2 });
    this.ampul = this.sekil(new THREE.SphereGeometry(0.1, 12, 8), 0xfff3b8, X0, Y, 0, { isikli: true });
    // perde: iki kanatli kapi
    this.kanatlar = [-1, 1].map((k) => { const m = this.sekil(B(0.16, 4.7, 2.4), 0xfff8e6, 5.08, 2.45, 1.2 * k, { emissive: 0xfff2cc, emissiveIntensity: 0.25 }); m.receiveShadow = false; return m; });
    for (const k of [-1, 1]) { this.sekil(B(0.6, 5.3, 0.45), 0x7a5a8a, 5.1, 2.65, 2.65 * k); this.sekil(new THREE.SphereGeometry(0.28, 14, 10), 0xf2c14e, 5.1, 5.5, 2.65 * k); } this.sekil(B(0.6, 0.45, 5.7), 0x7a5a8a, 5.1, 5.05, 0);
    this.ic = this.model('kristal', 6.5, 0, 0, { olcek: 1.5 }); this.ic.material = this.o.varlik.boya.clone(); this.ic.material.emissive = new THREE.Color(0xffd35a); this.ic.material.emissiveIntensity = 0.1;
    this.huzme = this.sekil(new THREE.CylinderGeometry(0.5, 0.9, 22, 18, 1, true), 0xffe08a, 6.5, 11, 0, { isikli: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    this.araba = new THREE.Group(); this.g.add(this.araba); this.sekil(B(0.7, 0.22, 0.6), 0xe4572e, 0, 0.66, 0, { ust: this.araba }); this.sekil(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), 0x2d3a4a, 0, 1.4, 0, { ust: this.araba });
    this.cisim = { kare: this.sekil(B(0.07, 1, 1), 0x1f6f78, 0, Y, 0, { ust: this.araba }), daire: this.sekil(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 32), 0x1f6f78, 0, Y, 0, { ust: this.araba }) }; this.cisim.daire.rotation.z = Math.PI / 2;
    const gm = { isikli: true, transparent: true, opacity: 0.82, depthWrite: false }; this.golge = { kare: this.sekil(new THREE.PlaneGeometry(1, 1), 0x2a2140, 4.985, Y, 0, gm), daire: this.sekil(new THREE.CircleGeometry(0.5, 40), 0x2a2140, 4.985, Y, 0, gm) };
    this.cerceve = { kare: new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 1)), new THREE.LineBasicMaterial({ color: 0xe4572e })), daire: new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: 0xe4572e })) };
    const kal = new THREE.Group(); for (const [w, q, y, z] of [[1, 0.05, 0.5, 0], [1, 0.05, -0.5, 0], [0.05, 1, 0, 0.5], [0.05, 1, 0, -0.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, q), new THREE.MeshBasicMaterial({ color: 0xe4572e })); m.position.set(z, y, 0); kal.add(m); } this.cerceve.kare = kal;
    for (const s of [...Object.values(this.golge), ...Object.values(this.cerceve)]) { s.rotation.y = -Math.PI / 2; if (!s.parent) this.g.add(s); } for (const c of Object.values(this.cerceve)) { c.position.set(4.96, Y, 0); c.visible = false; }
    this.isinlar = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)), new THREE.LineBasicMaterial({ color: 0xffc531, transparent: true, opacity: 0.75 })); this.isinlar.frustumCulled = false; this.g.add(this.isinlar);
    this.tur = 'kare'; this.koy(120); this.engel(5.1, 2.6, 0.6); this.engel(5.1, -2.6, 0.6); this.engel(5.1, 0, 1.4); this.engel(5.1, 1.4, 1); this.engel(5.1, -1.4, 1); for (let x = -5; x < 5; x += 1.1) this.engel(x, 0, 0.6, 1);
  }
  koy(d) {
    this.d = d; const s = golgeBoyu(CISIM, d, D) * OL, x = X0 + d * OL; this.araba.position.x = x; for (const k of ['kare', 'daire']) { this.cisim[k].visible = this.golge[k].visible = k === this.tur; this.golge[k].scale.setScalar(s); }
    const p = this.isinlar.geometry.attributes.position, u = this.tur === 'kare' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]; u.forEach(([a, b], i) => { p.setXYZ(i * 2, X0, Y, 0); p.setXYZ(i * 2 + 1, 4.97, Y + a * s / 2, b * s / 2); }); p.needsUpdate = true;
    if (this.eG) { this.eG.tasi(4.9, Y + s / 2 + 0.35, 0); this.eG.yaz(`Gölge ${sayi(golgeBoyu(CISIM, d, D))} cm`); this.eD.tasi((X0 + x) / 2, 0.05, 0.9); this.eD.yaz(`${sayi(d)} cm`); this.o.oyuncu.p.x = this.i.x + x - 0.2; }
  }
  tutamak(degisti) { this.surukle(() => [{ nesne: this.cisim[this.tur], bas: () => this.poz('kullan'), birak: () => this.poz('dur'), tasi: (e) => { const q = this.duzlemde(e, [0, Y, 0], [0, 0, 1]); if (q) degisti((q.x - X0) / OL); } }]); }
  async oyna() {
    this.tur = 'kare'; this.eG = this.etiket('', 0, 0, 0, 'koyu'); this.eD = this.etiket('', 0, 0, 0); this.etiket('Işıldak', X0 - 0.4, 3.25, 0, 'kucuk'); this.eP = this.etiket('Perde (sabit)', 5.1, 5.75, 0, 'kucuk'); this.isinlar.visible = true;
    this.kapi(0); this.koy(120); this.sergio(1, -1.5, 0); this.kam([-3.1, 4.9, 13.2], [0.1, 2.1, 0]);
    await this.tahmin('tahmin');
    { // olcum
      const a = this.adim('olcum', { birlikte: async () => { for (const d of [60, 100, 160]) if (!olcum.some((o) => Math.abs(o[0] - d) < 10)) { s.koy(d); await this.sure(0.5); olc(); await this.sure(0.6); } } }), olcum = [], kutu = h('div', {}), ol = h('button', { type: 'button', sinif: 'ana', onclick: () => olc() }, 'Ölç ve kaydet'), s = surgu({ ad: 'Işıldak ile cisim arası', min: 50, max: 180, adim: 1, deger: 120, birim: 'cm', degisti: (d) => this.koy(d) }); a.alan.append(s.el, ol, kutu); this.tutamak((d) => s.koy(d));
      let bitti; const olc = () => {
        if (olcum.some((o) => Math.abs(o[0] - this.d) < 10)) { a.geri('Buraya çok yakın bir yerde ölçtün. Cismi biraz daha uzağa taşı.', 'uyari'); return; }
        olcum.push([this.d, Math.round(golgeBoyu(CISIM, this.d, D))]); olcum.sort((x, y) => x[0] - y[0]); this.o.ses.cal('olc'); this.o.oyuncu.k.tepki('incele', 0.7); a.geri('');
        kutu.replaceChildren(h('div', { sinif: 'cubuklar', role: 'img', 'aria-label': 'Uzaklığa göre gölge boyu' }, olcum.map(([d, g]) => h('div', {}, h('b', { style: `height:${g * 1.15}px` }, `${g}`), h('span', {}, `${d} cm`)))), tablo(['Işıldağa uzaklık', 'Gölge boyu'], olcum.map(([d, g]) => [`${d} cm`, `${g} cm`]))); this.defter = kutu.lastChild; if (olcum.length >= 3) bitti?.();
      };
      await this.bekle((c) => { bitti = c; }); ol.disabled = true; const t = this.sonuc.tahmin; this.dogru(t ? 'Üç ölçüm tamam. Tahminin de ölçümlerle uyuştu.' : 'Üç ölçüm tamam. Tahminin ölçümlerle uyuşmadı, şimdi neden olduğuna bakalım.'); await this.devam();
    }
    await this.karar('cikarim', this.defter);
    for (const id of ['kare', 'daire']) {
      this.tur = id; const hedef = this.v.adimlar.find((q) => q.id === id).hedef, dD = cisimUzakligi(CISIM, hedef, D), c = this.cerceve[id]; c.visible = true; c.scale.setScalar(hedef * OL); this.koy(id === 'kare' ? 150 : 60);
      const a = this.adim(id, { birlikte: async () => { const b = this.d; await this.anim(1.6, (k) => s.koy(b + (dD - b) * k)); a.geri(`Birlikte ayarladık: cisim ${sayi(dD)} cm uzaktayken gölge ${hedef} cm oluyor.`, 'bilgi'); } }), s = surgu({ ad: 'Işıldak ile cisim arası', min: 50, max: 180, adim: 1, deger: this.d, birim: 'cm', degisti: (d) => this.koy(d) }); let coz;
      a.alan.append(s.el, this.bilgi('Hedef gölge: ', h('b', {}, `${hedef} cm`)), h('button', { type: 'button', sinif: 'ana', onclick: () => { const g = golgeBoyu(CISIM, this.d, D), f = g - hedef; if (Math.abs(f) <= 1.2) coz(); else this.yanlis(f > 0 ? a.v.buyuk : a.v.kucuk); } }, 'Kilidi dene')); this.tutamak((d) => s.koy(d));
      await this.bekle((q) => { coz = q; }); this.o.girdi.yakalayici = null; s.kilit(true); this.o.ses.cal('mekanik'); for (const m of c.children.length ? c.children : [c]) m.material.color.setHex(0x3f9142); this.dogru(a.v.tamam); await this.devam(id === 'daire' ? 'Kapıyı aç' : 'Sıradaki kilit'); c.visible = false; for (const m of c.children.length ? c.children : [c]) m.material.color.setHex(0xe4572e);
    }
    this.eG.gor = this.eD.gor = this.eP.gor = false; this.isinlar.visible = false; this.golge.daire.visible = false; this.kam([-6.5, 4.2, 8.2], [4.6, 2.6, 0], 1.4); this.o.oyuncu.k.tepki('kutla', 4); this.o.ses.cal('mekanik'); await this.anim(2.2, (k) => this.kapi(k)); await this.sure(1.2);
  }
  temizle() { super.temizle(); this.eG = this.eD = null; for (const c of Object.values(this.cerceve)) c.visible = false; }
  kapi(k) { this.kanatlar.forEach((m, i) => { m.position.z = (i ? 1 : -1) * (1.2 + 2.3 * k); m.scale.z = 1 - 0.55 * k; }); this.ic.material.emissiveIntensity = 0.1 + 0.7 * k; this.huzme.material.opacity = 0.2 * k; }
  calisir() { this.kapi(1); this.isinlar.visible = false; for (const s of Object.values(this.golge)) s.visible = false; }
}
