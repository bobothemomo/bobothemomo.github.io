// 7. sinif Matematik - Mozaik Ustasi: dikey, yatay ve egik dogruya gore yansima. Kareler sayilir, koordinat kullanilmaz.
import * as THREE from 'three';
import { Gorev, kalinCizgi } from './temel.js';
import { Izgara } from './izgara.js';
import { h, surgu } from '../arayuz/arayuz.js';
import { yansit } from '../bilim/matematik.js';

const NX = 12, NY = 8, k = (p) => p.join(), ASIL = 0x2b86a5, KOYULAN = 0xffb81f, YANLIS = 0xe4572e;
export default class Mozaik extends Gorev {
  kur() {
    this.iz = new Izgara(this, { nx: NX, ny: NY, k: 0.8, zemin: 0xf4eedd, cizgi: 0x8a7f9c, cerceve: 0x3a3170, z: 3.1 }); const geo = new THREE.BoxGeometry(0.72, 0.14, 0.72); this.tas = new Map(); for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: ASIL })); m.position.copy(this.iz.n(x + 0.5, y + 0.5, 0.33)); m.castShadow = m.receiveShadow = true; m.visible = false; this.g.add(m); this.tas.set(k([x, y]), m); }
    this.dogruCizgi = kalinCizgi(0xe4572e, 0.05, 1); this.g.add(this.dogruCizgi); this.imlec = this.sekil(new THREE.TorusGeometry(0.46, 0.045, 4, 4), 0x17323b, 0, 0.45, 0, { isikli: true }); this.imlec.rotation.set(-Math.PI / 2, 0, Math.PI / 4); this.imlec.visible = false; this.baglar = new THREE.Group(); this.g.add(this.baglar); this.sus(); for (let x = -4.4; x <= 4.5; x += 1.7) for (let z = -3; z <= 3; z += 1.5) this.engel(x, z, 1, 0.6);
  }
  sil3() { for (const m of this.tas.values()) m.visible = false; this.baglar.clear(); }
  koy(p, renk) { const m = this.tas.get(k(p)); m.visible = renk !== null; if (renk !== null) m.material.color.set(renk); }
  eksen({ tur, c }) { const n = (x, y) => this.iz.n(x, y, 0.46); this.dogruCizgi.visible = true; this.dogruCizgi.ayarla(...(tur === 'dikey' ? [n(c, -0.3), n(c, NY + 0.3)] : tur === 'yatay' ? [n(-0.3, c), n(NX + 0.3, c)] : [n(c, 0), n(Math.min(NX, NY + c), Math.min(NY, NX - c))])); }
  sus() { this.sil3(); const e = { tur: 'dikey', c: 6 }; for (const p of [[2, 1], [3, 1], [4, 2], [5, 3], [3, 3], [4, 4], [2, 5], [3, 6], [5, 5]]) { this.koy(p, ASIL); this.koy(yansit(p, e), KOYULAN); } this.eksen(e); }
  bag() { for (const p of this.sekilAsil) { const q = yansit(p, this.e), b = kalinCizgi(0x17323b, 0.018, 1); b.ayarla(this.iz.n(p[0] + 0.5, p[1] + 0.5, 0.47), this.iz.n(q[0] + 0.5, q[1] + 0.5, 0.47)); this.baglar.add(b); } }
  async yansitAdim(id) {
    const v = this.v.adimlar.find((q) => q.id === id), asil = new Set(v.sekil.map(k)), hedef = new Set(v.sekil.map((p) => k(yansit(p, v.eksen)))), konan = new Set(); this.sil3(); this.e = v.eksen; this.sekilAsil = v.sekil; v.sekil.forEach((p) => this.koy(p, ASIL)); this.eksen(v.eksen); let im = [NX / 2, 3], kilit = false, coz;
    const degistir = (p) => { const c = k(p); if (kilit || asil.has(c) || p.some((q) => q < 0) || p[0] >= NX || p[1] >= NY) return; for (const q of konan) this.koy(q.split(',').map(Number), KOYULAN); konan.has(c) ? konan.delete(c) : konan.add(c); this.koy(p, konan.has(c) ? KOYULAN : null); this.o.ses.cal('tik'); say.textContent = `Koyduğun taş: ${konan.size} / ${hedef.size}`; a.geri(''); }, imKoy = () => { this.imlec.visible = true; this.imlec.position.copy(this.iz.n(im[0] + 0.5, im[1] + 0.5, 0.47)); };
    const a = this.adim(id, { birlikte: async () => { for (const c of [...konan]) if (!hedef.has(c)) degistir(c.split(',').map(Number)); for (const c of hedef) if (!konan.has(c)) { degistir(c.split(',').map(Number)); await this.sure(0.25); } a.geri(v.aciklama); } }), say = this.bilgi(`Koyduğun taş: 0 / ${hedef.size}`), ok = (s, ad, x, y) => h('button', { type: 'button', 'aria-label': 'İmleç ' + ad, onclick: () => { im = [Math.min(NX - 1, Math.max(0, im[0] + x)), Math.min(NY - 1, Math.max(0, im[1] + y))]; imKoy(); } }, s);
    this.o.girdi.yakalayici = { bas: (e) => { if (this.kilitli) return false; const q = this.iz.olaydan(e); if (!q || q[0] < 0 || q[1] < 0 || q[0] >= NX || q[1] >= NY) return false; this.poz('kullan'); degistir(q.map(Math.floor)); return true; }, birak: () => this.poz('dur') };
    a.alan.append(say, h('div', { sinif: 'yonler' }, ok('←', 'sola', -1, 0), ok('↑', 'yukarı', 0, 1), ok('↓', 'aşağı', 0, -1), ok('→', 'sağa', 1, 0)), h('div', { sinif: 'grup' }, h('button', { type: 'button', onclick: () => { imKoy(); degistir(im); } }, 'Taş koy / kaldır')), h('button', { type: 'button', sinif: 'ana', onclick: () => { const kotu = [...konan].filter((c) => !hedef.has(c)); if (!kotu.length && konan.size === hedef.size) return coz(); kotu.forEach((c) => this.koy(c.split(',').map(Number), YANLIS)); this.yanlis(kotu.length ? v.yanlisYer : v.eksik); } }, 'Denetle'));
    await this.bekle((c) => { coz = c; }); kilit = true; this.o.girdi.yakalayici = null; this.imlec.visible = false; this.poz('dur'); this.bag(); this.dogru(v.tamam); await this.devam();
  }
  async oyna() {
    this.sergio(5.7, 1.2, -1.5); this.kam([0, 9.8, 8.4], [0, 0, 0]); await this.yansitAdim('dikey'); await this.yansitAdim('yatay'); await this.karar('cikarim'); await this.yansitAdim('egik');
    { const v = this.v.adimlar.find((q) => q.id === 'gizli'), S = new Set(v.sekil.map(k)); this.sil3(); v.sekil.forEach((p) => this.koy(p, ASIL)); let tur = 'dikey', coz; const ciz = () => { v.sekil.forEach((p) => this.koy(p, ASIL)); this.eksen({ tur, c: s.deger }); }, a = this.adim('gizli', { birlikte: async () => { sec(v.eksen.tur); s.koy(v.eksen.c); a.geri(v.aciklama); } }), s = surgu({ ad: 'Doğrunun yeri', min: 1, max: NX - 1, deger: 3, degisti: (d) => (tur === 'yatay' && d > NY - 1 ? s.koy(NY - 1) : ciz()) }), g = h('div', { sinif: 'grup' }), sec = (t) => { tur = t; g.replaceChildren(...[['dikey', 'Dikey'], ['yatay', 'Yatay']].map(([q, ad]) => h('button', { type: 'button', 'aria-pressed': String(q === t), onclick: () => { this.o.ses.cal('sec'); sec(q); } }, ad))); s.koy(s.deger); }; sec('dikey');
      a.alan.append(g, s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => { const e = { tur, c: s.deger }, kotu = v.sekil.filter((p) => !S.has(k(yansit(p, e)))); if (!kotu.length) return coz(); kotu.forEach((p) => this.koy(p, YANLIS)); this.yanlis(v.uymadi.replace('{n}', kotu.length)); } }, 'Bu doğruda katla')); await this.bekle((c) => { coz = c; }); this.dogru(v.tamam); await this.devam('Görevi bitir'); }
    this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.imlec.visible = false; this.sus(); }
  calisir() { this.sus(); }
}
