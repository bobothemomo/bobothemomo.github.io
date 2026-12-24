// Gorunen adin tek kaynagi. Isim degisince yalnizca bu iki satir degisir; ekler kendiliginden uyar.
export const KARAKTER = 'Atlas', ALTBASLIK = 'Bilim Adaları';
export const OYUN = `${KARAKTER}: ${ALTBASLIK}`;

const UNLU = 'aeıioöuü', KALIN = 'aıou', YUVARLAK = 'oöuü', SERT = 'fstkçşhp';
// tur: in (-nın), i (-yı), e (-ya), de (-da/-ta), den (-dan/-tan), le (-yla)
export function ekle(ad, tur) {
  const k = ad.toLocaleLowerCase('tr'), unlu = [...k].reverse().find((c) => UNLU.includes(c)) || 'e', son = k.at(-1), acik = UNLU.includes(son), kalin = KALIN.includes(unlu), a = kalin ? 'a' : 'e', i = YUVARLAK.includes(unlu) ? (kalin ? 'u' : 'ü') : kalin ? 'ı' : 'i', d = SERT.includes(son) ? 't' : 'd';
  const ek = { in: (acik ? 'n' : '') + i + 'n', i: (acik ? 'y' : '') + i, e: (acik ? 'y' : '') + a, de: d + a, den: d + a + 'n', le: (acik ? 'y' : '') + 'l' + a }[tur]; if (!ek) throw new Error('Bilinmeyen ek: ' + tur); return `${ad}'${ek}`;
}
// Metinlerde {ad}, {ad'in}, {ad'e}, {ad'i}, {ad'de}, {ad'den}, {ad'le} yazilir
export const yerlestir = (x, ad = KARAKTER) => (typeof x === 'string' ? x.replace(/\{ad(?:'([a-z]+))?\}/g, (_, t) => (t ? ekle(ad, t) : ad)) : Array.isArray(x) ? x.map((q) => yerlestir(q, ad)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, yerlestir(v, ad)])) : x);

if (globalThis.document) { document.title = OYUN; for (const e of document.querySelectorAll('[data-ad]')) e.textContent = KARAKTER; }
