// 8. sinif - Bezelye Serasi: ebeveyn sec, Punnett karesini doldur, tohum ek, beklenen ile gozleneni karsilastir.
import * as THREE from 'three';
import { Gorev } from './temel.js';
import { h, secenekler, grafik, sayi } from '../arayuz/arayuz.js';
import { punnett, oran, cekinikMi, yavru } from '../bilim/genetik.js';

const TUR = ['UU', 'Uu', 'uu'], AD = { UU: 'saf döl uzun', Uu: 'melez döl uzun', uu: 'saf döl kısa' }, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
export default class Bezelye extends Gorev {
  kur() {
    this.saksi = TUR.map((t, i) => { const g = new THREE.Group(); g.position.set(-1.9 + i * 1.0, 0.3, 1.25); this.g.add(g); this.model('saksi', 0, 0, 0, { ust: g }); this.model(t === 'uu' ? 'bezelye_kisa' : 'bezelye_uzun', 0, 0.36, 0, { ust: g, olcek: 0.85 }); g.userData = { t, x: g.position.x }; return g; });
    this.sekil(new THREE.BoxGeometry(2.6, 0.1, 0.9), 0xb57d4a, 1.7, 0.95, 1.25); for (const x of [0.55, 2.85]) this.sekil(new THREE.BoxGeometry(0.12, 0.7, 0.8), 0x2d3a4a, x, 0.62, 1.25);
    this.yer = []; for (let i = 0; i < 20; i++) { const x = -2.4 + (i % 10) * 0.533, z = i < 10 ? -0.45 : -1.35; this.yer.push([x, z]); }
    for (const z of [-0.45, -1.35]) { const m = this.sekil(new THREE.BoxGeometry(5.5, 0.22, 0.7), 0x9c6a3c, 0, 0.4, z); this.sekil(new THREE.BoxGeometry(5.3, 0.05, 0.54), 0x4a3222, 0, 0.51, z); m.castShadow = false; }
    this.bitki = ['bezelye_uzun', 'bezelye_kisa'].map((a) => { const m = new THREE.InstancedMesh(this.o.varlik.geo(a), this.o.varlik.boya, 20); m.count = 0; m.castShadow = true; m.frustumCulled = false; this.g.add(m); return m; }); this.ekili = []; this.buyume = 1; this.yaz();
  }
  yaz() { const n = [0, 0]; this.ekili.forEach((g, i) => { const k = cekinikMi(g) ? 1 : 0, [x, z] = this.yer[i], b = Math.max(0.02, Math.min(1, this.buyume * 1.6 - i * 0.03)); this.bitki[k].setMatrixAt(n[k]++, M4.compose(P.set(x, 0.52, z), Q.setFromAxisAngle(Y, i * 2.4), S.setScalar(0.78 * b))); }); this.bitki.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }); }
  async oyna() {
    this.ekili = []; this.yaz(); for (const s of this.saksi) s.position.set(s.userData.x, 0.3, 1.25); this.sergio(4.0, 1.7, -2.2); this.kam([0.3, 3.7, 8.6], [0, 1.15, -0.2]);
    const et = this.et8 = this.saksi.map((s) => this.etiket(s.userData.t, s.position.x, 0.42, 1.75, 'koyu'));
    await this.kavram(); for (const id of ['hepsi', 'ceyrek', 'yari']) await this.capraz(id, et); await this.karar('sapma'); this.o.oyuncu.k.tepki('kutla', 3); await this.sure(1);
  }
  async kavram() {
    const a = this.adim('kavram'), v = a.v; let k = 0; const soru = h('p', { sinif: 'bilgi' });
    await this.bekle((coz) => { const goster = () => { soru.replaceChildren(h('b', {}, v.sorular[k].soru)); }, b = secenekler(TUR.map((t) => t), (i, kutu) => { const q = v.sorular[k]; if (TUR[i] === q.yanit) { this.dogru(q.neden); if (++k === v.sorular.length) { kutu.querySelectorAll('button').forEach((x) => { x.disabled = true; }); coz(); } else setTimeout(goster, 50); } else this.yanlis(q.yanlis[TUR[i]]); }, 'yan'); goster(); a.alan.append(soru, b); }); await this.devam();
  }
  async capraz(id, et) {
    const a = this.adim(id, { birlikte: () => this.goster(id, a) }), hedef = a.v.hedef, sec = [null, null]; this.ekili = []; this.yaz(); this.saksi.forEach((s, i) => { s.position.set(s.userData.x, 0.3, 1.25); et[i].tasi(s.userData.x, 0.42, 1.75); });
    const kutu = h('div', { sinif: 'punnett' }), ebe = h('div', { sinif: 'ebeveyn' }), sonuc = h('div', {}); a.alan.append(ebe, kutu, sonuc); let hucre = [null, null, null, null], coz; const oto = id !== 'hepsi'; /* ilk karede elle doldurur, sonra ebeveyn secimine odaklanir */
    const ebeCiz = () => ebe.replaceChildren(...[0, 1].map((j) => h('div', {}, h('small', {}, `${j + 1}. ebeveyn`), h('div', { sinif: 'grup' }, TUR.map((t) => h('button', { type: 'button', 'aria-pressed': String(sec[j] === t), title: AD[t], onclick: () => { sec[j] = t; hucre = oto && sec[0] && sec[1] ? punnett(...sec).flat() : [null, null, null, null]; this.o.ses.cal('sec'); this.masaya(sec, et); ebeCiz(); kareCiz(); } }, t))))));
    const kareCiz = () => {
      if (!sec[0] || !sec[1]) { kutu.replaceChildren(h('p', { sinif: 'bilgi' }, 'Önce iki ebeveyn seç.')); return; } const d = punnett(...sec).flat(), tam = hucre.every((x, i) => x === d[i]);
      kutu.replaceChildren(h('table', {}, h('tr', {}, h('th', {}, ''), h('th', {}, sec[1][0]), h('th', {}, sec[1][1])), [0, 1].map((r) => h('tr', {}, h('th', {}, sec[0][r]), [0, 1].map((c) => { const i = r * 2 + c; return h('td', {}, h('button', { type: 'button', sinif: hucre[i] === d[i] ? 'dogru' : '', disabled: hucre[i] === d[i], 'aria-label': `${sec[0][r]} ile ${sec[1][c]} kutusu`, onclick: () => sorBu(i, r, c) }, hucre[i] || '?')); })))), tam ? h('button', { type: 'button', sinif: 'ana', onclick: ek }, '20 tohum ek') : h('p', { sinif: 'bilgi' }, 'Kutulara dokun ve her yavrunun genotipini yaz.'));
    };
    const sorBu = (i, r, c) => { const d = punnett(...sec).flat(), s = secenekler(TUR, (k) => { if (TUR[k] === d[i]) { hucre[i] = TUR[k]; this.o.ses.cal('sec'); a.geri(''); kareCiz(); } else this.yanlis(`Bu kutuya soldan ${sec[0][r]}, yukarıdan ${sec[1][c]} geliyor. İkisini yan yana yaz.`); }, 'yan'); kutu.replaceChildren(h('p', { sinif: 'bilgi' }, h('b', {}, `${sec[0][r]} ve ${sec[1][c]}`), ' birleşince hangi genotip oluşur?'), s); $odak(s); };
    const $odak = (s) => s.firstElementChild.focus({ preventScroll: true });
    const ek = async () => {
      kutu.querySelectorAll('button').forEach((x) => { x.disabled = true; }); ebe.querySelectorAll('button').forEach((x) => { x.disabled = true; }); a.geri(''); this.ekili = Array.from({ length: 20 }, () => yavru(...sec)); this.buyume = 0; this.poz('kullan'); this.o.ses.cal('su'); await this.sure(0.4); this.o.ses.cal('buyu'); await this.anim(2, (k) => { this.buyume = k; this.yaz(); }); this.poz('dur');
      const kisa = this.ekili.filter(cekinikMi).length, b = oran(...sec); sonuc.replaceChildren(h('div', { sinif: 'karsilastir' }, h('div', {}, h('small', {}, 'Beklenen kısa'), h('b', {}, `%${b.cekinik * 100}`)), h('div', {}, h('small', {}, 'Serada çıkan kısa'), h('b', {}, `${kisa} / 20`))));
      const uy = b.cekinik === hedef.cekinik && (!hedef.melez || b.genotip.Uu === 4); if (uy) { this.dogru(a.v.tamam); coz(); } else { this.yanlis(a.v.olmadi[`${b.cekinik * 100}`] || a.v.olmadi.genel); ebeCiz(); hucre = [null, null, null, null]; sec[0] = sec[1] = null; this.masaya(sec, et); ebeCiz(); kareCiz(); }
    };
    this.kur2 = { sec, ebeCiz, kareCiz, ek, doldur: () => { hucre = punnett(...sec).flat(); } }; ebeCiz(); kareCiz(); await this.bekle((c) => { coz = c; }); await this.devam(id === 'yari' ? 'Sonuçları konuşalım' : 'Sıradaki istek');
  }
  async goster(id, a) { const k = this.kur2, ob = a.v.cozum; k.sec[0] = ob[0]; k.sec[1] = ob[1]; this.masaya(k.sec, this.et8); k.ebeCiz(); k.kareCiz(); a.geri(a.v.aciklama); await this.sure(1.2); k.doldur(); k.kareCiz(); }
  masaya(sec, et) { this.saksi.forEach((s, i) => { const t = s.userData.t, j = sec.indexOf(t), m = j >= 0; s.position.set(m ? 1.15 + j * 1.1 : s.userData.x, m ? 1.0 : 0.3, 1.25); et?.[i]?.tasi(s.position.x, m ? 1.12 : 0.42, 1.78); }); }
  temizle() { super.temizle(); this.saksi.forEach((s) => s.position.set(s.userData.x, 0.3, 1.25)); }
  calisir() { this.ekili = Array.from({ length: 20 }, (_, i) => (i % 4 === 3 ? 'uu' : 'Uu')); this.buyume = 1; this.yaz(); }
}
