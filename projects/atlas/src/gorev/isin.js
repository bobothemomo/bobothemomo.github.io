// 6. sinif - Ayna Bahcesi: yansimada gelme ve yansima acisi, aynalarla isin yonlendirme.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, tablo, sayi } from '../arayuz/arayuz.js';
import { izle, RAD } from '../bilim/isik.js';

const Y = 0.75, B = (...a) => new THREE.BoxGeometry(...a);
export default class Isin extends Gorev {
  kur() {
    this.sekil(B(13, 0.2, 9.6), 0x7a5a8a, 0, 0.02, -0.5); this.sekil(B(12.5, 0.1, 9.1), 0x2c4a3f, 0, 0.12, -0.5);
    this.kay = new THREE.Group(); this.g.add(this.kay); this.sekil(new THREE.CylinderGeometry(0.34, 0.42, 0.5, 16), 0x2d3a4a, 0, 0.4, 0, { ust: this.kay }); const n = this.sekil(new THREE.CylinderGeometry(0.17, 0.22, 0.7, 16), 0xf08a24, 0.2, Y, 0, { ust: this.kay }); n.rotation.z = -Math.PI / 2;
    this.isM = new THREE.MeshBasicMaterial({ color: 0xffe25a }); this.isG = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.28, depthWrite: false }); this.parca = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), this.isM), g = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 8), this.isG); m.add(g); m.visible = false; this.g.add(m); return m; });
    this.ayna = []; this.kaya = []; this.kristal = this.model('kristal', 0, 0.15, 0, { olcek: 0.62 }); this.kristal.material = this.o.varlik.boya.clone(); this.kristal.material.emissive = new THREE.Color(0xffe066); this.kristal.material.emissiveIntensity = 0; this.kristal.visible = false; this.bayrak = [];
    for (let x = -6; x <= 6; x += 1.5) for (let z = -5; z <= 4; z += 1.5) this.engel(x, z, 0.9, 1); this.sahne({ kaynak: [-5.2, 2.2], yon: 0, aynalar: [{ x: 2.6, z: 2.2, a: 200 }, { x: 2.6, z: -3.2, a: 60 }], engeller: [{ x: -0.5, z: -0.6, r: 0.75 }], hedef: { x: -3.6, z: -3.4, r: 0.6 } });
  }
  aynaYap(m) {
    const g = new THREE.Group(); g.position.set(m.x, 0, m.z); this.g.add(g); this.sekil(new THREE.CylinderGeometry(0.42, 0.5, 0.24, 20), 0x5a6b7d, 0, 0.28, 0, { ust: g }); const d = new THREE.Group(); g.add(d);
    this.sekil(B(0.1, 1.0, 1.6), 0x22303c, -0.06, Y + 0.08, 0, { ust: d }); this.sekil(B(0.05, 0.9, 1.5), 0xd8f6ff, 0.01, Y + 0.08, 0, { ust: d, emissive: 0x7fd6ef, emissiveIntensity: 0.35 }); const nr = this.sekil(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), 0xffffff, 0.64, Y, 0, { ust: d, isikli: true }); nr.rotation.z = Math.PI / 2; const t = this.sekil(new THREE.SphereGeometry(0.17, 16, 12), 0xffffff, 1.3, Y, 0, { ust: d, emissive: 0x446677, emissiveIntensity: 0.4 });
    return { ...m, y: 0.75, g, d, t, don(a) { this.a = a * RAD; d.rotation.y = -this.a; } };
  }
  sahne({ kaynak, yon, aynalar, engeller = [], hedef }) {
    this.ayna.forEach((m) => this.at(m.g)); this.kaya.forEach((k) => this.at(k)); this.ayna = aynalar.map((m) => { const q = this.aynaYap(m); q.don(m.a); return q; }); this.kaya = engeller.map((e) => this.model('kaya1', e.x, 0.05, e.z, { olcek: e.r / 0.68, don: e.x * 3 }));
    Object.assign(this, { kn: kaynak, yn: yon * RAD, en: engeller, hd: hedef }); this.kay.position.set(kaynak[0], 0, kaynak[1]); this.kay.rotation.y = -this.yn; this.kristal.visible = !!hedef; if (hedef) this.kristal.position.set(hedef.x, 0.15, hedef.z); this.yak(8);
  }
  yak(enCok = 8) {
    this.enCok = enCok; const r = this.iz = izle(this.kn, this.yn, { aynalar: this.ayna, engeller: this.en, hedefler: this.hd ? [this.hd] : [], sinir: { x0: -6.1, x1: 6.1, z0: -4.9, z1: 3.9 } }, enCok);
    this.parca.forEach((m, i) => { m.visible = i < r.noktalar.length - 1; if (!m.visible) return; const [a, b] = [r.noktalar[i], r.noktalar[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); m.position.set((a[0] + b[0]) / 2, Y, (a[1] + b[1]) / 2); m.scale.y = l; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((b[0] - a[0]) / l, 0, (b[1] - a[1]) / l)); }); this.kristal.material.emissiveIntensity = r.hedef ? 0.85 : 0; return r;
  }
  tutamak(koy) { this.surukle(() => this.ayna.map((m, i) => ({ nesne: m.t, bas: () => this.poz('kullan'), birak: () => this.poz('dur'), tasi: (e) => { const q = this.duzlemde(e, [0, Y, 0], [0, 1, 0]); if (q) koy(i, Math.round(Math.atan2(q.z - m.z, q.x - m.x) / RAD)); } }))); }
  acilar(r) { // ilk aynadaki acilari sahnede goster
    const v = r.vurus[0], [k, m, s] = r.noktalar; if (!v) { this.e1.gor = this.e2.gor = false; return; } const n = [Math.cos(v.ayna.a), Math.sin(v.ayna.a)], u = (p, on) => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]), x = (p[0] - m[0]) / l, z = (p[1] - m[1]) / l, d = -x * n[1] + z * n[0], y = Math.abs(d) < 0.02 ? on : Math.sign(d); return [m[0] + x * 2.7 - n[1] * y * 1.5, Y, m[1] + z * 2.7 + n[0] * y * 1.5]; }; /* etiketler isinlarin dis yaninda: sayilar ust uste binmez */ this.e1.gor = this.e2.gor = true; this.e1.tasi(...u(k, 1)); this.e2.tasi(...u(s, -1)); this.e1.yaz(`gelme ${sayi(v.gelme)}°`); this.e2.yaz(`yansıma ${sayi(v.yansima)}°`);
  }
  async oyna() {
    this.sergio(6.9, -2.2, -1.5); this.kam([0, 12.6, 9.2], [0, 0, -0.35]); const m = { x: 0.4, z: -2.2, a: 90 }, ac = 40 * RAD, kn = [m.x - Math.sin(ac) * 6.4, m.z + Math.cos(ac) * 6.4]; this.sahne({ kaynak: kn, yon: -50, aynalar: [m] }); this.yak(0); this.ayna[0].t.visible = false;
    this.bayrak = [[0, 'A'], [40, 'B'], [70, 'C']].map(([d, ad]) => { const x = m.x + Math.sin(d * RAD) * 5.1, z = m.z + Math.cos(d * RAD) * 5.1, g = this.sekil(new THREE.CylinderGeometry(0.28, 0.34, 0.3, 16), 0xe4572e, x, 0.3, z); g.e = this.etiket(ad, x, 1.0, z, 'koyu'); return g; });
    await this.tahmin('tahmin'); this.o.ses.cal('buyu'); this.yak(1); await this.sure(1.1); this.bayrak.forEach((b) => { this.at(b); b.e.gor = false; });
    { // olcum
      const l = [], kutu = h('div', {}); this.ayna[0].t.visible = true; this.e1 = this.etiket('', 0, 0, 0, 'a'); this.e2 = this.etiket('', 0, 0, 0, 'b'); this.etiket('normal', m.x + 0.2, Y, m.z, 'kucuk').gor = false;
      const koy = (a) => { this.ayna[0].don(a); this.acilar(this.yak(1)); }, a = this.adim('olcum', { birlikte: async () => { for (const q of [110, 95, 78]) { if (l.length >= 3) break; s.koy(q); await this.sure(0.6); olc(); await this.sure(0.5); } } }), s = surgu({ ad: 'Aynayı döndür', min: 62, max: 124, deger: 90, birim: '°', degisti: koy }); let coz;
      const olc = () => { const v = this.iz.vurus[0], g = Math.round(v.gelme); if (l.some(([x]) => Math.abs(x - g) < 8)) { a.geri('Bu açıya çok yakın bir ölçüm zaten var. Aynayı biraz daha döndür.', 'uyari'); return; } l.push([g, Math.round(v.yansima)]); this.o.ses.cal('olc'); a.geri(''); kutu.replaceChildren(tablo(['Gelme açısı', 'Yansıma açısı'], l.map(([x, y]) => [`${x}°`, `${y}°`]))); this.defter = kutu.lastChild; if (l.length >= 3) coz?.(); };
      a.alan.append(s.el, h('button', { type: 'button', sinif: 'ana', onclick: () => olc() }, 'Açıları kaydet'), kutu); koy(90); this.tutamak((_, d) => s.koy(d)); await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; a.alan.querySelector('.ana').disabled = true; this.dogru((this.sonuc.tahmin ? 'Tahminin tutmuştu. ' : '') + 'Üç ölçüm tamam. İki sütunu karşılaştır.'); await this.devam();
    }
    await this.karar('cikarim', this.defter); this.e1.gor = this.e2.gor = false; for (const id of ['bulmaca1', 'bulmaca2']) await this.bulmaca(id); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(1.2);
  }
  async bulmaca(id) {
    const v = this.v.adimlar.find((q) => q.id === id); this.sahne(v); const { aciortay } = await import('../bilim/isik.js'), n = [v.kaynak, ...v.aynalar.map((m) => [m.x, m.z]), [v.hedef.x, v.hedef.z]];
    const a = this.adim(id, { birlikte: async () => { for (let i = 0; i < s.length; i++) { const b = s[i].deger, k = ((Math.round(aciortay(n[i], n[i + 1], n[i + 2]) / RAD) % 360) + 360) % 360; await this.anim(0.9, (t) => s[i].koy(b + (k - b) * t)); a.geri(`${i + 1}. ayna: normal, gelen ışın ile gideceği yönün tam ortasında duruyor.`); await this.sure(0.7); } } }); let coz;
    const s = this.ayna.map((m, i) => surgu({ ad: `${i + 1}. ayna`, min: 0, max: 359, deger: v.aynalar[i].a, birim: '°', degisti: (d) => { m.don(d); if (this.yak(8).hedef && !this.kilitli) coz?.(); } })); this.ayna.forEach((m, i) => this.etiket(String(i + 1), m.x, 1.75, m.z, 'koyu')); a.alan.append(...s.map((q) => q.el)); this.tutamak((i, d) => s[i].koy(((d % 360) + 360) % 360));
    const dur = this.kare(() => { if (!this.kilitli && this.iz.hedef) coz?.(); }); await this.bekle((c) => { coz = c; }); dur(); this.o.girdi.yakalayici = null; s.forEach((q) => q.kilit(true)); this.o.ses.cal('topla'); this.dogru(a.v.tamam); await this.devam(id === 'bulmaca1' ? 'Sıradaki kristal' : 'Görevi bitir'); this.et.splice(0).forEach((e) => e.sil()); this.e1 = this.etiket('', 0, 0, 0, 'a'); this.e2 = this.etiket('', 0, 0, 0, 'b'); this.e1.gor = this.e2.gor = false;
  }
  temizle() { super.temizle(); this.bayrak.forEach((b) => this.at(b)); this.bayrak = []; }
  calisir() { const q = this.v.adimlar.find((x) => x.id === 'bulmaca1'); import('../bilim/isik.js').then(({ aciortay }) => { const n = [q.kaynak, ...q.aynalar.map((m) => [m.x, m.z]), [q.hedef.x, q.hedef.z]]; this.sahne({ ...q, aynalar: q.aynalar.map((m, i) => ({ ...m, a: aciortay(n[i], n[i + 1], n[i + 2]) / RAD })) }); }); }
}
