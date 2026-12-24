// Butun ekran arayuzu: HUD, konusma, gorev paneli, menuler.
import { KARAKTER } from '../isim.js';
import { ACI_AD } from '../gorev/acilar.js';
export const $ = (s, k = document) => k.querySelector(s);
export function h(etiket, ozellik = {}, ...cocuk) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'sinif') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...cocuk.flat(9).filter((c) => c !== null && c !== undefined && c !== false)); return e;
}
export const KISI = { piksel: ['Piksel', '#1f6f78'], havuc: ['Mühendis Havuç', '#d9632b'], brokoli: ['Dr. Brokoli', '#2f7d32'], limon: ['Kâşif Limon', '#6a4bb0'], patlican: ['Kimyager Patlıcan', '#5b2f8a'], sergio: [KARAKTER, '#b5741a'] };
export const sayi = (n, b = 0) => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b, useGrouping: 'min2' });

export function ikon(yol) { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', yol); s.append(p); return s; }

export class Arayuz {
  constructor(ses) { this.ses = ses; this.etiketler = new Set(); this.sonHedef = ''; }
  // --- HUD ---
  hedef(metin, alt = '') { if (this.sonHedef === metin + alt) return; this.sonHedef = metin + alt; const e = $('#hedef'); e.hidden = !metin; e.replaceChildren(h('b', {}, metin), alt ? h('span', {}, alt) : ''); }
  istem(metin) { if (this.sonIstem === metin) return; this.sonIstem = metin; const e = $('#istem'); e.hidden = !metin; if (metin) e.replaceChildren(h('kbd', {}, 'E'), ' ' + metin); $('#d-etkiles').hidden = !metin; if (metin) $('#d-etkiles').textContent = metin; }
  // Gorevde kamera acilari. d: {acilar, secili, film, izleniyor, dar} ya da null
  kameraCiz(d, sec, izle) {
    const e = $('#kamera'), k = JSON.stringify(d); if (this.sonKamera === k) return; this.sonKamera = k; e.hidden = !d; if (!d) return; const b = (m, f, o = {}) => h('button', { type: 'button', ...o, onclick: (q) => { f(); q.currentTarget?.blur?.(); } }, m), { acilar: l, secili: s } = d;
    e.replaceChildren(...(d.dar ? [b(`Kamera: ${ACI_AD[s]}`, () => sec(l[(l.indexOf(s) + 1) % l.length]), { 'aria-label': `Kamera açısı ${ACI_AD[s]}, değiştir` }), s === 'genel' ? '' : b('Genel', () => sec('genel'))] : [h('span', {}, 'Kamera'), ...l.map((q) => b(ACI_AD[q], () => sec(q), { 'aria-pressed': String(q === s) }))]), d.izleniyor ? h('b', { sinif: 'izle' }, 'Ağır çekim') : d.film ? b(d.dar ? '↺ İzle' : '↺ Yeniden izle', izle, { sinif: 'izle', 'aria-label': 'Son denemeyi yeniden izle' }) : '');
  }
  // Kosedeki kontroller kutusu. l: [[tuslar, ad], ...]; durum: acik | kucuk
  kontroller(l, durum, degistir) {
    const e = $('#kontroller'), k = JSON.stringify([l, durum]); if (this.sonKontrol === k) return; this.sonKontrol = k; e.hidden = !l?.length; if (e.hidden) return; const kucuk = durum === 'kucuk';
    e.replaceChildren(h('button', { type: 'button', 'aria-expanded': String(!kucuk), 'aria-label': kucuk ? 'Kontrolleri göster' : 'Kontrolleri küçült', onclick: (o) => { this.ses.cal('tik'); degistir(kucuk ? 'acik' : 'kucuk'); o.currentTarget.blur(); } }, 'Kontroller', h('i', { 'aria-hidden': 'true' }, kucuk ? '+' : '–')), ...(kucuk ? [] : l.map(([t, ad]) => h('div', {}, h('span', {}, t.map((q) => h('kbd', {}, q))), ad))));
  }
  bildir(metin, sure = 3200) { const e = h('div', { sinif: 'bildirim' }, metin); $('#bildirimler').append(e); setTimeout(() => { e.classList.add('git'); setTimeout(() => e.remove(), 400); }, sure); }

  // --- 3B noktaya bagli etiket ---
  etiket(metin, p, sinif = '') { const e = { el: h('div', { sinif: 'etiket ' + sinif }, metin), p, yaz(m) { if (this.m !== m) { this.m = m; this.el.textContent = m; } }, sil: () => { e.el.remove(); this.etiketler.delete(e); }, gor: true }; $('#etiketler').append(e.el); this.etiketler.add(e); return e; }
  etiketCiz(kam, v) { for (const e of this.etiketler) { v.copy(e.p).project(kam); const on = e.gor && v.z < 1; e.el.style.display = on ? '' : 'none'; if (on) e.el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px)`; } }

  // --- konusma ---
  async konus(satirlar, tepki) {
    const e = $('#diyalog'); e.hidden = false; document.body.classList.add('konusuyor');
    for (let i = 0; i < satirlar.length; i++) {
      const t0 = performance.now();
      const s = satirlar[i], [ad, renk] = KISI[s.kim] || KISI.piksel; tepki?.(s);
      await new Promise((r) => {
        const d = h('button', { sinif: 'ana', type: 'button', onclick: () => { if (performance.now() - t0 < 140) return; this.ses.cal('tik'); r(); } }, i < satirlar.length - 1 ? 'Devam' : s.dugme || 'Tamam');
        e.replaceChildren(h('strong', { style: `--kisi:${renk}` }, ad), h('p', {}, s.metin), h('div', { sinif: 'alt' }, h('small', {}, satirlar.length > 1 ? `${i + 1} / ${satirlar.length}` : ''), d)); this.diyalogIleri = () => d.click(); d.focus({ preventScroll: true });
        for (let k = 0; k < 4; k++) setTimeout(() => this.ses.cal('konus'), k * 85); this.ses.oku(s.metin);
      });
    }
    this.diyalogIleri = null; this.ses.sus(); e.hidden = true; document.body.classList.remove('konusuyor');
  }

  // Tam ekran duyuru karti: tusla ya da dokunarak gecilir, bitmeden oyun ilerlemez
  duyuru({ ust, simge, baslik, satirlar = [], alt, dugme = 'Harika!', renk = '#ffb81f' }) {
    document.body.classList.add('konusuyor'); this.ses.cal('bitti'); this.ses.oku(`${ust} ${baslik}. ${satirlar.join(' ')}`);
    return new Promise((c) => {
      const t0 = performance.now(), d = h('button', { type: 'button', sinif: 'ana', onclick: () => { if (performance.now() - t0 < 350) return; this.ses.cal('tik'); this.diyalogIleri = null; this.ses.sus(); e.remove(); document.body.classList.remove('konusuyor'); c(); } }, dugme), e = h('section', { id: 'duyuru', role: 'dialog', 'aria-label': `${ust} ${baslik}`, style: `--vurgu:${renk}`, onclick: (o) => { if (!o.target.closest('button')) d.click(); } }, h('div', { sinif: 'kutu' }, h('small', {}, ust), h('div', { sinif: 'simge' }, simge), h('h2', {}, baslik), satirlar.map((m, i) => h('p', { sinif: i ? 'ince' : '' }, m)), alt, d));
      document.body.append(e); this.diyalogIleri = () => d.click(); d.focus({ preventScroll: true });
    });
  }
  // l: butun gucler, n: kazanilan sayisi (sonuncusu yeni), tus: nasil kullanilir
  gucKazan(l, n, arac, tus) { const g = l[n - 1]; return this.duyuru({ ust: 'Yeni güç kazanıldı:', simge: ikon(g.cizim), baslik: g.ad, satirlar: [g.aciklama, tus, `Kaynağı: ${arac}`], alt: h('div', { sinif: 'gucler', role: 'img', 'aria-label': `${n} / ${l.length} güç kazanıldı` }, l.map((q, i) => h('i', { sinif: i < n - 1 ? 'var' : i === n - 1 ? 'var yeni-guc' : '' }, ikon(q.cizim)))) }); }

  // --- gorev paneli ---
  panelAc(baslik, toplam, cikis) {
    const p = $('#gorev-panel'); p.hidden = false; this.pn = { toplam, el: p, duzey: 0 }; p.classList.remove('genis'); document.body.classList.add('gorevde');
    this.pn.ust = h('header', {}, h('div', {}, h('small', {}, baslik), h('div', { sinif: 'noktalar', role: 'img' })), h('button', { type: 'button', sinif: 'kapat', 'aria-label': 'Görevden çık', onclick: cikis }, '×'));
    this.pn.ic = h('div', { sinif: 'sig' }); this.pn.govde = h('div', { sinif: 'govde' }, this.pn.ic); p.replaceChildren(this.pn.ust, this.pn.govde);
    this.pn.goz = new MutationObserver(() => this.sigdir()); this.pn.goz.observe(this.pn.ic, { childList: true, subtree: true, characterData: true }); let boy = ''; this.pn.boy = new ResizeObserver(() => { const b = innerWidth + 'x' + innerHeight; if (this.pn) this.sigdir(b !== boy); boy = b; }); this.pn.boy.observe(this.pn.govde);
  }
  // Gorev adimi kaydirmadan ekrana sigsin, yazi kuculmesin: 1) bosluklar sikisir 2) panel genisler, metin ve denetimler iki sutuna ayrilir.
  // Ikisi de yetmezse (telefon, cok buyuk yazi) kaydirma yedek kalir. Adim icinde duzey yalniz artar ki yerlesim ziplamasin
  sigdir(bastan = false) {
    if (!this.pn) return; const { ic, govde: g, el } = this.pn, tasar = () => g.scrollHeight > g.clientHeight + 1, koy = (d) => { this.pn.duzey = d; ic.classList.toggle('sik', d > 0); el.classList.toggle('genis', d > 1); }; if (bastan) koy(0);
    while (tasar() && this.pn.duzey < 2) koy(this.pn.duzey + 1);
  }
  panelKapat() { this.pn?.goz.disconnect(); this.pn?.boy.disconnect(); $('#gorev-panel').hidden = true; $('#gorev-panel').replaceChildren(); document.body.classList.remove('gorevde'); this.pn = null; }
  // Adimi cizer; {alan, geri(), dugme()} dondurur
  adim(no, { baslik, yonerge, ipuclari = [] }, { ipucuVer, birlikte } = {}) {
    const n = $('.noktalar', this.pn.ust); n.replaceChildren(...Array.from({ length: this.pn.toplam }, (_, i) => h('i', { sinif: i < no ? 'bitti' : i === no ? 'simdi' : '' }))); n.setAttribute('aria-label', no < this.pn.toplam ? `Adım ${no + 1} / ${this.pn.toplam}` : 'Ek görev');
    const alan = h('div', { sinif: 'alan' }), geri = h('div', { sinif: 'geri', role: 'status', 'aria-live': 'polite' }), ipKutu = h('div', { sinif: 'ipuclari' }), alt = h('footer', {}); let k = 0;
    const ipd = h('button', { type: 'button', sinif: 'ipucu', onclick: () => goster() }, 'İpucu');
    // Acilan ipuclari tek kutuda; oncekilere oklarla donulur
    const ipCiz = (i) => ipKutu.replaceChildren(h('p', {}, ipuclari[i]), k > 1 || i > 0 ? h('div', { sinif: 'gezin' }, h('button', { type: 'button', 'aria-label': 'Önceki ipucu', disabled: i === 0, onclick: () => ipCiz(i - 1) }, '‹'), h('span', {}, `İpucu ${i + 1} / ${Math.max(k, i + 1)}`), h('button', { type: 'button', 'aria-label': 'Sonraki ipucu', disabled: i >= k - 1, onclick: () => ipCiz(i + 1) }, '›')) : '');
    const goster = () => {
      if (k < ipuclari.length) { k++; ipCiz(k - 1); ipucuVer?.(k); this.ses.cal('tik'); this.ses.oku(ipuclari[k - 1]); ipd.classList.remove('dikkat'); if (k >= ipuclari.length) { if (birlikte) ipd.textContent = 'Birlikte yapalım'; else ipd.disabled = true; } ipKutu.scrollIntoView({ block: 'nearest' }); } else birlikte?.();
    };
    if (ipuclari.length || birlikte) alt.append(ipd);
    this.pn.ic.replaceChildren(h('h2', { tabindex: -1 }, baslik), h('p', { sinif: 'yonerge' }, yonerge), alan, geri, ipKutu, alt); this.sigdir(true); this.pn.govde.scrollTop = 0; $('h2', this.pn.govde).focus({ preventScroll: true }); this.ses.oku(baslik + '. ' + yonerge);
    const gv = this.pn.govde; gv.classList.add('yeni'); setTimeout(() => gv.classList.remove('yeni'), 320); // onceki adimin cift tiklamasi yeni adima gecmesin
    return { alan, alt, yonerge: (m) => { $('.yonerge', this.pn.govde).textContent = m; }, geri: (metin, tur = 'bilgi') => { geri.className = 'geri ' + tur; geri.textContent = metin || ''; if (metin) { this.ses.oku(metin); geri.scrollIntoView({ block: 'nearest' }); } }, dikkat: () => ipd.classList.add('dikkat'), ipucuSayisi: () => k, dugme: (ad, f, sinif = 'ana') => { const d = h('button', { type: 'button', sinif, onclick: f }, ad); alt.append(d); return d; } };
  }

  // Gorevden cikis onayi; ikinci kez cagrilirsa kapanir
  cikSor(cik) {
    const p = $('#gorev-panel'), e = $('.cik-sor', p); if (e) { e.remove(); return; }
    const d = h('button', { type: 'button', sinif: 'ana', onclick: () => k.remove() }, 'Göreve dön'), k = h('div', { sinif: 'cik-sor', role: 'alertdialog', 'aria-label': 'Görevden çık' }, h('p', {}, 'Şimdi çıkarsan bu göreve baştan başlarsın.'), h('div', { sinif: 'grup' }, d, h('button', { type: 'button', onclick: () => { k.remove(); cik(); } }, 'Çık'))); p.append(k); d.focus({ preventScroll: true });
  }
  // --- ekranlar (menu, ayar, harita...) ---
  ekran(icerik, { sinif = '', kapat, ad = '' } = {}) { this.ekranAdi = ad; const e = $('#ekran'); e.className = sinif; e.hidden = false; e.replaceChildren(icerik); this.ekranKapat = kapat || null; const o = $('[autofocus],button,input', e); o?.focus({ preventScroll: true }); document.body.classList.add('ekranda'); e.scrollTop = 0; }
  ekranSil() { $('#ekran').hidden = true; $('#ekran').replaceChildren(); this.ekranKapat = null; this.ekranAdi = ''; document.body.classList.remove('ekranda'); }
  pencere(baslik, kapat, ...ic) { return h('div', { sinif: 'pencere', role: 'dialog', 'aria-label': baslik }, h('header', {}, h('h1', {}, baslik), h('button', { type: 'button', sinif: 'kapat', 'aria-label': 'Kapat', onclick: kapat }, '×')), h('div', { sinif: 'ic' }, ...ic)); }
}

// --- gorevlerin ortak denetimleri ---
export function surgu({ ad, min, max, adim = 1, deger, birim = '', basamak = 0, degisti, kilitli }) {
  const bi = birim ? ' ' + birim : '', c = h('output', {}), r = h('input', { type: 'range', min, max, step: adim, 'aria-label': ad });
  const koy = (v, haber = true) => { v = Math.min(max, Math.max(min, Math.round((v - min) / adim) * adim + min)); r.value = v; o.deger = +Number(v).toFixed(6); c.textContent = sayi(o.deger, basamak) + bi; r.setAttribute('aria-valuetext', c.textContent); r.style.setProperty('--dolu', (o.deger - min) / (max - min) * 100 + '%'); if (haber) degisti?.(o.deger); };
  const d = (s, y) => h('button', { type: 'button', 'aria-label': ad + (y > 0 ? ' artır' : ' azalt'), onclick: () => koy(o.deger + y * adim) }, s);
  const el = h('div', { sinif: 'surgu' }, h('label', {}, h('span', {}, ad), c), h('div', {}, d('−', -1), r, d('+', 1))), o = { el, koy, deger, kilit: (k) => el.querySelectorAll('input,button').forEach((x) => { x.disabled = k; }) };
  r.addEventListener('input', () => koy(+r.value)); koy(deger, false); if (kilitli) o.kilit(true); return o;
}
export function secenekler(liste, sec, sinif = '') { const k = h('div', { sinif: 'secenekler ' + sinif }, liste.map((m, i) => h('button', { type: 'button', onclick: () => sec(i, k) }, m))); return k; }
// Iki duzenegi yan yana ayarlama: alanlar = [[anahtar, ad, [[deger, yazi], ...]], ...]; durum = [{...}, {...}]
export function ikiliAyar(adlar, alanlar, durum, degisti, kilitli) {
  const el = h('div', { sinif: 'iki' }), ciz = () => el.replaceChildren(...durum.map((q, i) => h('div', { sinif: 'kap-ayar' }, h('h3', {}, adlar[i]), ...alanlar.flatMap(([k, m, l]) => [h('small', {}, m), h('div', { sinif: 'grup' }, l.map(([d, y]) => h('button', { type: 'button', 'aria-label': `${adlar[i]}, ${m}: ${y}`, 'aria-pressed': String(q[k] === d), onclick: () => { if (kilitli?.()) return; q[k] = d; ciz(); degisti(i, k); } }, y)))])))); ciz(); return { el, ciz };
}
export function tablo(basliklar, satirlar) { return h('table', {}, h('thead', {}, h('tr', {}, basliklar.map((b) => h('th', { scope: 'col' }, b)))), h('tbody', {}, satirlar.map((s) => h('tr', {}, s.map((x) => h('td', {}, x)))))); }

// Kucuk cizim: noktalar, dogru ve eksenler
export function grafik({ x: [x0, x1], y: [y0, y1], xAd, yAd, noktalar = [], egriler = [], en = 320, boy = 190, xt = 4, yt = 4, bs = 0 }) {
  const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), L = 46, B = 36, T = 10, R = 12, X = (v) => L + (v - x0) / (x1 - x0) * (en - L - R), Y = (v) => boy - B - (v - y0) / (y1 - y0) * (boy - B - T);
  const e = (t, o, m) => { const q = document.createElementNS(N, t); for (const k in o) q.setAttribute(k, o[k]); if (m !== undefined) q.textContent = m; s.append(q); return q; };
  s.setAttribute('viewBox', `0 0 ${en} ${boy}`); s.setAttribute('class', 'grafik'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${xAd} - ${yAd} grafiği, ${noktalar.length} nokta`);
  for (let i = 0; i <= xt; i++) { const v = x0 + (x1 - x0) * i / xt; e('line', { x1: X(v), x2: X(v), y1: T, y2: boy - B, class: 'izgara' }); e('text', { x: X(v), y: boy - B + 14, class: 'sx' }, sayi(v, bs)); }
  for (let i = 0; i <= yt; i++) { const v = y0 + (y1 - y0) * i / yt; e('line', { x1: L, x2: en - R, y1: Y(v), y2: Y(v), class: 'izgara' }); e('text', { x: L - 6, y: Y(v) + 4, class: 'sy' }, sayi(v, bs)); }
  e('text', { x: (L + en - R) / 2, y: boy - 4, class: 'ad' }, xAd); e('text', { x: 11, y: (boy - B + T) / 2, class: 'ad', transform: `rotate(-90 11 ${(boy - B + T) / 2})` }, yAd);
  for (const c of egriler) e('polyline', { points: c.p.map(([a, b]) => `${X(a).toFixed(1)},${Y(Math.max(y0, Math.min(y1, b))).toFixed(1)}`).join(' '), class: 'egri ' + (c.sinif || '') });
  for (const [a, b, c] of noktalar) e('circle', { cx: X(a), cy: Y(b), r: 5, class: 'nokta ' + (c || '') });
  return s;
}
