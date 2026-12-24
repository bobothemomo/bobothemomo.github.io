// Hayatta kalma bolumunun kurallari: sahneden bagimsiz, testli.
export const SURE = 30;
export const GUC = [
  { id: 'hizli', ad: 'Hızlı atış', aciklama: 'Işınların daha sık çıkar.', tus: ['ates'], cizim: 'M27 4 L10 27 H22 L18 44 L38 19 H25 Z' },
  { id: 'kalkan', ad: 'Enerji kalkanı', aciklama: 'Bir vuruşu karşılar, 8 saniyede yenilenir.', tus: [], cizim: 'M24 4 L41 10 V23 C41 34 33 41 24 45 C15 41 7 34 7 23 V10 Z' },
  { id: 'takla', ad: 'Uzun takla', aciklama: 'Taklan uzar ve değdiğin robotları onarır.', tus: ['takla'], cizim: 'M24 7 A17 17 0 1 0 41 24 H34 A10 10 0 1 1 24 14 V21 L38 11 L24 1 Z' },
  { id: 'uclu', ad: 'Üçlü atış', aciklama: 'Her atışta üç ışın çıkar.', tus: ['ates'], cizim: 'M21 44 V13 H15 L24 2 L33 13 H27 V44 Z M14 44 L5 21 L1 23 L3 10 L14 17 L10 19 L18 40 Z M34 44 L43 21 L47 23 L45 10 L34 17 L38 19 L30 40 Z' },
];
export const gucler = (n) => GUC.slice(0, Math.max(0, Math.min(4, n))).map((g) => g.id);
// sira: biten gorev sayisi 1..4, sinif 5..12
export function zorluk(sira, sinif, kolay = false) {
  const i = Math.max(0, Math.min(3, sira - 1)), k = (sinif - 5) / 7, z = { onde: i >= 2 ? 0.35 + (i - 2) * 0.2 + k * 0.25 : 0, aralik: 2.6 - i * 0.45 - k * (0.6 - i * 0.08), hiz: 1.8 + i * 0.33 + k * (0.5 - i * 0.1), top: 4.6 + i * 0.7 + k * 0.5, enCok: Math.round(4 + i * 2 + k * (2 - i * 0.4)), atici: i >= 1 ? 0.24 + i * 0.08 : 0, agir: i >= 2 ? 0.14 : 0, dev: i === 3, can: 3 };
  if (kolay) Object.assign(z, { aralik: z.aralik * 1.6, hiz: z.hiz * 0.75, enCok: Math.max(3, z.enCok - 2), atici: z.atici * 0.5, onde: 0, can: 6 }); return z;
}
// Kombo: art arda onarim carpani buyutur; KOMBO_SURE saniye onarim olmazsa ya da enerji gidince sifirlanir. Kalkan komboyu da korur
export const KOMBO_SURE = 4, KOMBO_ENCOK = 10, PUAN = { gezgin: 10, atici: 20, agir: 50, dev: 200 };
export const carpan = (kombo) => Math.max(1, Math.min(KOMBO_ENCOK, kombo));
export const kazanc = (tur, kombo) => PUAN[tur] * carpan(kombo);
export const TUR = { gezgin: { can: 1, hiz: 1, r: 0.45 }, atici: { can: 2, hiz: 0.75, r: 0.5 }, agir: { can: 5, hiz: 0.55, r: 0.7 }, dev: { can: 48, hiz: 0.5, r: 1.3 } };
