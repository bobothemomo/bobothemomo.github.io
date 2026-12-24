// Sergio: Bilim Adalari - ana oyun: yukleme, kesif dongusu, gorev akisi, menuler.
import * as THREE from 'three';
import { Varlik, dene } from './motor/varlik.js';
import { Dunya, ADA, KOPRU } from './motor/dunya.js';
import { TEMA } from './motor/doga.js';
import { Oyuncu } from './motor/oyuncu.js';
import { Kamera } from './motor/kamera.js';
import { Girdi } from './motor/girdi.js';
import { Ses } from './motor/ses.js';
import { Kayit } from './motor/kayit.js';
import { Kalite } from './motor/kalite.js';
import { CIKIS } from './gorev/temel.js';
import { Savunma } from './motor/savunma.js';
import { GUC } from './bilim/savunma.js';
import { KARAKTER, ALTBASLIK, yerlestir } from './isim.js';
import { Arayuz, KISI, $, h, sayi, ikon } from './arayuz/arayuz.js';

const SINIFLAR = [5, 6, 7, 8, 9, 10, 11, 12];
const NPC = { piksel: ['merkez', 3.4, 6.5], havuc: ['fizik', -5.6, -1.6], brokoli: ['biyo', 3.9, 1.2], limon: ['mat', 1.2, 0.2], patlican: ['kimya', -1.2, -4.2] };
const v3 = new THREE.Vector3();

class Oyun {
  constructor() {
    this.kayit = new Kayit(); this.ses = new Ses(this.kayit.ayar); this.ui = new Arayuz(this.ses); this.mod = 'yukleniyor'; this.gorevler = []; this.etkiles = []; this.sayac = 0;
    this.tuval = $('#tuval'); this.girdi = new Girdi(this.tuval); this.sahne = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(46, 1, 0.1, 900); this.kamera = new Kamera(this.kam); this.kalite = new Kalite(this);
    this.sahne.fog = new THREE.Fog(0xf3ddb6, 90, 320); this.sahne.add(this.ortam = new THREE.HemisphereLight(0xd8f0ff, 0xc9a878, 1.75));
    this.gunes = new THREE.DirectionalLight(0xfff0cf, 2.5); this.gunes.shadow.normalBias = 0.05; this.gunes.shadow.bias = -0.0005; Object.assign(this.gunes.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); this.sahne.add(this.gunes, this.gunes.target);
    addEventListener('resize', () => this.boyut()); addEventListener('unhandledrejection', (e) => { if (e.reason === CIKIS) e.preventDefault(); });
    // Ekran karti baglami koparsa three.js kendisi kurar; kurulamazsa oyuncu beyaz ekranda kalmasin
    this.tuval.addEventListener('webglcontextlost', () => { this.kayip = setTimeout(() => { this.kayit.yaz(); try { sessionStorage.setItem('sergio-devam', '1'); } catch { /* gizli pencere */ } location.reload(); }, 6000); this.ui.bildir('Görüntü yenileniyor, bir an bekle.', 5000); }); this.tuval.addEventListener('webglcontextrestored', () => { clearTimeout(this.kayip); this.kalite.uygula(); });
  }

  async baslat() {
    const bar = $('#yukleme .cubuk i'), json = (u) => dene(async () => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' bulunamadı'); return yerlestir(await r.json()); });
    this.varlik = new Varlik(); const [, evren, dizin] = await Promise.all([this.varlik.yukle((k) => { bar.style.width = k * 90 + '%'; }), json('icerik/evren.json'), json('icerik/dizin.json')]);
    this.evren = evren; this.icerik = {}; await Promise.all(Object.entries(dizin).map(async ([n, d]) => { this.icerik[n] = await json('icerik/' + d); }));
    this.dunya = new Dunya(this.sahne, this.varlik); this.dunya.kur(1, this.evren.kapsuller); this.dunya.tahtaSesi = () => this.ses.cal('tahta');
    this.oyuncu = new Oyuncu(this.varlik.karakter('sergio'), this.dunya, this.ses); this.sahne.add(this.oyuncu.k.kok); this.oyuncu.koy(0.6, 7.5, 0.5);
    this.npc = {}; for (const [ad, [ada, x, z]] of Object.entries(NPC)) { const k = this.varlik.karakter(ad); k.kok.position.set(ADA[ada].x + x, ADA[ada].y, ADA[ada].z + z); k.ada = ada; this.sahne.add(k.kok); this.npc[ad] = k; this.dunya.npc.push(k); this.dunya.engel.push({ x: k.kok.position.x, z: k.kok.position.z, r: 0.5, h: 1.5, y: 0 }); }
    this.elmas = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshBasicMaterial({ color: 0xffb81f })); this.elmas.scale.y = 1.4; this.sahne.add(this.elmas);
    this.savunma = new Savunma(this); this.kapsulKur(); this.kalite.uygula(); this.ayarUygula(); this.boyut(); this.olaylar();
    if (this.kayit.sinif && this.icerik[this.kayit.sinif]) await this.sinifYukle(this.kayit.sinif);
    this.renderer.compile(this.sahne, this.kam); let devam = null; try { devam = sessionStorage.getItem('sergio-devam'); sessionStorage.removeItem('sergio-devam'); } catch { /* gizli pencere */ } if (devam && this.kayit.sinif) { this.yereDon(); this.kesfe(); this.ui.bildir('Görüntü yenilendi, kaldığın yerdesin. Yarım kalan görevi yeniden başlatabilirsin.', 6000); } else this.anaMenu(); this.son = performance.now(); this.renderer.setAnimationLoop((t) => this.kare(t));
  }
  boyut() { this.renderer.setSize(innerWidth, innerHeight, false); this.kam.aspect = innerWidth / innerHeight; this.kam.fov = innerWidth < innerHeight ? 60 : 46; this.kam.updateProjectionMatrix(); }

  // --- sinif ---
  // Ayni anda tek yukleme: cift tiklama gorevleri ikiye katlamasin
  async sinifYukle(n) { if (this.yukleniyor) return false; this.yukleniyor = true; try { await this.sinifKur(n); return true; } finally { this.yukleniyor = false; } }
  async sinifKur(n) {
    for (const g of this.gorevler) g.sil(); this.gorevler = []; this.kayit.sinifSec(n); this.dunya.kopruKapa();
    for (const v of this.icerik[n]?.gorevler || []) { if (v.durum !== 'hazir') continue; const { default: S } = await dene(() => import(`./gorev/${v.mekanik}.js`)), g = new S(this, v); if (this.kayit.tamam(v.id)) g.calisir(); this.gorevler.push(g); }
    // Kopru kaydi eksik kalmis eski kayitlari da onarir
    for (const g of this.gorevler) if (this.kayit.tamam(g.v.id)) this.kayit.ekle('kopruler', this.dunya.istasyon(g.v.istasyon).ada); if (this.kayit.s.konustu.includes('giris') && this.siradaki() && !this.biten()) this.kayit.ekle('kopruler', this.dunya.istasyon(this.siradaki().v.istasyon).ada);
    for (const k of this.kayit.s.kopruler) this.dunya.kopruAc(k, true); this.dengeYaz(true); this.kapsulGoster(); this.etkilesimKur();
  }
  biten() { return this.gorevler.filter((g) => this.kayit.tamam(g.v.id)).length; }
  // Gorev bitti ama siradaki adanin koprusu henuz kazanilmadiysa o adayi dondurur
  bekleyenAda() { const s = this.siradaki(), a = s && this.dunya.istasyon(s.v.istasyon).ada; return s && this.biten() && !this.dunya.kopru[a].acik ? a : null; }
  // Dort gorev bitti ama son savunma ve final gorulmedi (sayfa yenilendi ya da eski kayit)
  bekleyenFinal() { return this.gorevler.length > 0 && !this.siradaki() && !this.kayit.s.konustu.includes('final'); }
  siradaki() { return this.gorevler.find((g) => !this.kayit.tamam(g.v.id)) || null; }
  dengeYaz(hemen) { const n = this.gorevler.length, b = this.gorevler.filter((g) => this.kayit.tamam(g.v.id)).length; this.dunya.denge(n ? b / n : 0); if (hemen) this.dunya.d = n ? b / n : 0; }

  // --- etkilesim noktalari ---
  etkilesimKur() {
    const l = this.etkiles = [], s = this.siradaki();
    for (const [ad, k] of Object.entries(this.npc)) { const g = this.gorevler.find((q) => q.v.veren === ad); l.push({ p: k.kok.position, r: 2.4, npc: k, ad, metin: () => (ad === 'piksel' && this.bekleyenAda() ? 'Köprüyü aç: 30 saniye dayan' : ad === 'piksel' && this.bekleyenFinal() ? 'Kristali doldur: son savunma' : g && !this.kayit.tamam(g.v.id) ? `${KISI[ad][0]} ile konuş` : g ? `${KISI[ad][0]}: görevi yeniden oyna` : `${KISI[ad][0]} ile sohbet et`), yap: () => (g ? this.gorevAc(g) : this.sohbet(ad)) }); }
    l.push({ p: v3.clone().set(5.2, 0, -5.4), r: 3, metin: () => 'Görev panosuna bak', yap: () => this.panoAc() });
    for (const m of this.kapsuller) if (m.visible) l.push({ p: m.position, r: 1.9, metin: () => 'Bilgi kapsülünü aç', yap: () => this.kapsulAc(m) });
    for (const k of KOPRU) { const a = ADA[k], [x, , z] = this.dunya.kopruYer(k, 0); l.push({ p: v3.clone().set(x - Math.sign(a.x) * 0.8, 0, z - Math.sign(a.z) * 0.8), r: 1.8, kosul: () => !this.dunya.kopru[k].acik, metin: () => 'Köprüye bak', yap: () => this.konusma([{ kim: 'piksel', metin: `${a.ad} köprüsü henüz kurulmadı. ${this.bekleyenAda() === k ? 'Kampüste benimle konuş, 30 saniye dayanırsan kurarım.' : s ? 'Önce sıradaki görevi tamamla.' : ''}` }]) }); }
  }
  hedefNokta() { const s = this.siradaki(); if (this.bekleyenFinal()) return this.npc.piksel; if (!s) return null; const st = this.dunya.istasyon(s.v.istasyon); if (!this.kayit.s.konustu.includes('giris') || this.bekleyenAda()) return this.npc.piksel; return this.npc[s.v.veren] || { kok: { position: v3.clone().set(st.x, st.y, st.z) } }; }

  // --- kapsuller ---
  kapsulKur() { this.kapsuller = this.evren.kapsuller.map((k) => { const m = this.varlik.mesh('kapsul'); m.position.set(ADA[k.ada].x + k.x, ADA[k.ada].y, ADA[k.ada].z + k.z); m.userData.k = k; this.sahne.add(m); return m; }); }
  kapsulGoster() { for (const m of this.kapsuller) m.visible = !this.kayit.s.kapsuller.includes(m.userData.k.id); }
  async kapsulAc(m) { const k = m.userData.k; this.ses.cal('topla'); this.oyuncu.k.tepki('incele', 1.2); this.kayit.ekle('kapsuller', k.id); m.visible = false; this.etkilesimKur(); await this.konusma([{ kim: 'piksel', metin: k.metin, dugme: 'Not aldım' }]); this.ui.bildir(`Bilgi kapsülü ${this.kayit.s.kapsuller.length} / ${this.evren.kapsuller.length}`); if (this.kayit.s.kapsuller.length === this.evren.kapsuller.length) this.rozet({ id: 'kasif', ad: 'Ada Kâşifi' }); }

  // --- konusma ---
  async konusma(satir, npc) {
    const once = this.mod; this.mod = 'mesgul'; this.girdi.acik = false; this.oyuncu.hiz = 0; this.oyuncu.hedef = null; let son = null;
    if (npc) { const a = this.oyuncu.p, b = npc.kok.position, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, yx = -dz / l, yz = dx / l, y = b.y; this.oyuncu.k.kok.rotation.y = Math.atan2(dx, dz); this.konusanNpc = npc; const s = Math.sign(yx * (this.kam.position.x - a.x) + yz * (this.kam.position.z - a.z)) || 1; this.kamera.odak([(a.x + b.x) / 2 + yx * 4.6 * s, y + 2, (a.z + b.z) / 2 + yz * 4.6 * s], [(a.x + b.x) / 2, y + 0.85, (a.z + b.z) / 2], 0.7, false); }
    await this.ui.konus(satir, (s) => { const k = s.kim === 'sergio' ? this.oyuncu.k : this.npc[s.kim]; if (son && son !== k) { son === this.oyuncu.k ? (this.oyuncu.poz = 'dur') : son.oyna('dur'); } if (k === this.oyuncu.k) { this.oyuncu.poz = s.poz || 'konus'; } else k?.oyna(s.poz || 'konus'); son = k; });
    this.oyuncu.poz = 'dur'; for (const k of Object.values(this.npc)) k.oyna('dur'); this.konusanNpc = null; if (npc && once === 'kesif') this.kamera.serbest(0.7); this.mod = once; this.girdi.acik = once === 'kesif'; this.girdi.kare();
  }
  async sohbet(ad) { if (ad === 'piksel' && this.bekleyenAda()) return this.yolAc(); if (ad === 'piksel' && this.bekleyenFinal()) { await this.yolAc(); await this.final(); this.etkilesimKur(); return this.kesfe(); } const l = this.evren.sohbet[ad], i = (this.sohbetNo ??= {})[ad] = ((this.sohbetNo[ad] ?? -1) + 1) % l.length; await this.konusma([{ kim: ad, metin: l[i] }], this.npc[ad]); if (ad === 'piksel' && !this.kayit.s.konustu.includes('giris')) await this.giris(); }
  async giris() {
    const s = this.siradaki(), ada = s && this.dunya.istasyon(s.v.istasyon).ada; await this.konusma([...this.evren.giris, { kim: 'piksel', metin: s ? `${KISI[s.v.veren][0]} seni ${ADA[ada].ad}'nda bekliyor. Köprüyü şimdi kuruyorum!` : 'Adalar şu an dengede. Kapsülleri arayabilirsin.', dugme: s ? 'Gidelim' : 'Tamam' }], this.npc.piksel); this.kayit.ekle('konustu', 'giris'); if (ada) { this.kayit.ekle('kopruler', ada); await this.kopruGoster([ada]); } this.etkilesimKur();
  }
  async kopruGoster(l) {
    const once = this.mod; this.mod = 'mesgul'; this.girdi.acik = false;
    for (const k of l) { if (this.dunya.kopru[k].acik) continue; const [x, y, z] = this.dunya.kopruYer(k, 0.5), a = ADA[k]; this.kamera.odak([x + (a.x ? -Math.sign(a.x) * 6 : 15), y + 9, z + (a.z ? -Math.sign(a.z) * 6 : 15)], [x, y, z], this.kayit.ayar.sakin ? 0.01 : 1.1, false); await this.bekle(0.7); this.dunya.kopruAc(k); await new Promise((r) => { this.dunya.kopruBitti = (b) => { if (b === k) r(); }; }); this.kayit.ekle('kopruler', k); await this.bekle(0.35); }
    this.kamera.serbest(0.9); this.mod = once; this.girdi.acik = once === 'kesif'; this.etkilesimKur();
  }
  bekle(s) { return new Promise((r) => (this.bekleyen ??= []).push([s, r])); }

  // --- gorev akisi ---
  async gorevAc(g, dogrudan = false) {
    const v = g.v, npc = this.npc[v.veren]; if (this.mod === 'mesgul' || this.mod === 'gorev') return; this.mod = 'kesif'; const tekrar = this.kayit.tamam(v.id);
    if (!this.kayit.s.konustu.includes('giris')) this.kayit.ekle('konustu', 'giris'); const ada = this.dunya.istasyon(v.istasyon).ada; if (!this.dunya.kopru[ada].acik) { this.dunya.kopruAc(ada, true); this.kayit.ekle('kopruler', ada); }
    if (dogrudan) { const p = npc.kok.position; this.oyuncu.koy(p.x + 1.7, p.z + 1.2, -2); }
    await this.konusma(v.tanitim, npc); this.mod = 'gorev'; this.aktif = g; this.girdi.acik = false; this.oyuncu.kilit = true; this.ses.bolge = 'gorev'; const yer = this.oyuncu.p.clone(); this.elmas.visible = false; npc.kok.visible = !v.npcGizle; for (const q of this.gorevler) q.g.visible = q === g; // ayni adadaki oteki duzenek gorunume girmesin
    let sonuc = null; try { sonuc = await g.calistir(); } catch (e) { console.error(e); this.ui.bildir('Görevde beklenmeyen bir hata oldu. İlerlemen kaydedildi, yeniden deneyebilirsin.', 6000); }
    this.aktif = null; this.oyuncu.kilit = false; this.oyuncu.poz = 'dur'; this.oyuncu.koy(yer.x, yer.z, this.oyuncu.k.kok.rotation.y); npc.kok.visible = true; for (const q of this.gorevler) q.g.visible = true; this.ses.bolge = ada;
    if (!sonuc) { if (tekrar) g.calisir(); this.kamera.serbest(); this.mod = 'kesif'; this.girdi.acik = true; this.girdi.kare(); return; }
    g.calisir(); this.kayit.gorevBitti(v.id, sonuc); this.ses.cal('bitti'); this.mod = 'kesif'; this.oyuncu.k.tepki('kutla', 2.4); await this.konusma(v.bitis, npc);
    this.rozetSira = []; if (!tekrar) this.dengeYaz(); if (v.rozet) this.rozet(v.rozet); if (sonuc.tahmin !== null) this.rozet({ id: 'tahminci', ad: 'Cesur Tahminci' }); if (sonuc.ipucu === 0 && !sonuc.birlikte) this.rozet({ id: 'kendi-yolum', ad: 'Kendi Yolum' });
    this.etkilesimKur(); if (!tekrar) await this.yolAc(v); if (!tekrar && !this.siradaki()) { await this.final(); this.etkilesimKur(); } this.ozet(v, sonuc, tekrar); const l = this.rozetSira; this.rozetSira = null; this.rozetBildir(l);
  }
  // Gorev -> yeni guc -> 30 saniye dayan -> siradaki adanin koprusu. Ayardan kapatilabilir; acik kopruler hic kapanmaz
  async yolAc(v) {
    let sonuc; const n = this.biten(), ada = this.bekleyenAda(), son = !this.siradaki(), ayar = this.kayit.ayar.savunma; if (!ada && !son) return; const ac = async () => { if (!ada) return; this.kayit.ekle('kopruler', ada); await this.kopruGoster([ada]); await this.adaDuyur(ada, sonuc); }; if (ayar === 'kapali') return ac();
    const yer = this.oyuncu.p.clone(), kam = this.kamera.yaw, ilk = !this.kayit.s.konustu.includes('savunma'), dok = this.girdi.dokunmatik || this.kayit.ayar.tahta; if (v) { this.mod = 'mesgul'; this.girdi.acik = false; this.oyuncu.hiz = 0; this.oyuncu.k.tepki('kutla', 2.4); await this.ui.gucKazan(GUC, Math.min(n, 4), v.odul.arac, this.gucTus(GUC[Math.min(n, 4) - 1])); this.mod = 'kesif'; } await this.konusma([...(ilk && n > 1 ? [{ kim: 'piksel', metin: `Görevlerden kazandığın güçler hazır: ${GUC.slice(0, n).map((q) => q.ad.toLocaleLowerCase('tr')).join(', ')}.` }] : []), { kim: 'piksel', metin: son ? 'Kristal doluyor ama bozuk robotların en büyüğü geliyor. 30 saniye dayan, hepsini onaralım!' : `${ADA[ada].ad} köprüsü için kristalin dolması gerek. Bozuk robotlar rahat vermiyor: 30 saniye dayan!`, dugme: ilk ? 'Nasıl?' : 'Hazırım' }, ...(ilk ? [{ kim: 'piksel', metin: dok ? 'Kumandayla yürü. Işın robotları onarır, Takla vuruşlardan kaçırır.' : 'Yürü: WASD. Işın: fare ya da F. Takla: Q. Işın robotları onarır, takla vuruşlardan kaçırır.', dugme: 'Hazırım' }] : [])]); this.kayit.ekle('konustu', 'savunma');
    const perde = $('#perde').classList; let kolay = ayar === 'kolay' || (ilk && n > 2), kayip = 0; // ilk kez ileri turda karsilasan yumusak baslar
    for (;;) {
      this.mod = 'mesgul'; this.ui.istem(null); perde.add('kapali'); await this.bekle(0.3); const soz = this.savunma.oyna(n, this.kayit.sinif, kolay, ada || 'merkez'); this.mod = 'savunma'; this.girdi.acik = true; this.girdi.kare(); perde.remove('kapali'); sonuc = await soz; this.mod = 'mesgul'; this.girdi.acik = false; this.oyuncu.k.kok.visible = true; if (sonuc === 'kazandi') { if (ada) this.kayit.ekle('kopruler', ada); this.ses.cal('bitti'); this.oyuncu.k.tepki('kutla', 1.6); await this.bekle(1.3); break; } if (sonuc === 'kaybetti') kayip++;
      const c = await this.savunmaSor(sonuc, kayip, kolay, son); if (c === 'gec' || c === 'sonra') { sonuc = c; break; } if (c === 'kolay') kolay = true;
    }
    perde.add('kapali'); await this.bekle(0.3); this.savunma.kapat(); this.oyuncu.k.kok.visible = true; this.oyuncu.koy(yer.x, yer.z, 0); this.kamera.yaw = kam; this.kamera.egim = 0.36; this.kamera.uzak = this.kamera.uzakSimdi = 8; await this.bekle(0.1); perde.remove('kapali');
    if (sonuc !== 'sonra') await ac(); if (sonuc === 'kazandi') { if (!ada) { this.mod = 'mesgul'; this.girdi.acik = false; await this.ui.duyuru({ ust: 'Dayandın!', simge: ikon(GUC[3].cizim), baslik: 'Kristal doldu', satirlar: [this.savunma.ozet()], alt: this.savunma.skorEl() }); } this.rozet({ id: 'dayanikli', ad: 'Kristal Koruyucusu' }); } this.mod = 'kesif'; this.girdi.acik = true; this.girdi.kare(); this.etkilesimKur();
  }
  // Acilan ada karti: kopru kurulduktan sonra cikar
  async adaDuyur(ada, sonuc) {
    const s = this.siradaki(); this.mod = 'mesgul'; this.girdi.acik = false; this.oyuncu.k.tepki('kutla', 2);
    await this.ui.duyuru({ ust: 'Yeni ada açıldı:', simge: ikon('M4 25 C9 18 16 20 21 17 V9 L33 13 L24 17 V18 C31 19 40 18 44 25 C38 29 34 39 25 45 C16 40 10 30 4 25 Z'), baslik: ADA[ada].ad, satirlar: [`${KISI[s.v.veren][0]} seni bekliyor: ${s.v.baslik}.`, sonuc === 'kazandi' ? `Dayandın! ${this.savunma.ozet()}` : 'Köprü hazır, turuncu işareti izle.'], alt: sonuc === 'kazandi' ? this.savunma.skorEl() : '', dugme: 'Gidelim', renk: ADA[ada].acikRenk }); this.mod = 'kesif'; this.girdi.acik = true; this.girdi.kare();
  }
  // Rekorlar ve kopruden bagimsiz antrenman turu
  rekorBolumu(n) {
    const r = this.kayit.veri.rekor || {}, l = [1, 2, 3, 4].filter((t) => r[t]), ac = n > 0 && this.kayit.ayar.savunma !== 'kapali' && !this.bekleyenAda() && !this.bekleyenFinal(); if (!l.length && !ac) return '';
    return h('div', { sinif: 'rekorlar' }, h('h3', {}, 'Savunma rekorların'), l.length ? h('p', {}, l.map((t) => `${t}. tur: ${sayi(r[t].puan)} puan, kombo x${Math.max(1, r[t].kombo)}`).join('. ') + '.') : '', ac ? h('button', { type: 'button', sinif: 'ana', onclick: () => { this.ses.baslat(); this.ui.ekranSil(); this.antrenman(n); } }, 'Rekor dene') : '');
  }
  async antrenman(n) {
    const perde = $('#perde').classList, yer = this.oyuncu.p.clone(), kam = this.kamera.yaw, s = this.siradaki(), tema = s ? this.dunya.istasyon(s.v.istasyon).ada : 'merkez'; this.mod = 'mesgul'; this.girdi.acik = false; this.ui.istem(null); perde.add('kapali'); await this.bekle(0.3);
    const soz = this.savunma.oyna(n, this.kayit.sinif, this.kayit.ayar.savunma === 'kolay', tema); this.mod = 'savunma'; this.girdi.acik = true; this.girdi.kare(); perde.remove('kapali'); const c = await soz; this.mod = 'mesgul'; this.girdi.acik = false; if (c === 'kazandi') { this.ses.cal('bitti'); this.oyuncu.k.tepki('kutla', 1.6); await this.bekle(1.2); }
    perde.add('kapali'); await this.bekle(0.3); this.savunma.kapat(); this.oyuncu.k.kok.visible = true; this.oyuncu.koy(yer.x, yer.z, 0); Object.assign(this.kamera, { yaw: kam, egim: 0.36, uzak: 8, uzakSimdi: 8 }); await this.bekle(0.1); perde.remove('kapali');
    if (c !== 'birakti') await this.ui.duyuru({ ust: c === 'kazandi' ? 'Dayandın!' : 'Enerjin bitti', simge: ikon(GUC[Math.min(n, 4) - 1].cizim), baslik: this.savunma.yeniRekor ? 'Yeni rekor!' : 'Rekor denemesi', satirlar: [this.savunma.ozet()], alt: this.savunma.skorEl(), dugme: 'Tamam' }); this.kesfe(); this.kamera.odakta = this.kamera.gecis = null;
  }
  // Gucun hangi tusla kullanildigi; bu cihaza gore
  gucTus(g) { const dok = this.girdi.dokunmatik && !this.kayit.ayar.tahta, t = this.kayit.ayar.tahta; if (!g.tus.length) return 'Savunmada kendiliğinden çalışır.'; return g.tus[0] === 'ates' ? (t ? 'Savunmada ışın kendiliğinden atılır.' : dok ? 'Savunmada Işın düğmesine bas.' : 'Savunmada fare ya da F ile ışın at.') : dok || t ? 'Takla düğmesine bas.' : 'Q ile takla at.'; }
  savunmaSor(sonuc, kayip, kolay, son) {
    this.mod = 'ekran';
    return new Promise((c) => { const kapat = () => { if (son) return; this.ui.ekranSil(); c('sonra'); }, b = (ad, d, s) => h('button', { type: 'button', sinif: s, onclick: () => { this.ses.cal('sec'); this.ui.ekranSil(); c(d); } }, ad), w = this.ui.pencere(sonuc === 'kaybetti' ? 'Enerjin bitti' : 'Ara verdin', kapat, h('p', {}, sonuc === 'kaybetti' ? `${this.savunma.ozet()} Gücün, rozetlerin ve görevlerin duruyor. Hemen yeniden deneyebilirsin.` : 'Kristal seni bekliyor. İstediğin zaman dönebilirsin.'), sonuc === 'kaybetti' ? this.savunma.skorEl() : '', h('div', { sinif: 'ayar' }, b('Yeniden dene', 'dene', 'ana'), kolay ? '' : b('Kolaylaştırıp dene', 'kolay'), kayip >= 2 || son ? b(son ? 'Geç, finale git' : 'Geç, köprüyü kur', 'gec') : '', son ? '' : b('Sonra denerim', 'sonra'))); w.classList.add('dar'); this.ui.ekran(w, { kapat }); });
  }
  // Sinifin butun gorevleri bitince: herkes kristalin basinda
  async final() {
    this.kayit.ekle('konustu', 'final');
    this.mod = 'mesgul'; this.girdi.acik = false; const perde = $('#perde').classList, eski = Object.values(this.npc).map((k) => [k, k.kok.position.clone(), k.kok.rotation.y]); perde.add('kapali'); await this.bekle(0.35);
    this.finalde = true; const yer = { piksel: [-2, 4.9], brokoli: [1.9, 4.9], limon: [3.7, 5.2], havuc: [5.4, 5.8], patlican: [7, 6.6] }; for (const [ad, [x, z]] of Object.entries(yer)) { const k = this.npc[ad]; k.kok.position.set(x, 0, z); k.kok.rotation.y = (2.4 - x) * 0.09; k.oyna('kutla'); } this.dunya.d = 0; this.oyuncu.koy(0, 5.1, 0); this.oyuncu.poz = 'kutla'; this.kamera.odak([2.4, 3.4, 15], [2.4, 0.9, 3], 0.01, false); await this.bekle(0.2); perde.remove('kapali'); this.ses.cal('bitti'); await this.bekle(2.2); await this.konusma(this.evren.final);
    perde.add('kapali'); await this.bekle(0.35); for (const [k, p, y] of eski) { k.kok.position.copy(p); k.kok.rotation.y = y; k.oyna('dur'); } this.finalde = false; this.oyuncu.koy(0.6, 7.5, 0.5); this.kamera.serbest(0.01); await this.bekle(0.1); perde.remove('kapali');
  }
  // Rozet hemen kaydedilir; gorev sonunda bildirimi duyuru kartlari ve savunma bitene kadar bekler
  rozet(r) { if (!this.kayit.ekle('rozetler', r.id)) return; if (this.rozetSira) this.rozetSira.push(r.ad); else this.rozetBildir([r.ad]); }
  rozetBildir(l) { if (!l?.length) return; this.ses.cal('topla'); for (const ad of l) this.ui.bildir(`Yeni rozet: ${ad}`, 4200); }
  ozet(v, s, tekrar) {
    const kapat = () => { this.ui.ekranSil(); this.kesfe(); }, yol = s.birlikte ? 'Zor kısmı birlikte çözdünüz. İstersen aynı görevi bir kez de kendin dene.' : s.ipucu ? `${s.ipucu} ipucu kullanarak çözdün.` : 'Hiç ipucu kullanmadan çözdün.'; this.mod = 'ekran'; this.girdi.acik = false;
    const w = this.ui.pencere(`${v.baslik} tamamlandı`, kapat, h('p', {}, v.amac + '.'), h('div', {}, h('h3', {}, 'Kullandığın kavramlar'), h('ul', { sinif: 'kavramlar', style: 'margin-top:8px' }, v.kavramlar.map((k) => h('li', {}, k)))), h('p', {}, yol + (s.tahmin === false ? ' Tahminin tutmadı ama ölçerek doğrusunu buldun.' : '')), h('p', {}, h('b', {}, tekrar ? 'Aracın: ' : 'Yeni araç: '), v.odul.arac, tekrar ? '' : `. Gücü: ${GUC[Math.min(this.biten(), 4) - 1].ad}`), h('div', { sinif: 'grup' }, h('button', { type: 'button', sinif: 'ana', autofocus: true, onclick: kapat }, 'Adalara dön'))); w.classList.add('dar'); this.ui.ekran(w, { kapat });
  }

  // --- menuler ---
  kesfe() { this.mod = 'kesif'; this.girdi.acik = true; this.girdi.kare(); this.kamera.serbest(0.9); this.ses.baslat(); if (!this.kayit.s.konustu.includes('giris') && !this.girisAcildi) { this.girisAcildi = true; this.bekle(1).then(() => { if (this.mod === 'kesif' && !this.kayit.s.konustu.includes('giris')) this.giris(); }); } }
  anaMenu() {
    this.mod = 'menu'; this.girdi.acik = false; const n = this.kayit.sinif, var_ = n && this.icerik[n], b = (ad, f, s) => h('button', { type: 'button', sinif: s, onclick: () => { this.ses.baslat(); this.ses.cal('sec'); f(); } }, ad);
    this.ui.ekran(h('div', { sinif: 'anamenu' }, h('h1', {}, KARAKTER, h('span', {}, ALTBASLIK)), h('p', {}, 'Bozulan bilim aletlerini ölçerek, deneyerek ve tasarlayarak çalıştır. Adaların dengesini geri getir.'),
      h('div', { sinif: 'liste' }, var_ ? b(`Devam et: ${n}. sınıf`, () => { this.ui.ekranSil(); this.yereDon(); this.kesfe(); }, 'ana') : b('Oyuna başla', () => this.sinifSec(), 'ana'), var_ && b('Sınıf değiştir', () => this.sinifSec()), b('Rozetler ve güçler', () => this.rozetler(() => this.anaMenu())), b('Ayarlar', () => this.ayarlar(() => this.anaMenu())), b('Öğretmen', () => this.ogretmen(() => this.anaMenu())))), { sinif: 'menu' });
  }
  sinifSec() {
    const geri = () => this.anaMenu(), kutu = (n) => { const ic = this.icerik[n], g = ic?.gorevler.filter((q) => q.durum === 'hazir') || [], bit = g.filter((q) => this.kayit.veri.siniflar[n]?.gorevler[q.id]?.tamam).length; return h('button', { type: 'button', sinif: n === this.kayit.sinif ? 'secili' : '', disabled: !g.length, onclick: async () => { this.ses.cal('sec'); if (!(await this.sinifYukle(n))) return; this.girisAcildi = false; this.dondu = true; this.oyuncu.koy(0.6, 7.5, 0.5); this.kamera.yaw = 0.35; this.ui.ekranSil(); this.kesfe(); } }, h('b', {}, String(n)), h('small', {}, g.length ? g.map((q) => q.baslik).join(', ') : 'Hazırlanıyor'), g.length ? h('small', {}, [...new Set(g.map((q) => q.ders))].join(', ')) : '', bit ? h('em', {}, `${bit} / ${g.length} tamam`) : ''); };
    this.ui.ekran(this.ui.pencere('Kaçıncı sınıftasın?', geri, h('div', { sinif: 'sinifgrup' }, h('h2', {}, 'Ortaokul'), h('div', { sinif: 'siniflar' }, SINIFLAR.slice(0, 4).map(kutu))), h('div', { sinif: 'sinifgrup' }, h('h2', {}, 'Lise'), h('div', { sinif: 'siniflar' }, SINIFLAR.slice(4).map(kutu))), h('p', {}, 'İstediğin zaman değiştirebilirsin. Her sınıfın ilerlemesi ayrı saklanır.')), { kapat: geri });
  }
  duraklat() {
    this.mod = 'ekran'; this.girdi.acik = false; const don = () => { this.ui.ekranSil(); this.kesfe(); }, b = (ad, f, s) => h('button', { type: 'button', sinif: s, onclick: () => { this.ses.cal('sec'); f(); } }, ad), geri = () => this.duraklat();
    const w = this.ui.pencere('Menü', don, h('div', { sinif: 'ayar' }, b('Oyuna dön', don, 'ana'), b('Harita', () => this.harita(geri)), b('Görevler', () => this.panoAc(geri)), b('Rozetler ve güçler', () => this.rozetler(geri)), b('Ayarlar', () => this.ayarlar(geri)), b('Ana menü', () => this.anaMenu()))); w.classList.add('dar'); this.ui.ekran(w, { kapat: don });
  }
  harita(kapat = () => { this.ui.ekranSil(); this.kesfe(); }) {
    this.mod = 'ekran'; this.girdi.acik = false; const yer = (k) => [50 + ADA[k].x / 55 * 33, 50 + ADA[k].z / 55 * 36], burada = this.dunya.adada(this.oyuncu.p.x, this.oyuncu.p.z), s = this.siradaki(), hedef = s && this.dunya.istasyon(s.v.istasyon).ada, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    for (const k of KOPRU) { const [x, y] = yer(k), l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); for (const [a, b] of Object.entries({ x1: 50, y1: 50, x2: x, y2: y, stroke: '#8a5a36', 'stroke-width': 1.4, 'stroke-dasharray': this.dunya.kopru[k].acik ? '0' : '1.5 2.2', opacity: this.dunya.kopru[k].acik ? 1 : 0.4 })) l.setAttribute(a, b); svg.append(l); }
    const git = async (k) => { this.ses.cal('sec'); this.ui.ekranSil(); $('#perde').classList.add('kapali'); await new Promise((r) => setTimeout(r, 300)); const a = ADA[k]; this.oyuncu.koy(a.x - Math.sign(a.x) * 11.5 + (k === 'merkez' ? 1 : 0), a.z - Math.sign(a.z) * 11.5 + (k === 'merkez' ? 7.5 : 0), Math.atan2(Math.sign(a.x), Math.sign(a.z))); this.kamera.yaw = k === 'merkez' ? 0.3 : Math.atan2(-Math.sign(a.x), -Math.sign(a.z)); this.kamera.odakta = null; this.kamera.gecis = null; $('#perde').classList.remove('kapali'); this.kesfe(); };
    this.ui.ekran(this.ui.pencere('Harita', kapat, h('div', { sinif: 'harita' }, svg, Object.keys(ADA).map((k) => { const [x, y] = yer(k), ac = k === 'merkez' || this.dunya.kopru[k].acik; return h('button', { type: 'button', style: `left:${x}%;top:${y}%`, sinif: k === burada ? 'burada' : '', disabled: !ac, onclick: () => git(k) }, ADA[k].ad, h('small', {}, k === burada ? 'Buradasın' : !ac ? 'Köprü kurulmadı' : k === hedef ? 'Sıradaki görev burada' : 'Buraya git')); })), h('p', {}, s ? `Sıradaki görev: ${s.v.baslik}, ${ADA[hedef].ad}.` : 'Bu sınıfın bütün görevleri tamam.')), { kapat, ad: 'harita' });
  }
  panoAc(kapat = () => { this.ui.ekranSil(); this.kesfe(); }) {
    this.mod = 'ekran'; this.girdi.acik = false; const s = this.siradaki();
    this.ui.ekran(this.ui.pencere(`${this.kayit.sinif}. sınıf görevleri`, kapat, ...this.gorevler.map((g) => { const k = this.kayit.gorev(g.v.id); return h('div', { sinif: 'kart' }, h('div', { sinif: 'satir' }, h('div', {}, h('h3', {}, g.v.baslik), h('p', {}, g.v.amac + '.'), h('small', {}, `${g.v.ders}, ${g.v.konu}. ${ADA[this.dunya.istasyon(g.v.istasyon).ada].ad}. Yaklaşık ${g.v.sure}.`)), k?.tamam ? h('b', { style: 'color:var(--yaprak)' }, 'Tamam') : g === s ? h('b', { style: 'color:var(--mercan)' }, 'Sırada') : '')); }), h('div', { sinif: 'kart' }, h('h3', {}, 'Bilgi kapsülleri'), h('p', {}, `${this.kayit.s.kapsuller.length} / ${this.evren.kapsuller.length} kapsül bulundu. Her adada saklı kapsüller var.`), this.kayit.s.kapsuller.length ? h('ul', { sinif: 'kavramlar' }, this.evren.kapsuller.filter((q) => this.kayit.s.kapsuller.includes(q.id)).map((q) => h('li', {}, q.baslik))) : '')), { kapat });
  }
  rozetler(kapat) {
    const l = [...Object.values(this.icerik).flatMap((c) => c.gorevler.filter((g) => g.rozet && g.durum === 'hazir').map((g) => ({ ...g.rozet, nasil: `${g.rozet.nasil} (${c.sinif}. sınıf)` }))), { id: 'tahminci', ad: 'Cesur Tahminci', nasil: 'Deneyden önce tahminini söyle' }, { id: 'kendi-yolum', ad: 'Kendi Yolum', nasil: 'Bir görevi ipucu almadan bitir' }, { id: 'kasif', ad: 'Ada Kâşifi', nasil: 'Bütün bilgi kapsüllerini bul' }, { id: 'dayanikli', ad: 'Kristal Koruyucusu', nasil: 'Görevler arasındaki savunmada 30 saniye dayan' }], v = this.kayit.veri.rozetler;
    const n = this.kayit.sinif ? Math.min(this.biten(), GUC.length) : 0; this.ui.ekran(this.ui.pencere('Rozetler ve güçler', kapat, h('h3', {}, this.kayit.sinif ? `Güçlerin: ${n} / ${GUC.length}` : 'Güçler'), h('div', { sinif: 'gucliste' }, GUC.map((g, i) => h('div', { sinif: 'guc' + (i < n ? ' var' : '') }, ikon(g.cizim), h('div', {}, h('b', {}, g.ad), h('small', {}, i < n ? `${g.aciklama} ${this.gucTus(g)}` : `${i + 1}. görevi bitirince kazanılır.`))))), this.rekorBolumu(n), h('h3', {}, 'Rozetler'), h('p', {}, `${l.filter((r) => v.includes(r.id)).length} / ${l.length} rozet kazandın.`), h('div', { sinif: 'rozetler' }, l.map((r) => h('div', { sinif: 'rozet' + (v.includes(r.id) ? ' var' : '') }, h('b', {}, r.ad), h('small', {}, (v.includes(r.id) ? 'Kazanıldı. ' : '') + r.nasil))))), { kapat });
  }
  ayarlar(kapat) {
    const a = this.kayit.ayar, uyg = () => { this.kayit.yaz(); this.ayarUygula(); }, satir = (ad, alt, e) => h('div', { sinif: 'satir' }, h('span', {}, ad, alt && h('small', {}, alt)), e), ses = (k) => { const r = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: a[k], 'aria-label': k }); const c = () => r.style.setProperty('--dolu', r.value * 100 + '%'); c(); r.addEventListener('input', () => { a[k] = +r.value; c(); uyg(); }); r.addEventListener('change', () => { if (k === 'efekt') this.ses.cal('dogru'); }); return r; };
    const sec = (k, l) => { const g = h('div', { sinif: 'grup' }, l.map(([d, ad]) => h('button', { type: 'button', 'aria-pressed': String(a[k] === d), onclick: (e) => { a[k] = d; g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); uyg(); if (k === 'kalite') this.kalite.uygula(); } }, ad))); return g; }, evet = [[false, 'Kapalı'], [true, 'Açık']];
    const tr = Ses.turkceVar();
    this.ui.ekran(this.ui.pencere('Ayarlar', kapat, h('div', { sinif: 'ayar' }, satir('Müzik', '', ses('muzik')), satir('Ses efektleri', '', ses('efekt')), tr ? satir('Metinleri sesli oku', 'Cihazının Türkçe sesini kullanır', sec('seslendir', evet)) : satir('Metinleri sesli oku', 'Bu cihazda Türkçe okuma sesi bulunamadı', ''), satir('Görüntü kalitesi', 'Oto, cihazın hızına göre ayarlar', sec('kalite', [['oto', 'Oto'], ['dusuk', 'Düşük'], ['orta', 'Orta'], ['yuksek', 'Yüksek']])), satir('Yazı boyutu', '', sec('yazi', [[1, 'Normal'], [1.15, 'Büyük'], [1.3, 'Çok büyük']])), satir('Yüksek karşıtlık', '', sec('karsitlik', evet)), satir('Azaltılmış hareket', 'Kamera geçişlerini ve sallanmaları keser', sec('sakin', evet)), satir('Akıllı tahta modu', 'Büyük düğmeler, yere dokunarak yürüme', sec('tahta', evet)), satir('Kontroller kutusu', 'Tuşları ekranın köşesinde gösterir', sec('kontrol', [['acik', 'Açık'], ['kucuk', 'Küçük'], ['kapali', 'Kapalı']])), satir('30 saniyelik savunma', 'Görevler arasında. Kapalıyken köprüler hemen kurulur', sec('savunma', [['normal', 'Normal'], ['kolay', 'Kolay'], ['kapali', 'Kapalı']])))), { kapat });
  }
  ogretmen(kapat) {
    const indir = () => { const u = URL.createObjectURL(new Blob([this.kayit.disari()], { type: 'application/json' })); h('a', { href: u, download: 'bilim-adalari-ilerleme.json' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }, dosya = h('input', { type: 'file', accept: 'application/json', hidden: true, onchange: async (e) => { try { this.kayit.iceri(JSON.parse(await e.target.files[0].text())); this.kayit.yaz(); if (this.kayit.sinif) await this.sinifYukle(this.kayit.sinif); this.oyuncu.koy(0.6, 7.5, 0.5); this.dondu = false; this.kalite.uygula(); this.ayarUygula(); this.ui.bildir('İlerleme yüklendi'); this.ogretmen(kapat); } catch (err) { this.ui.bildir('Yüklenemedi: ' + err.message, 5000); } } }); let onay = false;
    const kart = (c) => c.gorevler.filter((g) => g.durum === 'hazir').map((g) => h('div', { sinif: 'kart' }, h('div', { sinif: 'satir' }, h('div', {}, h('h3', {}, `${c.sinif}. sınıf: ${g.baslik}`), h('p', {}, h('b', {}, `${g.kazanim.kod} `), g.kazanim.metin), h('small', {}, `${g.ders}, ${g.unite}. ${c.program}. Yaklaşık ${g.sure}.`)), h('button', { type: 'button', sinif: 'ana', onclick: async () => { this.ses.baslat(); if (!(await this.sinifYukle(c.sinif))) return; this.ui.ekranSil(); this.kesfe(); this.kayit.ekle('konustu', 'giris'); this.gorevAc(this.gorevler.find((q) => q.v.id === g.id), true); } }, 'Başlat'))));
    this.ui.ekran(this.ui.pencere('Öğretmen', kapat, h('p', {}, 'Bir görevi doğrudan sınıfça oynatabilirsin. İlerleme yalnızca bu cihazda tutulur, öğrenci adı istenmez.'), h('div', { sinif: 'satir' }, h('span', {}, 'Görevler arasındaki 30 saniyelik savunma'), (() => { const g = h('div', { sinif: 'grup' }), ciz = () => g.replaceChildren(...[['normal', 'Normal'], ['kolay', 'Kolay'], ['kapali', 'Kapalı']].map(([d, ad]) => h('button', { type: 'button', 'aria-pressed': String(this.kayit.ayar.savunma === d), onclick: () => { this.kayit.ayar.savunma = d; this.kayit.yaz(); ciz(); } }, ad))); ciz(); return g; })()), ...SINIFLAR.flatMap((n) => (this.icerik[n] ? kart(this.icerik[n]) : [])), h('div', { sinif: 'grup' }, h('button', { type: 'button', onclick: indir }, 'İlerlemeyi indir'), h('button', { type: 'button', onclick: () => dosya.click() }, 'İlerleme yükle'), dosya, this.kayit.sinif ? h('button', { type: 'button', onclick: async (e) => { if (!onay) { onay = true; e.target.textContent = `Emin misin? ${this.kayit.sinif}. sınıf silinsin`; return; } this.kayit.sinifSil(); await this.sinifYukle(this.kayit.sinif); this.oyuncu.koy(0.6, 7.5, 0.5); this.ui.bildir('Sınıf ilerlemesi sıfırlandı'); this.ogretmen(kapat); } }, `${this.kayit.sinif}. sınıf ilerlemesini sıfırla`) : '')), { kapat });
  }
  ayarUygula() { const a = this.kayit.ayar, c = document.documentElement.classList; document.documentElement.style.setProperty('--o', a.yazi * (a.tahta ? 1.3 : 1)); c.toggle('karsitlik', a.karsitlik); c.toggle('sakin', a.sakin); c.toggle('tahta', a.tahta); this.girdi.tahta = a.tahta; this.dokunmatikYaz(); this.ses.guncelleAyar(); }
  dokunmatikYaz() { document.documentElement.classList.toggle('dokunmatik', this.girdi.dokunmatik && !this.kayit.ayar.tahta); }

  olaylar() {
    const t = (id, f) => $(id).addEventListener('click', () => { this.ses.cal('sec'); f(); $(id).blur(); }); t('#d-harita', () => this.harita()); t('#d-menu', () => this.duraklat());
    $('#d-zipla').addEventListener('pointerdown', (e) => { e.preventDefault(); this.girdi.eylemler.add('zipla'); }); $('#d-takla').addEventListener('pointerdown', (e) => { e.preventDefault(); this.girdi.eylemler.add('takla'); }); $('#d-ates').addEventListener('pointerdown', (e) => { e.preventDefault(); this.girdi.atesD = true; this.atesId = e.pointerId; }); for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, (e) => { if (t === 'blur' || e.pointerId === this.atesId) this.girdi.atesD = false; }); $('#d-etkiles').addEventListener('click', () => this.girdi.eylemler.add('etkiles')); this.girdi.dinle.push(() => this.dokunmatikYaz());
    addEventListener('keydown', (e) => { if (e.code === 'Escape') { if (this.ui.ekranKapat) { this.ui.ekranKapat(); e.preventDefault(); } else if (this.mod === 'gorev') this.aktif?.cikSor(); else if (this.mod === 'savunma') this.savunma.bitir('birakti'); else if (this.mod === 'kesif') this.duraklat(); this.girdi.eylemler.delete('geri'); } if (this.aktif?.acik && !e.repeat && !e.ctrlKey && !e.metaKey && !this.ui.ekranKapat) { if (e.code === 'KeyV') this.aktif.aciSonraki(); if (e.code === 'KeyR') this.aktif.filmIzle(); } if (e.code === 'KeyM' && this.ui.ekranAdi === 'harita' && !e.repeat) { this.ui.ekranKapat(); this.girdi.eylemler.clear(); } if (this.ui.diyalogIleri && !e.repeat && (e.code === 'KeyE' || (['Space', 'Enter'].includes(e.code) && !e.target.closest?.('button')))) { e.preventDefault(); this.ui.diyalogIleri(); this.girdi.eylemler.clear(); } });
    $('#diyalog').addEventListener('click', (e) => { if (!e.target.closest('button')) this.ui.diyalogIleri?.(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.konumYaz(); this.ses.ctx?.suspend(); } else this.ses.ctx?.resume(); });
  }
  // Kayitli konum hala yurunebilir bir yerse oyuncuyu oraya koyar
  yereDon() { const k = this.kayit.s.konum; if (this.dondu || !Array.isArray(k) || !k.every(Number.isFinite)) return; this.dondu = true; const ada = this.dunya.adada(...k); if (!ada || (ada !== 'merkez' && !this.dunya.kopru[ada].acik)) return; const dolu = this.dunya.engel.some((e) => !e.kapali && Math.hypot(e.x - k[0], e.z - k[1]) < e.r + 0.3); if (!dolu) return this.oyuncu.koy(k[0], k[1], Math.atan2(-k[0], -k[1])); const a = ADA[ada]; /* kayitli yere sonradan duzenek kurulmus: adanin girisine */ ada === 'merkez' ? this.oyuncu.koy(0.6, 7.5, 0.5) : this.oyuncu.koy(a.x - Math.sign(a.x) * 11.5, a.z - Math.sign(a.z) * 11.5, Math.atan2(Math.sign(a.x), Math.sign(a.z))); }
  konumYaz() { if (this.mod === 'kesif' && this.kayit.sinif) { this.kayit.s.konum = [this.oyuncu.p.x, this.oyuncu.p.z]; this.kayit.yaz(); } }

  // Isik, sis ve gok yakin adanin temasina yumusakca doner; gorevde deney renkleri bozulmasin diye isik notr kalir
  temaCiz(dt) {
    const p = this.oyuncu.p; let ad = this.temaZorla; if (!ad) { let en = 1e9; for (const [k, a] of Object.entries(ADA)) { const d = Math.hypot(p.x - a.x, p.z - a.z) - a.R; if (d < en) { en = d; ad = k; } } }
    const t = TEMA[ad], n = this.mod === 'gorev' ? TEMA.merkez : t, k = this.temaAd ? 1 - Math.exp(-dt * 1.6) : 1, u = this.dunya.gokU, c = this.renkT ??= new THREE.Color(); this.temaAd = ad;
    for (const [r, h_] of [[this.ortam.color, n.gok], [this.ortam.groundColor, n.yer], [this.gunes.color, n.gunes], [this.sahne.fog.color, t.sis], [u.ufuk.value, t.sis], [u.tepe.value, t.ust]]) r.lerp(c.set(h_), k);
  }
  // --- kare ---
  dokunYuru(t) { // yere ya da nesneye dokunarak yurume (tahta, tablet, fare)
    let en = 70, sec = null; for (const e of this.etkiles) { if (e.kosul && !e.kosul()) continue; v3.copy(e.p); v3.y += 1; if (v3.distanceTo(this.oyuncu.p) > 26) continue; v3.project(this.kam); if (v3.z > 1) continue; const d = Math.hypot((v3.x + 1) / 2 * innerWidth - t.x, (1 - v3.y) / 2 * innerHeight - t.y); if (d < en) { en = d; sec = e; } }
    if (sec) { const p = this.oyuncu.p, dx = p.x - sec.p.x, dz = p.z - sec.p.z, l = Math.hypot(dx, dz) || 1; if (l < sec.r) sec.yap(); else this.oyuncu.yuru(sec.p.x + dx / l * 1.5, sec.p.z + dz / l * 1.5, () => { if (this.mod === 'kesif') sec.yap(); }); return; }
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(t.x / innerWidth * 2 - 1, 1 - t.y / innerHeight * 2), this.kam); const q = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.oyuncu.p.y), v3); if (q && q.distanceTo(this.oyuncu.p) < 40 && this.dunya.zemin(q.x, q.z) !== null) this.oyuncu.yuru(q.x, q.z);
  }
  arenaYuru(t) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(t.x / innerWidth * 2 - 1, 1 - t.y / innerHeight * 2), this.kam); const q = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.oyuncu.p.y), v3); if (q) this.oyuncu.yuru(q.x, q.z); }
  kare(t) { const dt = Math.min(0.05, (t - this.son) / 1000 || 0); this.kalite.olc((t - this.son) / 1000); this.son = t; for (let i = 0; i < (this.tekrar || 1); i++) this.adim(dt); /* tekrar: yalnizca testlerde zamani hizlandirir */ this.renderer.render(this.sahne, this.kam); }
  adim(dt) {
    this.zaman = (this.zaman || 0) + dt; const { oyuncu: o, girdi: g } = this;
    if (this.bekleyen) for (const b of [...this.bekleyen]) if ((b[0] -= dt) <= 0) { this.bekleyen.splice(this.bekleyen.indexOf(b), 1); b[1](); }
    if (this.mod === 'kesif') {
      if (g.tik && (this.kayit.ayar.tahta || g.dokunmatik || true)) this.dokunYuru(g.tik); if (g.basildi('harita')) this.harita(); if (g.basildi('takla')) o.takla();
      let en = null, ed = 1e9; for (const e of this.etkiles) { if (e.kosul && !e.kosul()) continue; const d = Math.hypot(e.p.x - o.p.x, e.p.z - o.p.z); if (d < e.r && d < ed) { ed = d; en = e; } } this.ui.istem(en ? en.metin() : null); if (en && g.basildi('etkiles')) en.yap();
    }
    const kes = this.mod === 'kesif', sv = this.mod === 'savunma'; if (sv) { this.savunma.guncelle(dt); if (g.tik && this.kayit.ayar.tahta) this.arenaYuru(g.tik); } o.guncelle(dt, g, this.kamera.yaw);
    for (const [ad, k] of Object.entries(this.npc)) { const d = Math.hypot(k.kok.position.x - o.p.x, k.kok.position.z - o.p.z); if (this.konusanNpc === k || (d < 5 && this.mod !== 'gorev' && !this.finalde)) k.don(o.p.x, o.p.z, dt); }
    if (this.mod === 'menu') { const a = this.zaman * 0.06 + 0.5, dar = innerWidth < innerHeight; this.kamera.kam.position.set(o.p.x + Math.sin(a) * 6.2 - (dar ? 0 : 0), 2.6, o.p.z + Math.cos(a) * 6.2); const sx = dar ? 0 : -Math.cos(a) * 1.9, sz = dar ? 0 : Math.sin(a) * 1.9; this.kamera.bakis.set(o.p.x + sx, dar ? 0.4 : 1.35, o.p.z + sz); this.kam.lookAt(this.kamera.bakis); if (this.kam.view?.enabled) this.kam.clearViewOffset(); } else this.kamera.guncelle(dt, o.p, kes || sv ? g : null, sv ? [] : this.dunya.engel, this.kayit.ayar.sakin);
    this.temaCiz(dt); this.dunya.guncelle(dt, this.kam, this.kayit.ayar.sakin); this.aktif?.guncelle(dt); for (const q of this.gorevler) if (q !== this.aktif) q.bosta?.(dt);
    for (const m of this.kapsuller) if (m.visible) { m.rotation.y += dt * 0.9; m.position.y = ADA[m.userData.k.ada].y + 0.12 + Math.sin(this.zaman * 2 + m.position.x) * 0.08; }
    document.body.classList.toggle('hudsuz', !kes && !sv); this.hudCiz(kes, dt); const od = this.kamera.odakta && this.mod === 'gorev' ? this.kamera.odakta.bak : o.p; this.gunes.target.position.copy(od); const [gx, gy, gz] = this.aktif?.gunes || [-22, 44, 24]; this.gunes.position.set(od.x + gx, od.y + gy, od.z + gz); if (sv) g.kare(); this.kam.updateMatrixWorld(); this.ui.etiketCiz(this.kam, v3);
    if (kes && (this.sayac += dt) > 5) { this.sayac = 0; this.konumYaz(); const a = this.dunya.adada(o.p.x, o.p.z); if (a) this.ses.bolge = a; } g.kare();
  }
  // O an ise yarayan tuslar. Dokunmatikte dugmeler zaten ekranda; tahtada dokunma ipuclari
  kontrolCiz(kes) {
    const a = this.kayit.ayar, sv = this.mod === 'savunma'; if (a.kontrol === 'kapali' || !(kes || sv || this.aktif?.kbaz) || (this.girdi.dokunmatik && !a.tahta)) return this.ui.kontroller(null);
    const g = this.aktif, l = g ? (a.tahta ? null : [[['V'], 'Kamera açısı'], ...(g.filmVar ? [[['R'], 'Yeniden izle']] : []), [['Esc'], 'Görevden çık']]) : a.tahta ? (sv ? [[['Yere dokun'], 'Yürü'], [['Takla'], 'Vuruştan kaç']] : [[['Yere dokun'], 'Yürü'], [['Kişiye dokun'], 'Konuş'], [['Sürükle'], 'Etrafa bak']]) : sv ? [[['W', 'A', 'S', 'D'], 'Yürü'], [['Fare', 'F'], 'Işın'], [['Q'], 'Takla'], [['Esc'], 'Ara ver']] : [[['W', 'A', 'S', 'D'], 'Yürü'], [['E'], 'Konuş'], [['Boşluk'], 'Zıpla'], [['Q'], 'Takla'], [['M'], 'Harita']];
    this.ui.kontroller(l, a.kontrol, (d) => { a.kontrol = d; this.kayit.yaz(); });
  }
  kameraCiz() {
    const g = this.aktif; if (!g?.acik || !g.kbaz) return this.ui.kameraCiz(null); const W = innerWidth >= innerHeight * 0.95 ? innerWidth - this.kamera.panelPay() : innerWidth;
    this.ui.kameraCiz({ acilar: g.aciListe(), secili: g.aciAd, film: g.filmVar, izleniyor: !!g.kayitci?.oynuyor, dar: W < 620 * (this.kayit.ayar.tahta ? 1.3 : 1) * this.kayit.ayar.yazi || innerHeight < 480 }, (q) => g.aciSec(q), () => g.filmIzle());
  }
  hudCiz(kes) {
    this.kontrolCiz(kes); this.kameraCiz();
    const o = this.oyuncu, s = this.siradaki(), n = kes ? this.hedefNokta() : null, is = $('#isaret');
    if (kes) { const gir = this.kayit.s.konustu.includes('giris'); if (this.bekleyenFinal()) this.ui.hedef('Kristali doldur', 'Kampüste Piksel ile konuş, son savunma seni bekliyor'); else if (!s) this.ui.hedef('Bütün görevler tamam', `Bilgi kapsülleri: ${this.kayit.s.kapsuller.length} / ${this.evren.kapsuller.length}`); else if (!gir) this.ui.hedef('Piksel ile konuş', 'Turuncu işareti izle'); else if (this.bekleyenAda()) this.ui.hedef('Köprüyü aç', 'Kampüste Piksel ile konuş, 30 saniye dayan'); else this.ui.hedef(s.v.baslik, `${KISI[s.v.veren][0]} seni ${ADA[this.dunya.istasyon(s.v.istasyon).ada].ad}'nda bekliyor`); }
    this.elmas.visible = !!n && kes; is.hidden = true;
    if (n && kes) { const p = n.kok.position; this.elmas.position.set(p.x, p.y + 2.65 + Math.sin(this.zaman * 3) * 0.1, p.z); this.elmas.rotation.y = this.zaman * 2; const d = Math.hypot(p.x - o.p.x, p.z - o.p.z); if (d > 6) { v3.set(p.x, p.y + 2.9, p.z).project(this.kam); let x = v3.x, y = v3.y; const kk = $('#kontroller'), kb = kk.hidden ? null : kk.getBoundingClientRect(); if (v3.z > 1) { x = -x; y = -1; const m = Math.max(Math.abs(x), Math.abs(y), 0.01); x /= m; y /= m; } const X = Math.min(innerWidth - 50, Math.max(50, (x + 1) / 2 * innerWidth)), Y0 = Math.min(innerHeight - 90, Math.max(110, (1 - y) / 2 * innerHeight)), Y = kb && X < kb.right + 40 && Y0 > kb.top - 45 ? kb.top - 45 : Y0; is.hidden = false; is.style.transform = `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-50%)`; is.lastElementChild.textContent = `${sayi(d)} m`; } }
    const c = $('#cubuk'), q = this.girdi.cubuk; c.hidden = q.id === null || !(kes || this.mod === 'savunma'); if (!c.hidden) { c.style.left = q.x0 + 'px'; c.style.top = q.y0 + 'px'; c.firstElementChild.style.transform = `translate(${q.x * 40}px,${q.y * 40}px)`; }
  }
}

const oyun = new Oyun(); window.__oyun = oyun;
oyun.baslat().catch((e) => { console.error(e); const y = $('#yukleme p'); if (y) y.textContent = 'Oyun açılamadı: ' + e.message; });
