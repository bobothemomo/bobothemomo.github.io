// 8. sinif Fen - Kumda Iz: kati basincini etkileyen degiskenler. Kontrollu deney, sonra kum aracini tasarla.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, tablo, ikiliAyar, sayi } from '../arayuz/arayuz.js';
import { YUZ, batma, aracBatma, SINIR } from '../bilim/basinc.js';

const X = [-2.7, 2.7], KY = 1.3, CM = 0.17, ON = 1.15, B = (...a) => new THREE.BoxGeometry(...a), AD = { genis: 'geniş', yan: 'orta', dik: 'dar' };
export default class Basinc extends Gorev {
  kur() {
    this.deneyG = new THREE.Group(); this.yolG = new THREE.Group(); this.g.add(this.deneyG, this.yolG);
    this.blok = X.map((x) => { this.sekil(B(4.4, 0.16, 2.6), 0x7a5a8a, x, 0.08, 0, { ust: this.deneyG }); this.sekil(B(4.1, KY - 0.16, 2.3), 0xe3c07a, x, KY / 2 + 0.08, 0, { ust: this.deneyG }); const g = new THREE.Group(); this.deneyG.add(g); const t = this.sekil(B(1, 1, 1), 0xc65a3a, 0, 0, 0, { ust: g }), k = [0, 1].map(() => this.sekil(new THREE.CylinderGeometry(0.3, 0.3, 0.26, 20), 0x4a5a6a, 0, 0, 0, { ust: g })), iz = this.sekil(B(1, 0.05, 1), 0xb8924e, 0, 0, 0, { ust: this.deneyG }); return { g, t, k, iz, x, d: 0 }; });
    // arac parkuru
    this.sekil(B(13, 0.2, 3.4), 0xd9b46c, 0, 0.1, 0, { ust: this.yolG }); this.sekil(B(3.6, 0.22, 3.42), 0xf0d595, 0.6, 0.1, 0, { ust: this.yolG }); this.arac = new THREE.Group(); this.yolG.add(this.arac); const m = this.model('arac', 0, 0.08, 0, { ust: this.arac, don: Math.PI / 2, olcek: 1.15 }); m.position.y = 0.12; this.palet = [-1, 1].map((s) => this.sekil(B(2.2, 0.26, 1), 0x2d3a4a, 0, 0.14, s, { ust: this.arac })); this.sandik = [0, 1, 2, 3].map((i) => this.sekil(B(0.5, 0.42, 0.5), 0xb57d4a, -0.55 + (i % 2) * 0.55 - 0.1, 1.2 + Math.floor(i / 2) * 0.44, 0, { ust: this.arac }));
    this.kapi = [-1, 1].map((s) => this.sekil(new THREE.CylinderGeometry(0.11, 0.14, 1.7, 12), 0xe4572e, -2.6, 1.0, s * 1.25, { ust: this.yolG })); this.iz = [-1, 1].map((s) => this.sekil(B(1, 0.02, 1), 0xb8924e, 0, 0.215, s, { ust: this.yolG, golge: false })); for (let x = -5; x <= 5; x += 1.6) this.engel(x, 0, 1.3, 2); this.yolG.visible = false; this.koy(0, { agir: 1, yuzey: 'genis' }, 0); this.koy(1, { agir: 3, yuzey: 'dik' }, 0); this.ayarla(1, 2);
  }
  // d: kac cm batti
  koy(i, q, d) { const b = this.blok[i], [en, de, bo] = YUZ[q.yuzey]; b.t.scale.set(en, bo, de); b.t.position.y = bo / 2; b.k.forEach((k, j) => { k.visible = q.agir > j + 1; k.position.set(0, bo + 0.13 + j * 0.27, 0); }); b.g.position.set(b.x, KY + 0.02 - d * CM, ON + 0.03 - de / 2); b.iz.visible = d > 0.05; b.iz.scale.set(en + 0.3, 1, de + 0.2); b.iz.position.set(b.x, KY + 0.005, ON - de / 2 - 0.1); b.d = d; }
  ayarla(yuk, palet) { this.yuk = yuk; this.w = palet; this.sandik.forEach((s, i) => { s.visible = i < yuk; }); this.palet.forEach((p, i) => { const s = i ? 1 : -1, w = palet * 0.16; p.scale.z = w; p.position.z = s * (0.5 + w / 2); }); }
  sur(x, batik) { this.arac.position.set(x, 0.2 - batik * 0.12, 0); this.iz.forEach((m, i) => { const l = x + 5.2; m.visible = l > 0.3; m.scale.set(Math.max(0.01, l), 1, this.w * 0.16); m.position.x = -5.2 + l / 2; m.position.z = (i ? 1 : -1) * (0.5 + this.w * 0.08); }); }
  async deney(id, soru) {
    const ad = ['A kabı', 'B kabı'], ay = [{ agir: 1, yuzey: 'genis' }, { agir: 1, yuzey: 'genis' }]; let coz, mesgul = false; const et = X.map((x) => this.etiket('', x, 3.95, 0, 'koyu')), goster = () => ay.forEach((q, i) => { this.koy(i, q, 0); et[i].yaz(ad[i]); });
    const ek = ikiliAyar(ad, [['agir', 'Ağırlık', [[1, '10 N'], [2, '20 N'], [3, '30 N']]], ['yuzey', 'Kuma değen yüzey', [['genis', 'Geniş'], ['yan', 'Orta'], ['dik', 'Dar']]]], ay, () => { this.o.ses.cal('sec'); goster(); }, () => mesgul);
    const d = h('button', { type: 'button', sinif: 'ana', onclick: async () => {
      mesgul = true; d.disabled = true; a.geri(''); goster(); const s = ay.map((q) => batma(q.agir, q.yuzey)); this.o.ses.cal('mekanik'); await this.anim(this.o.kayit.ayar.sakin ? 0.3 : 1.2, (t) => ay.forEach((q, i) => this.koy(i, q, s[i] * t))); ay.forEach((q, i) => { et[i].yaz(`${ad[i]}: ${sayi(s[i], 1)} cm battı`); this.kayit.push([`${q.agir * 10} N`, AD[q.yuzey], `${sayi(s[i], 1)} cm`]); }); mesgul = false; d.disabled = false;
      const [p, q] = ay, fark = ['agir', 'yuzey'].filter((k) => p[k] !== q[k]); if (!fark.length) return this.yanlis(a.v.ayni); if (fark.length === 2) return this.yanlis(a.v.ikisi); if (fark[0] !== soru) return this.yanlis(a.v.baska); this.sonDeney.push(...this.kayit.slice(-2)); coz(); } }, 'Kuma bırak');
    const a = this.adim(id, { birlikte: async () => { Object.assign(ay[0], { agir: 1, yuzey: 'genis' }); Object.assign(ay[1], soru === 'agir' ? { agir: 3, yuzey: 'genis' } : { agir: 1, yuzey: 'dik' }); ek.ciz(); goster(); a.geri(a.v.aciklama); } }); a.alan.append(ek.el, d); goster(); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); et.forEach((e) => { e.gor = false; });
  }
  async oyna() { this.ek = () => this.esle('gunluk');
    this.kayit = []; this.sonDeney = []; this.deneyG.visible = true; this.yolG.visible = false; this.sergio(5.9, 1.4, -1.2); this.kam([0, 4.6, 10.2], [0, 1.6, 0]); this.koy(0, { agir: 1, yuzey: 'genis' }, 0); this.koy(1, { agir: 1, yuzey: 'dik' }, 0); await this.tahmin('tahmin'); await this.deney('agirlik', 'agir'); await this.deney('yuzey', 'yuzey'); const g = new Set(), l = this.sonDeney.filter((s) => !g.has(s.join()) && g.add(s.join())); await this.karar('cikarim', tablo(['Ağırlık', 'Değen yüzey', 'Batma'], l));
    { this.deneyG.visible = false; this.yolG.visible = true; this.sergio(5.6, 2.3, -1.9); this.kam([0, 5.6, 10.4], [0, 0.6, 0]); this.etiket('Kapı: palet en çok 4', -2.6, 2.3, -1.2, 'uyari'); this.etiket('Yumuşak kum', 0.6, 0.1, 2.2, 'kucuk'); this.sur(-5.2, 0); const kur = () => { this.ayarla(sy.deger, sp.deger); this.sur(-5.2, 0); say.textContent = `4 sandık için ${Math.ceil(4 / sy.deger)} sefer gerekir.`; }; let coz;
      const a = this.adim('arac', { birlikte: async () => { sp.koy(4); sy.koy(2); a.geri(a.v.aciklama); } }), say = this.bilgi(), sp = surgu({ ad: 'Palet genişliği', min: 1, max: 6, deger: 2, degisti: () => kur() }), sy = surgu({ ad: 'Bir seferdeki sandık', min: 1, max: 4, deger: 4, degisti: () => kur() }), b = h('button', { type: 'button', sinif: 'ana', onclick: async () => {
        b.disabled = true; [sp, sy].forEach((s) => s.kilit(true)); a.geri(''); const w = sp.deger, y = sy.deger, bt = aracBatma(y, w), git = (p, q, s) => this.anim(s, (_, t) => { const x = p + (q - p) * t, k = Math.max(0, Math.min(1, (x + 1.4) / 0.8)) * (1 - Math.max(0, Math.min(1, (x - 2.2) / 0.8))); this.sur(x, bt * k); }); this.o.ses.cal('kayma'); await git(-5.2, -3.9, 0.7); let m = null;
        if (w > 4) m = a.v.kapi; else if (bt > SINIR + 1e-9) { await git(-3.9, 0.3, 1.6); m = a.v.saplandi.replace('{x}', sayi(bt, 1)); } else { await git(-3.9, 3.9, 2.4); if (y < 2) m = a.v.cokSefer; } b.disabled = false; [sp, sy].forEach((s) => s.kilit(false)); if (m) { this.yanlis(m); await this.sure(0.5); if (!this.bekliyor) this.sur(-5.2, 0); } else coz(); } }, 'Aracı gönder');
      a.alan.append(sp.el, sy.el, say, b); kur(); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); }
    this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  temizle() { super.temizle(); this.deneyG.visible = true; this.yolG.visible = false; this.calisir(); }
  calisir() { const a = { agir: 1, yuzey: 'genis' }, b = { agir: 1, yuzey: 'dik' }; this.koy(0, a, batma(1, 'genis')); this.koy(1, b, batma(1, 'dik')); }
}
