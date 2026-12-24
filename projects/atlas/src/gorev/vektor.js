// 9. sinif - Piksel'in Rotasi: uc uca ekleme, paralelkenar, bilesenler. 1 kare = 0,86 birim.
import * as THREE from 'three';
import { Gorev, ok } from './temel.js';
import { h, surgu } from '../arayuz/arayuz.js';
import { topla, esit, hucredenGecer, yol } from '../bilim/vektor.js';

const K = 0.86, NX = 12, NY = 8, X0 = -NX * K / 2, Z0 = 3.1, YU = 0.42, RENK = { A: 0xe4572e, B: 0x2b86a5, R: 0xffb81f, x: 0xe4572e, y: 0x2b86a5 };
const yaz = ([x, y]) => [x && `${Math.abs(x)} birim ${x > 0 ? 'sağa' : 'sola'}`, y && `${Math.abs(y)} birim ${y > 0 ? 'yukarı' : 'aşağı'}`].filter(Boolean).join(', ') || 'yerinde';
export default class Vektor extends Gorev {
  kur() {
    this.sekil(new THREE.BoxGeometry(NX * K + 0.7, 0.24, NY * K + 0.7), 0x7a5a8a, 0, 0.12, Z0 - NY * K / 2); this.sekil(new THREE.BoxGeometry(NX * K + 0.2, 0.06, NY * K + 0.2), 0x17434d, 0, 0.25, Z0 - NY * K / 2);
    const p = []; for (let i = 0; i <= NX; i++) p.push(X0 + i * K, 0.29, Z0, X0 + i * K, 0.29, Z0 - NY * K); for (let j = 0; j <= NY; j++) p.push(X0, 0.29, Z0 - j * K, X0 + NX * K, 0.29, Z0 - j * K);
    this.g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0x6fb7c4, transparent: true, opacity: 0.55 })));
    this.oklar = {}; for (const [k, c] of Object.entries(RENK)) { const o = ok(c, k === 'R' ? 0.085 : 0.075); o.visible = false; this.g.add(o); this.oklar[k] = o; }
    this.kesik = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.2, gapSize: 0.14 })); this.kesik.visible = false; this.g.add(this.kesik);
    this.robot = this.o.varlik.karakter('piksel'); this.robot.kok.scale.setScalar(0.62); this.g.add(this.robot.kok); this.robot.kok.position.copy(this.n([1, 1])); this.robot.kok.position.y = 0;
    this.kose = this.sekil(new THREE.SphereGeometry(0.2, 18, 12), 0xffb81f, 0, 0, 0); this.kose.visible = false; this.yildiz = this.sekil(new THREE.OctahedronGeometry(0.34), 0xffe066, 0, 0, 0, { emissive: 0xffb81f, emissiveIntensity: 0.5 }); this.yildiz.visible = false; this.firtina = [];
    for (let x = -4.8; x <= 5; x += 1.6) for (let z = -3; z < 3.3; z += 1.5) this.engel(x, z, 0.95, 1); this.engel(0, 0, 0.01);
  }
  n([x, y], h = YU) { return new THREE.Vector3(X0 + x * K, h, Z0 - y * K); }
  ciz(k, bas, v) { const o = this.oklar[k]; o.visible = !!bas; if (!bas) return; o.ayarla(this.n(bas, k === 'R' ? YU + 0.09 : YU), this.n(topla(bas, v), k === 'R' ? YU + 0.09 : YU)); if (this.ad?.[k]) { const m = topla(bas, [v[0] / 2, v[1] / 2]), l = Math.hypot(...v) || 1, ob = Math.max(1, this.o.kayit.ayar.yazi * (this.o.kayit.ayar.tahta ? 1.2 : 1)), q = (k === 'R' ? -0.75 : 0.62) * ob; const w = this.n([m[0] + v[1] / l * q, m[1] - v[0] / l * q]); this.ad[k].tasi(w.x, w.y, w.z); this.ad[k].gor = true; } }
  gizle(...l) { for (const k of l) { this.oklar[k].visible = false; if (this.ad?.[k]) this.ad[k].gor = false; } }
  robotKoy(p) { const q = this.n(p); this.robot.kok.position.set(q.x, 0, q.z); }
  async ucur(noktalar, sn = 0.9) { for (let i = 1; i < noktalar.length; i++) { const a = this.n(noktalar[i - 1]), b = this.n(noktalar[i]); this.robot.kok.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); this.o.ses.cal('zipla'); await this.anim(sn, (k) => { this.robot.kok.position.set(a.x + (b.x - a.x) * k, 0, a.z + (b.z - a.z) * k); }); } this.robot.kok.rotation.y = 0; }
  bosta(dt) { this.robot.guncelle(dt); }
  guncelle(dt) { super.guncelle(dt); this.robot.guncelle(dt); this.yildiz.rotation.y += dt * 1.5; this.firtina.forEach((f, i) => { f.rotation.y += dt * (2 + i * 0.3); }); }
  // Oku kareden kareye surukle; birakinca kabul() denenir
  tut(k, al, koy, birak) { let pay; return { nesne: { getWorldPosition: (w) => { const [b, v] = al(); return this.g.localToWorld(w.copy(this.n(topla(b, [v[0] / 2, v[1] / 2])))); } }, bas: (e) => { const q = this.kareden(e), [b] = al(); pay = [b[0] - q[0], b[1] - q[1]]; this.o.ses.cal('tik'); }, tasi: (e) => { const q = this.kareden(e), [, v] = al(), p = [Math.round(q[0] + pay[0]), Math.round(q[1] + pay[1])]; p[0] = Math.max(Math.max(0, -v[0]), Math.min(NX - Math.max(0, v[0]), p[0])); p[1] = Math.max(Math.max(0, -v[1]), Math.min(NY - Math.max(0, v[1]), p[1])); koy(p); }, birak: () => birak?.() }; }
  kareden(e) { const q = this.duzlemde(e, [0, YU, 0], [0, 1, 0]) || { x: 0, z: 0 }; return [(q.x - X0) / K, (Z0 - q.z) / K]; }
  okTuslari(al, koy, birak) { const d = (s, ad, x, y) => h('button', { type: 'button', 'aria-label': ad, onclick: () => { const [b, v] = al(), p = [b[0] + x, b[1] + y]; if (p[0] < Math.max(0, -v[0]) || p[0] + Math.max(0, v[0]) > NX || p[1] < Math.max(0, -v[1]) || p[1] + Math.max(0, v[1]) > NY) return; koy(p); this.o.ses.cal('tik'); birak?.(); } }, s); return h('div', { sinif: 'yonler' }, d('←', 'sola', -1, 0), d('↑', 'yukarı', 0, 1), d('↓', 'aşağı', 0, -1), d('→', 'sağa', 1, 0)); }

  async oyna() {
    this.sergio(5.95, 1.6, -1.7); this.kam([0, 11.2, 9.4], [0, 0, -0.1]); this.ad = { A: this.etiket('A', 0, 0, 0, 'a'), B: this.etiket('B', 0, 0, 0, 'b'), R: this.etiket('', 0, 0, 0, 'r'), x: this.etiket('', 0, 0, 0, 'a'), y: this.etiket('', 0, 0, 0, 'b') }; this.gizle('A', 'B', 'R', 'x', 'y');
    await this.ucUca('ucuca', 'A', 'B'); await this.tahmin('sira'); await this.tersUc();  await this.paralel(); await this.bilesen(); await this.rota(); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(0.8);
  }
  // Tahminden sonra Piksel ters sirayla kendisi ucar; ogrenci iki yolu karsilastirir
  async tersUc() {
    const A = [4, 1], B = [2, 4], bas = [1, 1], R = topla(A, B), a = this.adim('oruntu'); this.gizle('R'); this.robotKoy(bas); this.ciz('B', bas, B); this.ciz('A', topla(bas, B), A); this.o.ses.cal('mekanik'); await this.ucur(yol(bas, B, A)); this.ciz('R', bas, R); this.robotKoy(topla(bas, R));
    await this.karar('oruntu', this.bilgi(a.v.gordu.replace('{R}', yaz(R)) + (this.sonuc.tahmin ? ' Tahminin tuttu.' : ' Tahminin tutmadı, ama şimdi gördün.')));
  }
  async ucUca(id, i, j) { // i sabit, j suruklenir
    const V = { A: [4, 1], B: [2, 4] }, bas = [1, 1], hedef = topla(bas, V[i]); let p = [8, 0]; this.robotKoy(bas); this.gizle('R'); this.ciz(i, bas, V[i]); this.ciz(j, p, V[j]); let coz;
    const koy = (q) => { if (!esit(q, p)) { p = q; this.ciz(j, p, V[j]); } }, birak = () => { if (esit(p, hedef)) coz?.(); }, al = () => [p, V[j]];
    const a = this.adim(id, { birlikte: async () => { while (!esit(p, hedef)) { koy([p[0] + Math.sign(hedef[0] - p[0]), p[1] + Math.sign(hedef[1] - p[1])]); await this.sure(0.18); } a.geri(`${j} vektörünün başlangıcı, ${i} vektörünün ucuna geldi.`); birak(); } }); a.alan.append(this.bilgi(h('b', { sinif: 'v' + i }, i), `: ${yaz(V[i])}`, h('br'), h('b', { sinif: 'v' + j }, j), `: ${yaz(V[j])}`), this.okTuslari(al, koy, birak)); this.surukle(() => [this.tut(j, al, koy, birak)]);
    await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; a.alan.lastChild.remove(); this.o.ses.cal('mekanik'); await this.ucur(yol(bas, V[i], V[j])); const R = topla(V.A, V.B); this.ad.R.yaz('Bileşke'); this.ciz('R', bas, R); this.robotKoy(topla(bas, R));
    this.dogru(a.v.tamam.replace('{R}', yaz(R))); await this.devam();
  }
  async paralel() {
    const A = [5, 1], B = [2, 4], bas = [2, 1], hedef = topla(bas, A, B); let p = [3, 7]; this.gizle('R'); this.ciz('A', bas, A); this.ciz('B', bas, B); this.robotKoy(bas); this.kose.visible = true; const koy = (q) => { p = q; this.kose.position.copy(this.n(p)); }, al = () => [p, [0, 0]]; koy(p); let coz;
    const cizgi = () => { const u = [topla(bas, A), hedef, topla(bas, B), hedef].map((q) => this.n(q)); this.kesik.geometry.setFromPoints(u); this.kesik.computeLineDistances(); this.kesik.visible = true; };
    const a = this.adim('paralel', { birlikte: async () => { cizgi(); await this.sure(0.8); koy(hedef); a.geri("A'nın ucundan B kadar, B'nin ucundan A kadar gidince aynı köşeye varılır."); } }); a.alan.append(this.okTuslari(al, koy), h('button', { type: 'button', sinif: 'ana', onclick: () => { if (esit(p, hedef)) coz(); else this.yanlis(esit(p, topla(bas, A)) || esit(p, topla(bas, B)) ? a.v.uc : a.v.uzak); } }, 'Köşeyi işaretle')); this.surukle(() => [this.tut('k', al, koy)]);
    await this.bekle((c) => { coz = c; }); this.o.girdi.yakalayici = null; cizgi(); this.ciz('R', bas, topla(A, B)); this.o.ses.cal('mekanik'); this.dogru(a.v.tamam); await this.devam(); this.kose.visible = this.kesik.visible = false; this.gizle('A', 'B', 'R');
  }
  async bilesen() {
    const a = this.adim('bilesen', { birlikte: async () => { const [x, y] = l[k]; sx.koy(x); await this.sure(0.6); sy.koy(y); a.geri(`Yatay bileşen ${yaz([x, 0])}, düşey bileşen ${yaz([0, y])}.`); } }), l = a.v.vektorler; let k = 0, bas, coz, son = 0; const say = this.bilgi();
    const ciz = () => { this.ciz('x', bas, [sx.deger, 0]); this.ciz('y', topla(bas, [sx.deger, 0]), [0, sy.deger]); if (!sx.deger) this.gizle('x'); if (!sy.deger) this.gizle('y'); this.ad.x.yaz('yatay'); this.ad.y.yaz('düşey'); }, sx = surgu({ ad: 'Yatay bileşen', min: -6, max: 6, deger: 0, birim: 'birim', degisti: () => ciz() }), sy = surgu({ ad: 'Düşey bileşen', min: -6, max: 6, deger: 0, birim: 'birim', degisti: () => ciz() });
    const yeni = () => { bas = [k ? 8 : 3, 1]; this.robotKoy(bas); sx.koy(0, false); sy.koy(0, false); this.gizle('x', 'y'); this.ad.R.yaz('Vektör'); this.ciz('R', bas, l[k]); say.replaceChildren(h('b', {}, `${k + 1}. vektör / ${l.length}`)); };
    a.alan.append(say, sx.el, sy.el, h('button', { type: 'button', sinif: 'ana', onclick: () => { if (performance.now() - son < 450 || k >= l.length) return; const [x, y] = l[k], ex = sx.deger === x, ey = sy.deger === y; if (ex && ey) { if (++k === l.length) coz(); else { this.dogru(a.v.ara); yeni(); son = performance.now(); } } else this.yanlis(!ex && sx.deger === -x && x ? a.v.yon : !ex ? a.v.yatay : a.v.dusey); } }, 'Denetle')); yeni(); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); this.gizle('x', 'y', 'R');
  }
  async rota() {
    const a = this.adim('rota', { birlikte: async () => { sec = [...a.v.cozum]; ciz(); a.geri(a.v.aciklama); await this.sure(0.6); } }), { bas, hedef, kartlar, firtina } = a.v; let sec = [], coz, ucuyor = false; this.robotKoy(bas); const y = this.n(hedef, 0.8); this.yildiz.position.copy(y); this.yildiz.visible = true; this.etiket('Hedef', y.x, 1.5, y.z, 'kucuk'); this.etiket('Başlangıç', this.n(bas).x, 0.3, this.n(bas).z + 0.55, 'kucuk');
    this.firtina = firtina.map((f) => { const g = new THREE.Group(); g.position.copy(this.n(f, 0.75)); for (let i = 0; i < 5; i++) this.sekil(new THREE.IcosahedronGeometry(0.2 + (i % 2) * 0.08, 0), i % 2 ? 0x8b86b8 : 0x5c5790, Math.cos(i * 1.26) * 0.24, (i % 3) * 0.1, Math.sin(i * 1.26) * 0.24, { ust: g }); this.g.add(g); return g; });
    const kart = h('div', { sinif: 'kartlar' }), yuva = this.bilgi(), git = h('button', { type: 'button', sinif: 'ana', onclick: () => uc() }, 'Rotayı uç');
    const ciz = () => { kart.replaceChildren(...Object.entries(kartlar).map(([ad, v]) => h('button', { type: 'button', 'aria-pressed': String(sec.includes(ad)), onclick: () => { if (ucuyor) return; sec = sec.includes(ad) ? sec.filter((q) => q !== ad) : [...sec, ad].slice(-2); this.o.ses.cal('sec'); ciz(); } }, h('b', {}, ad), h('small', {}, yaz(v))))); yuva.replaceChildren(h('b', {}, 'Sıra: '), sec.length ? sec.join(' + ') : 'iki kart seç'); git.disabled = sec.length < 2; this.gizle('A', 'B', 'R'); let p = bas; sec.forEach((ad, i) => { this.ad[i ? 'B' : 'A'].yaz(ad); this.ciz(i ? 'B' : 'A', p, kartlar[ad]); p = topla(p, kartlar[ad]); }); };
    const uc = async () => {
      ucuyor = true; git.disabled = true; const n = yol(bas, ...sec.map((q) => kartlar[q])); let carp = null; for (let i = 1; i < n.length && !carp; i++) if (firtina.some((f) => hucredenGecer(n[i - 1], n[i], f))) carp = i;
      if (carp) { const q = firtina.find((f) => hucredenGecer(n[carp - 1], n[carp], f)); await this.ucur([...n.slice(0, carp), q], 0.7); this.o.ses.cal('kayma'); await this.anim(0.5, (k) => { this.robot.kok.rotation.y = k * 12; }); this.robotKoy(bas); this.robot.kok.rotation.y = 0; this.yanlis(esit(n.at(-1), hedef) ? a.v.sirali : a.v.firtinada); } else { await this.ucur(n, 0.9); if (esit(n.at(-1), hedef)) { coz(); return; } this.yanlis(a.v.uzak); await this.sure(0.5); this.robotKoy(bas); }
      ucuyor = false; ciz();
    };
    a.alan.append(kart, yuva, git); ciz(); await this.bekle((c) => { coz = c; }); this.ad.R.yaz('Bileşke'); this.ciz('R', bas, topla(hedef, [-bas[0], -bas[1]])); this.o.ses.cal('topla'); this.dogru(a.v.tamam); await this.devam('Görevi bitir');
  }
  temizle() { super.temizle(); this.ad = null; Object.values(this.oklar).forEach((o) => { o.visible = false; }); this.kose.visible = this.kesik.visible = this.yildiz.visible = false; this.firtina.forEach((f) => this.g.remove(f)); this.firtina = []; this.robotKoy([1, 1]); }
  calisir() { this.yildiz.visible = true; this.yildiz.position.copy(this.n([8, 4], 0.8)); this.robotKoy([8, 4]); this.robot.kok.position.x -= 0.9; }
}
