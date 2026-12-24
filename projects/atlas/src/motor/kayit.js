// Ilerleme yalnizca bu tarayicida saklanir. Ad, okul, e-posta gibi kisisel bilgi tutulmaz.
// Anahtar gorunen addan bagimsizdir: isim degisse de eski kayitlar acilir
const ANAHTAR = 'sergio-bilim-adalari', SURUM = 1;
export const AYAR = { muzik: 0.45, efekt: 0.8, konusma: 0.9, seslendir: false, kalite: 'oto', yazi: 1, karsitlik: false, sakin: false, tahta: false, savunma: 'normal', kontrol: 'acik' };
const bos = () => ({ surum: SURUM, sinif: null, ayar: { ...AYAR }, siniflar: {}, rozetler: [], rekor: {} });
const bosSinif = () => ({ gorevler: {}, kapsuller: [], kopruler: [], konustu: [], konum: null });

const SINIFLAR = [5, 6, 7, 8, 9, 10, 11, 12], ADALAR = ['fizik', 'biyo', 'mat', 'kimya'], nesne = (x) => !!x && typeof x === 'object' && !Array.isArray(x), dizi = (x) => (Array.isArray(x) ? [...new Set(x.filter((q) => typeof q === 'string'))] : []);

export class Kayit {
  constructor(depo = globalThis.localStorage) {
    this.depo = depo; this.veri = bos();
    try { const h = this.depo?.getItem(ANAHTAR); if (h) this.iceri(JSON.parse(h)); } catch (e) { console.warn('Kayıt okunamadı, yeni kayıt açılıyor:', e.message); }
  }
  iceri(v) {
    // Bozuk ya da elle degistirilmis dosya oyunu acilmaz yapmasin: yalnizca taninan alanlar alinir
    if (!nesne(v) || v.surum !== SURUM || !nesne(v.siniflar)) throw new Error('Bu dosya bu oyunun kaydı değil.');
    const siniflar = {}; for (const [n, k] of Object.entries(v.siniflar)) if (SINIFLAR.includes(+n) && nesne(k)) siniflar[n] = { gorevler: Object.fromEntries(Object.entries(nesne(k.gorevler) ? k.gorevler : {}).filter(([, g]) => nesne(g))), kapsuller: dizi(k.kapsuller), kopruler: dizi(k.kopruler).filter((x) => ADALAR.includes(x)), konustu: dizi(k.konustu), konum: Array.isArray(k.konum) && k.konum.length === 2 && k.konum.every(Number.isFinite) ? k.konum : null };
    const ayar = { ...AYAR }, g = nesne(v.ayar) ? v.ayar : {}; for (const k of ['muzik', 'efekt', 'konusma']) if (Number.isFinite(g[k])) ayar[k] = Math.min(1, Math.max(0, g[k])); for (const k of ['seslendir', 'karsitlik', 'sakin', 'tahta']) if (typeof g[k] === 'boolean') ayar[k] = g[k]; if (['oto', 'dusuk', 'orta', 'yuksek'].includes(g.kalite)) ayar.kalite = g.kalite; if (['normal', 'kolay', 'kapali'].includes(g.savunma)) ayar.savunma = g.savunma; if (['acik', 'kucuk', 'kapali'].includes(g.kontrol)) ayar.kontrol = g.kontrol; if ([1, 1.15, 1.3].includes(g.yazi)) ayar.yazi = g.yazi;
    this.veri = { surum: SURUM, sinif: SINIFLAR.includes(v.sinif) ? v.sinif : null, ayar, siniflar, rozetler: dizi(v.rozetler), rekor: {} }; if (nesne(v.rekor)) for (const t of [1, 2, 3, 4]) { const r = v.rekor[t]; if (nesne(r) && [r.puan, r.kombo].every((q) => Number.isInteger(q) && q >= 0 && q < 1e6)) this.veri.rekor[t] = { puan: r.puan, kombo: r.kombo }; }
  }
  yaz() { try { this.depo?.setItem(ANAHTAR, JSON.stringify(this.veri)); return true; } catch { return false; } }
  get ayar() { return this.veri.ayar; }
  get sinif() { return this.veri.sinif; }
  sinifSec(n) { this.veri.sinif = n; this.veri.siniflar[n] ??= bosSinif(); this.yaz(); }
  get s() { return (this.veri.siniflar[this.veri.sinif] ??= bosSinif()); }
  gorev(id) { return this.s.gorevler[id]; }
  tamam(id) { return !!this.s.gorevler[id]?.tamam; }
  // sonuc: {ipucu, deneme, birlikte, tahmin}
  gorevBitti(id, sonuc) {
    const e = this.s.gorevler[id] || { oynama: 0 };
    this.s.gorevler[id] = { ...e, ...sonuc, tamam: true, oynama: e.oynama + 1, tarih: new Date().toLocaleDateString('sv-SE') }; this.yaz();
  }
  ekle(alan, x) { const l = alan === 'rozetler' ? this.veri.rozetler : this.s[alan]; if (l.includes(x)) return false; l.push(x); this.yaz(); return true; }
  // Savunma rekoru tura gore tutulur; donen deger bu oyunun rekor kirip kirmadigi
  rekorYaz(tur, puan, kombo) { const e = (this.veri.rekor ??= {})[tur], yeni = puan > (e?.puan || 0); this.veri.rekor[tur] = { puan: Math.max(puan, e?.puan || 0), kombo: Math.max(kombo, e?.kombo || 0) }; this.yaz(); return yeni; }
  sinifSil() { this.veri.siniflar[this.veri.sinif] = bosSinif(); this.yaz(); }
  disari() { return JSON.stringify(this.veri, null, 2); }
}
