// 10. sinif - Enerji Rampasi. 1 m = 0,45 birim. Ray boyunca enerji korunumu ve surtunmeyle isiya donusum.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, surgu, sayi } from '../arayuz/arayuz.js';
import { G, BAS, profil, yuk, EGIM, baslat, ilerle } from '../bilim/enerji.js';

const O = 0.45, X0 = -6.5, Y0 = 0.35;
export default class Rampa extends Gorev {
  kur() {
    this.ray = new THREE.Group(); this.g.add(this.ray); this.rm = new THREE.MeshLambertMaterial({ color: 0xe4572e }); this.dm = new THREE.MeshLambertMaterial({ color: 0x4a5a6b }); this.sekil(new THREE.BoxGeometry(14, 0.12, 2.2), 0xb8683c, 0, 0.02, 0);
    this.puruz = this.sekil(new THREE.BoxGeometry(1, 0.05, 0.62), 0x5b3a2a, 0, 0, 0); this.puruz.visible = false; this.ar = new THREE.Group(); this.g.add(this.ar); this.model('arac', 0, 0.02, 0, { ust: this.ar, olcek: 0.5, don: Math.PI / 2 }); this.yuk = this.sekil(new THREE.BoxGeometry(0.4, 0.3, 0.34), 0x8a5a33, -0.2, 0.5, 0, { ust: this.ar }); this.yuk.visible = false;
    this.can = new THREE.Group(); this.can.position.set(X0 + 28.8 * O, 0, 0); this.g.add(this.can); for (const z of [-0.6, 0.6]) this.sekil(new THREE.CylinderGeometry(0.06, 0.06, 2, 8), 0x7a5a8a, 0, 1, z, { ust: this.can }); this.sekil(new THREE.BoxGeometry(0.14, 0.14, 1.5), 0x7a5a8a, 0, 2, 0, { ust: this.can }); this.zil = this.sekil(new THREE.ConeGeometry(0.26, 0.42, 18), 0xf2c14e, 0, 1.72, 0, { ust: this.can, emissive: 0xffb81f, emissiveIntensity: 0 });
    for (let x = -6.5; x <= 6.6; x += 1.3) this.engel(x, 0, 1, 3); this.yap(6, 3);
  }
  yer(x, y) { return [X0 + x * O, Y0 + y * O]; }
  yap(hh, tepe) {
    this.p = profil(hh, tepe); this.hh = hh; this.tepe = tepe; for (const c of [...this.ray.children]) { this.ray.remove(c); c.geometry?.dispose(); } const n = 110;
    for (const z of [-0.26, 0.26]) { const l = []; for (let i = 0; i <= n; i++) { const x = 29 * i / n, [a, b] = this.yer(x, yuk(this.p, x)); l.push(new THREE.Vector3(a, b, z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 150, 0.05, 6), this.rm); m.castShadow = true; this.ray.add(m); }
    const ay = []; for (let x = 0.4; x <= 28.6; x += 1.4) { const y = yuk(this.p, x) * O + Y0; ay.push([X0 + x * O, y]); } const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 1, 0.66), this.dm, ay.length), M = new THREE.Matrix4(); ay.forEach(([x, y], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y / 2 - 0.03, 0), new THREE.Quaternion(), new THREE.Vector3(1, y - 0.06, 1)))); im.castShadow = true; this.ray.add(im); this.koy(BAS);
    if (this.eH) { const [a, b] = this.yer(1, hh), [c, d] = this.yer(18.5, tepe); this.eH.tasi(a, b + 0.95, 0); this.eH.yaz(`${sayi(hh, 1)} m`); this.eT.tasi(c, d + 0.8, 0); this.eT.yaz(`tepe ${sayi(tepe)} m`); }
  }
  koy(x) { const [a, b] = this.yer(x, yuk(this.p, x)); this.ar.position.set(a, b + 0.05, 0); this.ar.rotation.z = Math.atan(EGIM(this.p, Math.max(0.05, x))); }
  puruzKoy(pz) { this.pz = pz; this.puruz.visible = !!pz; if (pz) { const [a, b] = this.yer((pz.x0 + pz.x1) / 2, 0); this.puruz.position.set(a, b + 0.05, 0); this.puruz.scale.x = (pz.x1 - pz.x0) * O; } }
  cubuk() { // canli enerji cubuklari
    const k = [['Çekim potansiyel', 'ep'], ['Kinetik', 'ek'], ['Isı', 'is']].map(([ad, c]) => { const b = h('b', {}, '0 J'), i = h('i', { sinif: c }); return { el: h('div', { sinif: 'enerji' }, h('span', {}, ad), h('div', {}, i), b), i, b }; }); const el = h('div', { sinif: 'enerjiler' }, k.map((q) => q.el)); this.cb = { el, yaz: (v, E) => v.forEach((q, j) => { k[j].i.style.width = Math.max(0, Math.min(100, q / E * 100)) + '%'; k[j].b.textContent = `${sayi(Math.max(0, q))} J`; }) }; this.cb.yaz([this.m * G * yuk(this.p, BAS), 0, 0], this.m * G * this.hh); return el;
  }
  // Arabayi birakir; {bitti, vmax, sensor} dondurur
  async birak(sensorler = []) {
    this.kosuyor = true; const d = baslat(this.p, this.m), E = d.E, son = { vmax: 0, s: [] }; this.o.ses.cal('mekanik'); let once = d.x;
    await this.bekle((coz) => { const f = (dt) => { ilerle(d, this.p, this.m, dt * 1.9, this.pz); this.koy(d.x); const y = yuk(this.p, d.x), Ep = this.m * G * y; this.cb?.yaz([Ep, d.E - Ep, d.isi], E); son.vmax = Math.max(son.vmax, d.v); this.eV?.tasi(this.ar.position.x, this.ar.position.y + 1.05, 0); this.eV?.yaz(`${sayi(d.v, 1)} m/s`); sensorler.forEach((x, i) => { if (once < x && d.x >= x) { son.s[i] = { y, v: d.v }; this.o.ses.cal('olc'); } }); once = d.x; if (d.bitti) { this.kareler.delete(f); coz(); } }; this.kareler.add(f); });
    son.bitti = d.bitti; if (d.bitti === 'gecti') { this.zil.material.emissiveIntensity = 0.8; this.o.ses.cal('topla'); } await this.sure(0.45); this.zil.material.emissiveIntensity = 0; this.kosuyor = false; return son;
  }
  async oyna() { this.ek = () => this.kutle();
    this.m = 2; this.puruzKoy(null); this.yuk.visible = false; this.sergio(-5.4, 2.1, 1.2); this.kam([0.2, 4.1, 13.4], [0, 2.1, 0]); this.eH = this.etiket('', 0, 0, 0, 'koyu'); this.eT = this.etiket('', 0, 0, 0); this.eV = this.etiket('', 0, 0, 0, 'r'); this.eV.gor = false; this.yap(5, 6);
    await this.tahmin('tahmin'); { const a = this.adim('izle'); a.alan.append(this.cubuk()); this.eV.gor = true; await this.sure(0.5); await this.birak(); this.dogru((this.sonuc.tahmin ? 'Tahminin tuttu. ' : 'Tahminin tutmadı. ') + a.v.sonuc); await this.devam(); }
    await this.hesap(); await this.hiz(); await this.surtunme(); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  async hesap() {
    this.yap(8, 4); const a = this.adim('hesap', { birlikte: async () => { s1.koy(160); s2.koy(80); a.geri(a.v.aciklama); } }); let coz; a.alan.append(this.cubuk()); this.eV.gor = false; const b = h('button', { type: 'button', sinif: 'ana', onclick: async () => { b.disabled = true; this.eV.gor = true; const r = await this.birak([10.5, 18.5]); b.remove(); this.eV.gor = false; a.alan.append(this.bilgi(`Sensörler: vadide hız ${sayi(r.s[0].v, 1)} m/s, tepede ${sayi(r.s[1].v, 1)} m/s.`), s1.el, s2.el, dn); dn.scrollIntoView({ block: 'nearest' }); } }, 'Arabayı bırak');
    const s1 = surgu({ ad: 'Vadideki kinetik enerji', min: 0, max: 200, adim: 10, deger: 0, birim: 'J' }), s2 = surgu({ ad: 'Tepedeki kinetik enerji', min: 0, max: 200, adim: 10, deger: 0, birim: 'J' }), dn = h('button', { type: 'button', sinif: 'ana', onclick: () => { if (s1.deger !== 160) this.yanlis(a.v.vadi); else if (s2.deger !== 80) this.yanlis(s2.deger === 160 ? a.v.tepeAyni : a.v.tepe); else coz(); } }, 'Denetle'); a.alan.append(b); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam();
  }
  async hedefli(id, { min = 2, max = 10, bas, dogruMu, yanlisMi }) {
    const a = this.adim(id, { birlikte: async () => { s.koy(a.v.yanit); a.geri(a.v.aciklama); } }); let coz; const s = surgu({ ad: 'Bırakma yüksekliği', min, max, adim: 0.5, deger: bas, birim: 'm', basamak: 1, degisti: (v) => { if (!this.kosuyor) this.yap(v, this.tepe); } }), b = h('button', { type: 'button', sinif: 'ana', onclick: async () => { if (this.kosuyor) return; b.disabled = true; s.kilit(true); a.geri(''); this.yap(s.deger, this.tepe); this.eV.gor = true; const r = await this.birak([10.5]); s.kilit(false); b.disabled = false; if (dogruMu(r, s.deger)) coz(); else { this.yanlis(yanlisMi(r, s.deger)); this.koy(BAS); } } }, 'Arabayı bırak'); a.alan.append(s.el, this.cubuk(), b); await this.bekle((c) => { coz = c; }); s.kilit(true); b.disabled = true; this.dogru(a.v.tamam); await this.devam(id === 'surtunme' ? 'Görevi bitir' : 'Devam'); this.eV.gor = false;
  }
  async hiz() { this.yap(8, 3); const v = this.v.adimlar.find((q) => q.id === 'hiz'); await this.hedefli('hiz', { bas: 8, dogruMu: (r) => Math.abs(r.s[0].v - v.hedef) < 0.25, yanlisMi: (r) => (r.s[0].v > v.hedef ? v.hizli : v.yavas).replace('{v}', sayi(r.s[0].v, 1)) }); }
  async kutle() { this.yap(5, 3); await this.karar('kutle'); }
  async surtunme() { const v = this.v.adimlar.find((q) => q.id === 'surtunme'); this.yap(4, v.tepe); this.puruzKoy({ x0: v.puruz[0], x1: v.puruz[1], f: v.f }); this.etiket(`Pürüzlü zemin: ${v.f} N, ${v.puruz[1] - v.puruz[0]} m`, this.puruz.position.x, 0.02, 1.0, 'uyari'); await this.hedefli('surtunme', { bas: 4, dogruMu: (r, hh) => r.bitti === 'gecti' && hh === v.yanit, yanlisMi: (r) => (r.bitti === 'gecti' ? v.fazla : v.az) }); }
  temizle() { super.temizle(); this.eH = this.eT = this.eV = this.cb = null; this.kosuyor = false; this.puruzKoy(null); }
  calisir() { this.m = 2; this.yap(8, 5); this.canli = { d: null, t: 0 }; }
  bosta(dt) { const c = this.canli; if (!c) return; if (!c.d || c.d.bitti) { c.t -= dt; if (c.t < 0) { c.d = baslat(this.p, 2); c.t = 3; } return; } ilerle(c.d, this.p, 2, dt); this.koy(c.d.x); }
}
