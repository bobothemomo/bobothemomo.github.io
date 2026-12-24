// 7. sinif - Hizli Salamura: hipotez kur, kontrollu deney yap, enerji butcesiyle en iyi kosulu sec.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, secenekler, grafik, sayi } from '../arayuz/arayuz.js';
import { adim as ilerle, farklar } from '../bilim/cozunme.js';

const ISI = ['Soğuk', 'Ilık', 'Sıcak'], DER = [10, 30, 50], TANE = ['İri', 'Toz'], KAR = ['Yok', 'Var'], HIZ = 9, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
export default class Cozunme extends Gorev {
  kur() {
    this.sekil(new THREE.BoxGeometry(7.6, 0.18, 2.6), 0xe9eef3, 0, 1.0, 0); for (const x of [-3.4, 3.4]) this.sekil(new THREE.BoxGeometry(0.3, 0.95, 2.2), 0x4a5688, x, 0.48, 0);
    this.kap = [-1.75, 1.75].map((x) => {
      const g = new THREE.Group(); g.position.set(x, 1.1, 0); this.g.add(g); const oc = this.sekil(new THREE.CylinderGeometry(1.02, 1.12, 0.22, 28), 0x2d3a4a, 0, 0.11, 0, { ust: g }), hal = this.sekil(new THREE.TorusGeometry(0.62, 0.07, 10, 32), 0x55413a, 0, 0.24, 0, { ust: g, emissive: 0xff5a1a, emissiveIntensity: 0 }); hal.rotation.x = Math.PI / 2;
      const su = this.sekil(new THREE.CylinderGeometry(0.8, 0.8, 1.55, 30), 0x2f9fd0, 0, 1.12, 0, { ust: g, transparent: true, opacity: 0.58, depthWrite: false }), b = this.model('beher', 0, 0.32, 0, { ust: g, olcek: 2.12 }); b.material = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }); b.renderOrder = 3; su.renderOrder = 2;
      const kol = new THREE.Group(); kol.position.y = 1.3; g.add(kol); this.sekil(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), 0xf2f6fa, 0.25, 0.3, 0, { ust: kol }).rotation.z = -0.16; kol.visible = false;
      const tuz = [22, 170].map((n) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x777777 }), n); m.frustumCulled = false; m.renderOrder = 1; g.add(m); m.v = Array.from({ length: n }, () => [Math.random() * 6.283, Math.sqrt(Math.random()) * 0.66, Math.random(), Math.random() * 6]); return m; });
      return { g, hal, su, kol, tuz, d: { isi: 0, tane: 0, karistir: 0 }, m: 1, t: 0, don: 0 };
    }); this.kap.forEach((k) => this.yaz(k)); for (let x = -3.6; x <= 3.6; x += 1.2) this.engel(x, 0, 1.2);
  }
  yaz(k) {
    const { d, m } = k, n = k.tuz[d.tane], bo = (d.tane ? 0.085 : 0.21) * Math.cbrt(Math.max(m, 0)); k.tuz[1 - d.tane].visible = false; n.visible = m > 0.001; k.hal.material.emissiveIntensity = d.isi * 0.75; k.kol.visible = !!d.karistir;
    n.v.forEach(([a, r, y, w], i) => { const kar = d.karistir && k.kos, A = a + (kar ? k.don * (1.2 - r * 0.6) : 0), Yy = kar ? 0.45 + y * 1.3 + Math.sin(k.don * 2 + w) * 0.12 : 0.36 + bo / 2 + (d.tane ? y * 0.1 : (i % 3) * 0.09); n.setMatrixAt(i, M4.compose(P.set(Math.cos(A) * r, Yy, Math.sin(A) * r), Q.setFromEuler(E.set(w, w * 2 + k.don * (kar ? 1 : 0), w)), S.setScalar(Math.max(0.001, bo)))); }); n.instanceMatrix.needsUpdate = true;
  }
  sifir(k) { k.m = 1; k.t = 0; k.kos = false; this.yaz(k); }
  // Iki kabi ayni anda calistirir; {sureler, egri} dondurur
  async calistirKap(liste, ilerleme) {
    liste.forEach((k) => { this.sifir(k); k.kos = true; k.egri = [[0, 0]]; }); this.o.ses.cal('su'); let y = 0;
    await this.bekle((coz) => { const f = (dt) => { let bit = true; for (const k of liste) { if (k.m > 0) { bit = false; const n = 6; for (let i = 0; i < n; i++) { if (k.m <= 0) break; k.m = ilerle(k.m, k.d, dt * HIZ / n); k.t += dt * HIZ / n; } if (k.d.karistir) k.don += dt * 7; k.egri.push([k.t, (1 - k.m) * 100]); if (k.m <= 0) this.o.ses.cal('dogru'); } this.yaz(k); } if ((y += dt) > 0.12 || bit) { y = 0; ilerleme?.(); } if (bit) { this.kareler.delete(f); coz(); } }; this.kareler.add(f); }); liste.forEach((k) => { k.kos = false; });
  }
  ayarCiz(k, ad, degisti, kilit) { const d = (alan, l, et) => h('div', { sinif: 'satirlik' }, h('span', {}, et), h('div', { sinif: 'grup' }, l.map((m, i) => h('button', { type: 'button', disabled: kilit, 'aria-pressed': String(k.d[alan] === i), onclick: () => { k.d[alan] = i; this.sifir(k); this.o.ses.cal('sec'); degisti(); } }, m)))); return h('div', { sinif: 'kap-ayar' }, h('h3', {}, ad), d('isi', this.isiL, 'Su'), d('tane', TANE, 'Tuz'), d('karistir', KAR, 'Karıştırma')); }
  egriCiz(l) { const T = Math.max(12, ...l.map((k) => k.t)) * 1.05; return grafik({ x: [0, Math.ceil(T / 4) * 4], y: [0, 100], xAd: 'süre (model sn)', yAd: 'çözünen tuz (%)', egriler: l.map((k, i) => ({ p: k.egri || [[0, 0]], sinif: i ? 'ikinci' : '' })), boy: 170 }); }
  async oyna() {
    this.isiL = ISI.slice(0, 2); this.kap.forEach((k) => { k.d = { isi: 0, tane: 0, karistir: 0 }; this.sifir(k); }); this.sergio(4.75, 0.9, -1.1); this.kam([0, 4.2, 8.8], [0, 1.9, 0]); this.eA = this.etiket('A kabı', -1.75, 3.75, 0, 'koyu'); this.eB = this.etiket('B kabı', 1.75, 3.75, 0, 'koyu');
    await this.deneyler(); await this.esle('degisken'); await this.siparis(); await this.karar('sonuc'); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  async deneyler() {
    const a = this.adim('hipotez', { birlikte: async () => { if (faz === 'bitti' && !kalan().length) return coz(); if (faz === 'kur' || faz === 'bitti') { sec = { k: kalan()[0], y: 0 }; faz = 'deney'; } this.kap.forEach((k) => { k.d = { isi: 0, tane: 0, karistir: 0 }; this.sifir(k); }); this.kap[1].d[sec.k] = 1; this.yaz(this.kap[1]); ciz(); a.geri('A kabında her şey aynı kaldı, B kabında yalnızca hipotezdeki etken değişti.'); } }), { etkenler, yonler } = a.v, bitti = {}; let sec = { k: null, y: null }, faz = 'kur', coz; const kalan = () => Object.keys(etkenler).filter((k) => !bitti[k]);
    const kurDeney = () => { faz = 'deney'; a.geri(''); this.kap.forEach((k) => { k.d = { isi: 0, tane: 0, karistir: 0 }; this.sifir(k); }); ciz(); };
    const ciz = () => {
      const ust = h('div', { sinif: 'kavramlar' }, Object.entries(etkenler).map(([k, e]) => h('span', { sinif: 'cip' + (bitti[k] ? ' tamam' : '') }, (bitti[k] ? '✓ ' : '') + e.kisa)));
      if (faz === 'kur') { a.alan.replaceChildren(ust, h('p', { sinif: 'bilgi' }, h('b', {}, 'Hipotezin: '), sec.k ? etkenler[sec.k].eger : 'Eğer ...', ', tuz ', sec.y === null ? '...' : yonler[sec.y], ' çözünür.'), secenekler(kalan().map((k) => etkenler[k].eger), (i) => { sec.k = kalan()[i]; this.o.ses.cal('sec'); ciz(); }), secenekler(yonler, (i) => { sec.y = i; this.o.ses.cal('sec'); ciz(); }, 'yan'), h('button', { type: 'button', sinif: 'ana', disabled: !sec.k || sec.y === null, onclick: kurDeney }, 'Deneyi kur')); const g = a.alan.querySelectorAll('.secenekler'); if (sec.k) g[0].children[kalan().indexOf(sec.k)].classList.add('secili'); if (sec.y !== null) g[1].children[sec.y].classList.add('secili'); return; }
      const kos = faz !== 'deney'; a.alan.replaceChildren(ust, h('p', { sinif: 'bilgi' }, h('b', {}, `${etkenler[sec.k].eger}, tuz ${yonler[sec.y]} çözünür.`)), kos ? h('div', { id: 'egri' }, this.egriCiz(this.kap)) : '', h('div', { sinif: 'iki' }, this.ayarCiz(this.kap[0], 'A kabı', ciz, kos), this.ayarCiz(this.kap[1], 'B kabı', ciz, kos)), kos ? '' : h('button', { type: 'button', sinif: 'ana', onclick: basla }, 'Deneyi başlat'));
      this.eA.yaz(`A: ${DER[this.kap[0].d.isi]} °C`); this.eB.yaz(`B: ${DER[this.kap[1].d.isi]} °C`);
    };
    const basla = async () => {
      const f = farklar(this.kap[0].d, this.kap[1].d); if (!f.length) return this.yanlis(a.v.ayni); if (f.length > 1) return this.yanlis(a.v.cok); if (f[0] !== sec.k) return this.yanlis(a.v.baska.replace('{x}', etkenler[sec.k].kisa.toLocaleLowerCase('tr')));
      faz = 'kosuyor'; a.geri(''); ciz(); this.poz('dusun'); await this.calistirKap(this.kap, () => { a.alan.querySelector('#egri')?.replaceChildren(this.egriCiz(this.kap)); this.eA.yaz(`A: ${sayi(this.kap[0].t)} sn`); this.eB.yaz(`B: ${sayi(this.kap[1].t)} sn`); }); this.poz('dur');
      const [A, B] = this.kap, hz = B.d[sec.k] > A.d[sec.k] ? B : A, ya = hz === A ? B : A, dogru = sec.y === 0, son = `${etkenler[sec.k].sonuc} kapta tuz ${sayi(hz.t)} saniyede, diğerinde ${sayi(ya.t)} saniyede çözündü. `; bitti[sec.k] = true; faz = 'bitti'; if (dogru) this.dogru(son + 'Verin hipotezini destekliyor.'); else { this.o.ses.cal('dogru'); a.geri(son + 'Verin hipotezini desteklemiyor. Bilimde bu da bir sonuçtur.', 'bilgi'); }
      a.alan.append(h('button', { type: 'button', sinif: 'ana', onclick: () => { if (!kalan().length) return coz(); sec = { k: kalan().length === 1 ? kalan()[0] : null, y: null }; faz = 'kur'; a.geri(''); ciz(); } }, kalan().length ? 'Sıradaki hipotez' : 'Devam')); a.alan.lastChild.scrollIntoView({ block: 'nearest' });
    }; ciz(); await this.bekle((c) => { coz = c; });
  }
  async siparis() {
    this.isiL = ISI; const a = this.adim('siparis', { birlikte: async () => { k.d = { isi: 0, tane: 1, karistir: 1 }; this.sifir(k); ciz(); a.geri(a.v.aciklama); } }), q = a.v, k = this.kap[0], k2 = this.kap[1]; k.d = { isi: 0, tane: 0, karistir: 0 }; this.sifir(k); k2.g.visible = false; this.eB.gor = false; k.g.position.x = 0; this.eA.tasi(0, 3.75, 0); let coz; const bedel = () => q.bedel.isi[k.d.isi] + q.bedel.tane[k.d.tane] + q.bedel.karistir[k.d.karistir];
    const ciz = () => { const b = bedel(); this.eA.yaz(`${DER[k.d.isi]} °C`); a.alan.replaceChildren(this.ayarCiz(k, 'Kazan', ciz, false), h('p', { sinif: 'bilgi' }, 'Enerji pulu: ', h('b', {}, `${b} / ${q.butce}`), h('br'), h('small', {}, `Ilık su ${q.bedel.isi[1]}, sıcak su ${q.bedel.isi[2]}, öğütme ${q.bedel.tane[1]}, karıştırma ${q.bedel.karistir[1]} pul.`)), h('button', { type: 'button', sinif: 'ana', onclick: async () => { if (bedel() > q.butce) return this.yanlis(q.pahali); a.alan.querySelectorAll('button').forEach((x) => { x.disabled = true; }); a.geri(''); await this.calistirKap([k], () => this.eA.yaz(`${sayi(k.t)} sn`)); if (k.t <= q.sinir) coz(); else { this.yanlis(q.gec.replace('{t}', sayi(k.t))); this.sifir(k); ciz(); } } }, 'Kazanı çalıştır')); };
    ciz(); await this.bekle((c) => { coz = c; }); this.dogru(q.tamam.replace('{t}', sayi(k.t))); await this.devam();
  }
  temizle() { super.temizle(); this.kap[1].g.visible = true; this.kap[0].g.position.x = -1.75; }
  calisir() { this.kap.forEach((k) => { k.d = { isi: 1, tane: 1, karistir: 1 }; k.m = 0; k.kos = true; this.yaz(k); }); this.canli = true; }
  bosta(dt) { if (this.canli) this.kap.forEach((k) => { k.don += dt * 3; k.kol.rotation.y = k.don; }); }
  guncelle(dt) { super.guncelle(dt); this.kap.forEach((k) => { k.kol.rotation.y = k.don; }); }
}
