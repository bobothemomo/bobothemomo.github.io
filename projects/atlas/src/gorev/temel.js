// Butun gorevlerin ortak iskeleti: adim, ipucu, tahmin, cikarim, geri bildirim, suruklenebilir 3B tutamak.
import * as THREE from 'three';
import { h, secenekler, surgu } from '../arayuz/arayuz.js';
import { TAKIP, AYAR, Film, aciKonum, gorunur } from './acilar.js';

// Butun gorevlerin ortak temposu: yarim saniyeden uzun bekleme ve canlandirmalar bu kadar hizlanir
const TEMPO = 1.5, kis = (s) => (s < 0.3 ? s : Math.max(0.3, s / TEMPO));
export const CIKIS = Symbol('cikis');
const isin = new THREE.Raycaster(), fare = new THREE.Vector2(), duzlem = new THREE.Plane(), n = new THREE.Vector3(), p1 = new THREE.Vector3();

export class Gorev {
  constructor(oyun, veri) {
    this.o = oyun; this.v = veri; this.i = oyun.dunya.istasyon(veri.istasyon); this.g = new THREE.Group(); this.g.position.set(this.i.x, this.i.y, this.i.z); oyun.sahne.add(this.g);
    this.engeller = []; this.et = []; this.kareler = new Set(); this.surekli = new Set(); this.redler = new Set(); this.no = 0; this.kur();
  }
  // --- alt siniflar doldurur ---
  kur() {} async oyna() {} calisir() {} // calisir(): gorev bitince dunyada kalan hal
  // --- yasam dongusu ---
  async calistir() {
    this.sonuc = { ipucu: 0, deneme: 0, birlikte: false, tahmin: null }; this.no = 0; this.acik = true; this.kilitli = this.bekliyor = this.tamamlandi = this.ekte = false; this.ek = null; this.aciAd = 'genel'; this.kbaz = null; this.kayitci = TAKIP[this.v.mekanik] ? new Film(this, TAKIP[this.v.mekanik]) : null; this.ana = this.v.adimlar.filter((a) => !a.ek).length; this.o.ui.panelAc(this.v.baslik, this.ana, () => this.cikSor());
    try { await this.oyna(); return this.sonuc; } catch (e) { if (e !== CIKIS) throw e; return this.tamamlandi ? this.sonuc : null; /* son adim bittiyse kapanis canlandirmasinda cikmak gorevi silmez */ } finally { this.acik = false; this.temizle(); }
  }
  cik() { for (const r of [...this.redler]) r(CIKIS); this.redler.clear(); }
  // Yarida cikis ilerlemeyi siler, bu yuzden once sorulur
  cikSor() { if (this.tamamlandi || (this.no === 0 && !this.sonuc.deneme && !this.sonuc.ipucu)) this.cik(); else this.o.ui.cikSor(() => this.cik()); }
  temizle() { this.kayitci?.sil(); this.kbaz = null; this.et.splice(0).forEach((e) => e.sil()); this.o.girdi.yakalayici = null; this.o.ui.panelKapat(); this.kareler.clear(); this.surekli.clear(); this.redler.clear(); }
  sil() { this.at(this.g); for (const e of this.engeller) this.o.dunya.engel.splice(this.o.dunya.engel.indexOf(e), 1); }
  // Nesneyi sahneden kaldirir, ortak modeller disindaki bellegi birakir
  at(k) { const ortak = (this.ortak ??= new Set(Object.values(this.o.varlik.parcalar))), v = this.o.varlik; k.parent?.remove(k); k.traverse((m) => { if (m.geometry && !ortak.has(m.geometry)) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); for (const q of [m.material].flat()) if (q && q !== v.boya && q !== v.cam && q !== v.insan) q.dispose(); }); }
  guncelle(dt) { const k = this.kayitci; if (k?.oynuyor) k.ilerle(dt); else { for (const f of this.kareler) f(dt); if (this.acik) k?.kaydet(dt); } if (this.aciAd === 'takip') this.takipEt(dt); this.kilitle(); }
  // Canlandirma, deney ya da gosteri surerken adimin denetimleri kapalidir: sonuc her zaman denenen ayara aittir
  get mesgul() { if (this.kayitci?.oynuyor) return true; for (const k of this.kareler) if (!this.surekli.has(k)) return true; return false; }
  kilitle() { const al = this.a?.alan; if (!al || !this.acik) return; const k = this.kilitli || this.bekliyor || this.mesgul; if (al.inert === k) return; if (k && al.contains(document.activeElement)) this.odak = document.activeElement; al.inert = k; if (!k && this.odak) { if (this.odak.isConnected && document.activeElement === document.body) this.odak.focus({ preventScroll: true }); this.odak = null; } }
  // Cikis tusuyla iptal edilebilen bekleme
  bekle(kur) { return new Promise((coz, red) => { this.redler.add(red); kur((v) => { this.redler.delete(red); coz(v); }); }); }
  sure(s0) { const s = kis(s0); return this.bekle((coz) => { let t = 0; const f = (dt) => { if ((t += dt) >= s) { this.kareler.delete(f); coz(); } }; this.kareler.add(f); this.kilitle(); }); }
  anim(s0, f) { const s = kis(s0); return this.bekle((coz) => { let t = 0; const k = (dt) => { t = Math.min(1, t + dt / s); f(t * t * (3 - 2 * t), t); if (t >= 1) { this.kareler.delete(k); coz(); } }; this.kareler.add(k); this.kilitle(); /* ayni karedeki ikinci tik da gecmesin */ }); }
  kare(f) { this.surekli.add(f); this.kareler.add(f); return () => { this.surekli.delete(f); this.kareler.delete(f); }; }
  // Suren canlandirma ya da deney bitene kadar bekler (surekli kare islevleri sayilmaz)
  durul() { return this.bekle((coz) => { let t = 0; const f = (dt) => { t = [...this.kareler].some((k) => k !== f && !this.surekli.has(k)) ? 0 : t + dt; if (t > 0.15) { this.kareler.delete(f); coz(); } }; this.kareler.add(f); }); }
  // --- sahne yardimcilari (yerel koordinat) ---
  dunya(x, y, z) { return new THREE.Vector3(this.i.x + x, this.i.y + y, this.i.z + z); }
  kam(k, b, s = 1.1) { this.kbaz = [k, b]; this.aciUygula(s); }
  // --- kamera acilari (acilar.js): secim adimlar ve sahne degisince de korunur ---
  aciListe() { const y = AYAR[this.v.mekanik]?.yok || [], t = TAKIP[this.v.mekanik]; return ['genel', 'yakin', 'ustten', 'yandan'].filter((q) => !y.includes(q)).concat(t && gorunur(t(this)) ? ['takip'] : []); }
  aciUygula(s = 0.7) {
    if (!this.kbaz) return; if (!this.aciListe().includes(this.aciAd)) this.aciAd = 'genel'; if (this.o.kayit.ayar.sakin) s = 0.01; const [k, b] = this.aciAd === 'takip' ? this.takipYeri() : aciKonum(this.kbaz, this.aciAd, { yon: this.atlasX > 0 ? -1 : 1, ...AYAR[this.v.mekanik] }); /* yandan: Atlas'in durmadigi taraftan */ this.o.kamera.odak(this.dunya(...k).toArray(), this.dunya(...b).toArray(), s);
  }
  aciSec(ad) { if (!this.acik || !this.kbaz || !this.aciListe().includes(ad) || ad === this.aciAd) return; this.aciAd = ad; this.aciElle = true; this.o.ses.cal('tik'); this.aciUygula(); }
  aciSonraki() { const l = this.aciListe(); this.aciSec(l[(l.indexOf(this.aciAd) + 1) % l.length]); }
  takipYeri() { const h_ = TAKIP[this.v.mekanik](this).getWorldPosition(new THREE.Vector3()).sub(this.dunya(0, 0, 0)), [k, b] = this.kbaz, v = k.map((q, i) => (q - b[i]) * (AYAR[this.v.mekanik]?.takip || 0.5)), p = [h_.x, h_.y + 0.3, h_.z]; return [p.map((q, i) => q + v[i]), p]; }
  takipEt(dt) { const o = this.o.kamera.odakta; if (!o || !this.kbaz) return; if (!gorunur(TAKIP[this.v.mekanik](this))) return this.aciUygula(); const [k, b] = this.takipYeri(), t = this.o.kayit.ayar.sakin ? 1 : 1 - Math.exp(-dt * 7); o.konum.lerp(this.dunya(...k), t); o.bak.lerp(this.dunya(...b), t); }
  // Son denemeyi agir cekimde, baska acidan yeniden izle. Bitince onceki aciya donulur (ogrenci aciyi kendi degistirmediyse)
  get filmVar() { return !!this.kayitci?.hazir && !this.kayitci.oynuyor && !this.mesgul; }
  filmIzle() {
    if (!this.filmVar) return; const once = this.aciAd; this.aciElle = false; if (!this.kayitci.oynat(() => { if (!this.aciElle && this.acik) { this.aciAd = once; this.aciUygula(); } this.kilitle(); })) return; this.o.ses.cal('sec'); this.kilitle();
    if (once === 'genel') { const l = this.aciListe(), a = !this.o.kayit.ayar.sakin && l.includes('takip') ? 'takip' : l.find((q) => q === 'yandan' || q === 'yakin'); if (a) { this.aciAd = a; this.aciUygula(); } }
  }
  engel(x, z, r, y = 2.5) { const e = { x: this.i.x + x, z: this.i.z + z, r, h: y, y: this.i.y }; this.engeller.push(e); this.o.dunya.engel.push(e); return e; }
  model(ad, x, y, z, { don = 0, olcek = 1, ust = this.g, golge = true } = {}) { const m = this.o.varlik.mesh(ad, { golge }); m.position.set(x, y, z); m.rotation.y = don; m.scale.setScalar(olcek); ust.add(m); return m; }
  sekil(geo, renk, x = 0, y = 0, z = 0, o = {}) { const { ust = this.g, isikli, golge = true, ...mo } = o, m = new THREE.Mesh(geo, isikli ? new THREE.MeshBasicMaterial({ color: renk, ...mo }) : new THREE.MeshLambertMaterial({ color: renk, ...mo })); m.position.set(x, y, z); m.castShadow = golge && !mo.transparent; m.receiveShadow = !isikli; m.userData.ozel = true; ust.add(m); return m; }
  etiket(m, x, y, z, s) { const e = this.o.ui.etiket(m, this.dunya(x, y, z), s); this.et.push(e); e.tasi = (a, b, c) => e.p.copy(this.dunya(a, b, c)); return e; }
  sergio(x, z, don, poz = 'dur') { this.atlasX = x; const o = this.o.oyuncu; o.koy(this.i.x + x, this.i.z + z, don); o.p.y = this.i.y; o.poz = poz; }
  poz(ad) { this.o.oyuncu.poz = ad; }
  // Isaretciyi verilen duzleme (yerel) dusurur
  duzlemde(e, nokta, normal) { fare.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); isin.setFromCamera(fare, this.o.kam); duzlem.setFromNormalAndCoplanarPoint(n.set(...normal), this.dunya(...nokta)); const q = isin.ray.intersectPlane(duzlem, p1); return q ? { x: q.x - this.i.x, y: q.y - this.i.y, z: q.z - this.i.z } : null; }
  vur(e, nesneler) { fare.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); isin.setFromCamera(fare, this.o.kam); return isin.intersectObjects(nesneler, true)[0] || null; }
  // nesne: tutulacak 3B parca; ekrandaki yakinlik da yeterli (dokunmatik icin genis hedef)
  surukle(tutamaklar) {
    let aktif = null; const v = new THREE.Vector3(), pay = this.o.kayit.ayar.tahta ? 90 : 56;
    this.o.girdi.yakalayici = {
      bas: (e) => { if (this.kilitli || this.bekliyor || this.mesgul) return false; let en = pay; aktif = null; for (const t of tutamaklar()) { const w = t.nesne.getWorldPosition(v).clone().project(this.o.kam), d = Math.hypot((w.x + 1) / 2 * innerWidth - e.clientX, (1 - w.y) / 2 * innerHeight - e.clientY); if (d < en) { en = d; aktif = t; } } if (!aktif) return false; aktif.bas?.(e); aktif.tasi?.(e); return true; },
      surukle: (e) => aktif?.tasi?.(e), birak: (e) => { aktif?.birak?.(e); aktif = null; },
    };
  }
  // --- adimlar ---
  adim(id, { birlikte, ...ek } = {}) {
    this.kayitci?.sil(); const a = this.v.adimlar.findIndex((q) => q.id === id); if (a < 0) throw new Error(`${this.v.id}: adım yok: ${id}`); this.no = a; const v = this.v.adimlar[a];
    this.a = this.o.ui.adim(a, { ...v, ...ek }, { ipucuVer: () => { this.sonuc.ipucu++; }, birlikte: birlikte && (async () => {
      if (this.kilitli || this.bekliyor) return; const p = this.a, k = document.querySelector('.govde'); this.sonuc.birlikte = true; this.kilitli = true; k?.classList.add('gosteri'); p.alan.inert = true;
      try { await this.durul(); if (p === this.a && !this.bekliyor) await birlikte(); } catch (e) { if (e !== CIKIS) throw e; } finally { this.kilitli = false; k?.classList.remove('gosteri'); if (p !== this.a || !this.bekliyor) p.alan.inert = false; }
    }) }); this.a.v = v; this.yanlisSay = 0; this.bekliyor = false; return this.a;
  }
  yanlis(m) { this.sonuc.deneme++; this.yanlisSay++; this.o.ses.cal('yanlis'); this.a.geri(m, 'uyari'); if (this.yanlisSay >= 2) this.a.dikkat(); this.o.oyuncu.k.tepki(this.yanlisSay > 1 ? 'dusun' : 'sasir', 1.1); }
  dogru(m) { this.o.ses.cal('dogru'); this.a.geri(m, 'iyi'); }
  // Adim bitti: denetimler kilitlenir, son adimsa gorev tamamlanmis sayilir
  // Ana adimlar bitince gorev tamamdir. this.ek atanmissa istege bagli ek gorev de sunulur (icerikte "ek": true)
  async devam(ad = 'Devam') {
    this.bekliyor = true; this.a.alan.inert = true; if (this.no >= this.ana - 1) this.tamamlandi = true; if (this.ekte) ad = 'Görevi bitir';
    if (this.no === this.ana - 1 && this.ek && !this.ekte) {
      const e = this.v.adimlar.find((a) => a.ek), sec = await this.bekle((coz) => { this.a.alt.querySelectorAll('.ipucu').forEach((q) => q.remove()); const d = this.a.dugme('Görevi bitir', () => { this.o.ses.cal('tik'); coz(false); }); this.a.dugme(`Ek görev: ${e.baslik}`, () => { this.o.ses.cal('sec'); coz(true); }, ''); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest' }); });
      if (sec) { this.ekte = true; await this.ek(); } return;
    }
    await this.bekle((coz) => { this.a.alt.querySelectorAll('.ipucu').forEach((e) => e.remove()); const d = this.a.dugme(ad, () => { this.o.ses.cal('tik'); coz(); }); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest' }); });
  }
  // Tahmin: dogru/yanlis denmez, deneyden sonra karsilastirilir
  async tahmin(id) { const a = this.adim(id); this.poz('dusun'); const k = await this.bekle((coz) => a.alan.append(secenekler(a.v.secenekler, (i) => { this.o.ses.cal('sec'); coz(i); }, 'tahmin'))); this.sonuc.tahmin = k === a.v.gercek; this.poz('dur'); return k; }
  // Cikarim: her yanlis secenek kendi kavram yanilgisina gore aciklanir
  // tablolar: onceki adimda toplanan olcumler; ogrenci cikarimi onlara bakarak yapar
  async karar(id, ...tablolar) {
    const a = this.adim(id), sira = a.v.secenekler.map((s, i) => [s, i]).sort(() => Math.random() - 0.5).map((q) => q[0]);
    await this.bekle((coz) => { const k = secenekler(sira.map((s) => s.m), (i, kutu) => { const s = sira[i], d = kutu.children[i]; if (s.dogru) { d.classList.add('dogru'); kutu.querySelectorAll('button').forEach((b) => { b.disabled = true; }); this.dogru(s.neden); coz(); } else { d.classList.add('yanlis'); d.disabled = true; this.yanlis(s.neden); } }); a.alan.append(...tablolar.filter(Boolean).map((t) => t.cloneNode(true)), k); });
    await this.devam();
  }
  // Eslestirme: her ogeye uygun yeri sec; hepsi dogru olunca biter
  async esle(id, ...ust) {
    const a = this.adim(id, { birlikte: async () => { for (const [i, o] of a.v.ogeler.entries()) { sec[i] = o.yer; ciz(); await this.sure(0.5); } a.geri(a.v.ogeler.map((o) => o.neden).join(' ')); } }), sec = a.v.ogeler.map(() => null); let coz;
    const d = h('button', { type: 'button', sinif: 'ana', onclick: () => { const y = a.v.ogeler.findIndex((o, i) => sec[i] !== o.yer); if (y < 0) coz(); else this.yanlis(a.v.ogeler[y].neden); } }, 'Denetle'), satir = a.v.ogeler.map((o, i) => a.v.yerler.map((y, j) => h('button', { type: 'button', 'aria-label': `${o.m}: ${y}`, onclick: () => { sec[i] = j; this.o.ses.cal('sec'); ciz(); } }, y)));
    a.alan.replaceChildren(...ust, ...a.v.ogeler.map((o, i) => h('div', { sinif: 'esle' }, h('b', {}, o.m), h('div', { sinif: 'grup' }, satir[i]))), d); const ciz = () => { satir.forEach((l, i) => l.forEach((b, j) => b.setAttribute('aria-pressed', String(sec[i] === j)))); d.disabled = sec.includes(null); }; // yerinde guncellenir: klavye odagi kaybolmaz
    ciz(); await this.bekle((c) => { coz = c; }); a.alan.querySelectorAll('button').forEach((b) => { b.disabled = true; }); this.dogru(a.v.tamam); await this.devam();
  }
  // Kontrollu deney denetimi: yalnizca sorulan degisken farkli olmali. Uygunsa null, degilse geri bildirim anahtari
  kiyas([p, q], alanlar, soru) { const f = alanlar.filter((k) => p[k] !== q[k]); return !f.length ? 'ayni' : f.length > 1 ? 'ikisi' : f[0] !== soru ? 'baska' : null; }
  // Surguyle sayisal yanit: hata(v) geri bildirim anahtarini dondurur; ust/alt panele eklenecek ogeler
  async sayisal(id, { ad, min, max, adim = 1, deger, birim = '', basamak = 0, dogru, pay = 1e-6, hata, degisti, ust = [], dugme = 'Denetle', once }) {
    const a = this.adim(id, { birlikte: async () => { const k = s.deger; await this.anim(0.9, (t) => s.koy(k + (dogru - k) * t)); s.koy(dogru); a.geri(a.v.aciklama); } }), s = surgu({ ad, min, max, adim, deger, birim, basamak, degisti }); let coz; degisti?.(s.deger);
    a.alan.append(...ust, s.el, h('button', { type: 'button', sinif: 'ana', onclick: async () => { const v = s.deger; if (once) await once(v); if (Math.abs(v - dogru) <= pay) coz(); else this.yanlis(a.v[hata?.(v) || (v < dogru ? 'az' : 'cok')]); } }, dugme)); await this.bekle((c) => { coz = c; }); this.dogru(a.v.tamam); await this.devam(); return s.deger;
  }
  bilgi(...ic) { return h('p', { sinif: 'bilgi' }, ...ic); }
}

// --- ortak 3B sekiller ---
// Onceden ayrilmis bellekle uzayan iz: kareden kareye yeni geometri olusturulmaz
export function izCizgi(malzeme, kapasite = 800) {
  const g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(kapasite * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); g.setDrawRange(0, 0); const l = new THREE.Line(g, malzeme); l.frustumCulled = false; let n = 0;
  l.ekle = (x, y, z) => { if (n >= kapasite) return; a.setXYZ(n++, x, y, z); a.needsUpdate = true; g.setDrawRange(0, n); }; l.sil = () => { n = 0; g.setDrawRange(0, 0); }; return l;
}
// Her ekranda secilebilen kalin cizgi: noktalar arasina ince silindirler dizer
export function kalinCizgi(renk, r = 0.028, en = 2) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: renk }), geo = new THREE.CylinderGeometry(r, r, 1, 8), y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(); for (let i = 0; i < en; i++) g.add(new THREE.Mesh(geo, m));
  g.ayarla = (...n) => g.children.forEach((c, i) => { c.visible = i < n.length - 1; if (!c.visible) return; v.subVectors(n[i + 1], n[i]); const l = v.length(); c.scale.y = Math.max(0.001, l); c.position.copy(n[i]).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(y, v.normalize()); }); return g;
}
export function ok(renk, kalin = 0.07) { // birim uzunlukta olceklenen ok
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.25 }), s = new THREE.Mesh(new THREE.CylinderGeometry(kalin, kalin, 1, 10), m), u = new THREE.Mesh(new THREE.ConeGeometry(kalin * 2.6, kalin * 5.5, 14), m); g.add(s, u); g.userData = { s, u, m };
  g.ayarla = (a, b) => { const v = new THREE.Vector3().subVectors(b, a), l = v.length(), uc = Math.min(kalin * 5.5, l * 0.5); g.visible = l > 0.02; if (!g.visible) return; g.position.copy(a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); s.scale.y = Math.max(0.001, l - uc); s.position.y = (l - uc) / 2; u.position.y = l - uc / 2; u.scale.setScalar(uc / (kalin * 5.5)); };
  return g;
}
